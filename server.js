import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAW_MARKETS, FX_PER_EUR } from './data/eu-markets.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 8080);
const EODHD_API_KEY = process.env.EODHD_API_KEY || '';
const CACHE_TTL_MS = 60_000;
const CHART_TTL_MS = 120_000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

let liveSnapshotCache = { ts: 0, payload: null, inflight: null };
const chartCache = new Map();

async function fetchJson(url, timeoutMs = 6000) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'application/json'
    },
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function fetchLiveFx() {
  try {
    const data = await fetchJson('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=HUF,RON,PLN,CZK,SEK,DKK', 5000);
    if (data && data.rates) {
      return {
        source: 'ECB / Frankfurter (Live)',
        date: data.date,
        rates: { EUR: 1, ...data.rates }
      };
    }
  } catch {}
  return {
    source: 'Referenz-FX',
    date: null,
    rates: { ...FX_PER_EUR }
  };
}

async function fetchYahooSparkBatch(symbols) {
  if (!symbols.length) return {};
  const joined = symbols.map(encodeURIComponent).join(',');
  const hosts = ['query2.finance.yahoo.com', 'query1.finance.yahoo.com'];

  for (const host of hosts) {
    try {
      const url = `https://${host}/v8/finance/spark?symbols=${joined}&range=1mo&interval=1d`;
      const data = await fetchJson(url, 8000);
      const out = {};
      for (const sym of symbols) {
        const item = data?.[sym];
        if (!item) continue;
        const closes = Array.isArray(item.close)
          ? item.close.filter(v => typeof v === 'number' && Number.isFinite(v) && v > 0)
          : [];
        const price = (typeof item.fulldayPrice === 'number' && item.fulldayPrice > 0)
          ? item.fulldayPrice
          : closes[closes.length - 1];
        if (!price || !Number.isFinite(price)) continue;
        const prevClose = closes.length >= 2 ? closes[closes.length - 2] : (item.chartPreviousClose || price);
        const changePct = typeof item.fulldayChangePercent === 'number' && Number.isFinite(item.fulldayChangePercent)
          ? item.fulldayChangePercent
          : (prevClose > 0 ? ((price - prevClose) / prevClose) * 100 : 0);
        const tsArr = Array.isArray(item.timestamp) ? item.timestamp : [];
        const lastTs = tsArr.length ? tsArr[tsArr.length - 1] : null;
        out[sym] = {
          symbol: sym,
          price,
          prevClose,
          changePct,
          marketTime: lastTs ? new Date(lastTs * 1000).toISOString() : new Date().toISOString(),
          series1M: closes.length >= 4 ? closes : null
        };
      }
      if (Object.keys(out).length > 0) return out;
    } catch {}
  }
  return {};
}

async function fetchEodhdQuote(eodSymbol) {
  if (!EODHD_API_KEY || !eodSymbol) return null;
  try {
    const url = `https://eodhd.com/api/real-time/${encodeURIComponent(eodSymbol)}?api_token=${encodeURIComponent(EODHD_API_KEY)}&fmt=json`;
    const q = await fetchJson(url, 6000);
    const price = Number(q?.close || q?.previousClose);
    if (!Number.isFinite(price) || price <= 0) return null;
    const changePct = Number.isFinite(Number(q?.change_p)) ? Number(q.change_p) : 0;
    return {
      symbol: eodSymbol,
      price,
      changePct,
      currency: null,
      marketTime: q?.timestamp ? new Date(Number(q.timestamp) * 1000).toISOString() : new Date().toISOString(),
      source: 'EODHD'
    };
  } catch {
    return null;
  }
}

async function runPool(items, concurrency, fn, delayMs = 0) {
  const results = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await fn(items[idx], idx);
      if (delayMs > 0 && cursor < items.length) {
        await new Promise(r => setTimeout(r, delayMs));
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

function convertCurrency(amount, fromCurr, toCurr, fxRates) {
  if (!fromCurr || !toCurr || fromCurr === toCurr) return amount;
  const fromRate = fxRates[fromCurr] || 1;
  const toRate = fxRates[toCurr] || 1;
  const eur = amount / fromRate;
  return eur * toRate;
}

async function buildLiveSnapshot() {
  const fx = await fetchLiveFx();

  // Gather unique Yahoo symbols across all 27 markets & 135 stocks
  const yahooSymbols = new Set();
  for (const m of RAW_MARKETS) {
    if (m.yahooIndex) yahooSymbols.add(m.yahooIndex);
    for (const s of m.stocks) {
      if (s.y) yahooSymbols.add(s.y);
    }
  }

  // Batch into groups of 10 symbols (safe limit for Yahoo spark endpoint)
  const symbolList = [...yahooSymbols];
  const chunks = [];
  for (let i = 0; i < symbolList.length; i += 10) {
    chunks.push(symbolList.slice(i, i + 10));
  }
  const batchResults = await runPool(chunks, 2, fetchYahooSparkBatch, 120);
  const yahooBySym = Object.assign({}, ...batchResults);

  // Optional EODHD quotes for small local markets when API key is configured
  const eodBySym = {};
  if (EODHD_API_KEY) {
    const missingEod = [];
    for (const m of RAW_MARKETS) {
      for (const s of m.stocks) {
        if ((!s.y || !yahooBySym[s.y]) && s.eod) missingEod.push(s.eod);
      }
    }
    const eodArr = await runPool(missingEod, 8, fetchEodhdQuote);
    missingEod.forEach((sym, i) => {
      if (eodArr[i]) eodBySym[sym] = eodArr[i];
    });
  }

  let liveStocksCount = 0;
  let liveMarketsCount = 0;
  const marketsOut = {};
  const stocksOut = {};

  for (const m of RAW_MARKETS) {
    const liveStockChanges = [];

    for (const st of m.stocks) {
      const stockId = `${m.code}:${st.t}`;
      const yq = st.y ? yahooBySym[st.y] : null;
      const eq = !yq && st.eod ? eodBySym[st.eod] : null;

      if (yq) {
        // Convert dual-listed quotes (e.g. KRK.WA in PLN or TMR.PR in CZK) cleanly into the home market currency (EUR)
        const quoteCurr = st.yCurr || yq.currency || m.currency;
        const priceInMarketCurr = convertCurrency(yq.price, quoteCurr, m.currency, fx.rates);
        stocksOut[stockId] = {
          p: priceInMarketCurr,
          c: yq.changePct,
          liveStatus: 'live',
          sourceSymbol: yq.symbol,
          updatedAt: yq.marketTime,
          series1M: yq.series1M ? yq.series1M.map(v => convertCurrency(v, quoteCurr, m.currency, fx.rates)) : null
        };
        liveStocksCount++;
        liveStockChanges.push(yq.changePct);
      } else if (eq) {
        stocksOut[stockId] = {
          p: eq.price,
          c: eq.changePct,
          liveStatus: 'live',
          sourceSymbol: eq.symbol,
          updatedAt: eq.marketTime,
          series1M: null
        };
        liveStocksCount++;
        liveStockChanges.push(eq.changePct);
      }
    }

    const idxQuote = m.yahooIndex ? yahooBySym[m.yahooIndex] : null;
    if (idxQuote) {
      liveMarketsCount++;
      if (m.indexMode === 'etf_proxy') {
        // Scale benchmark index level smoothly using live ETF % change while keeping official benchmark scale (except RO where TVBETETF is clean)
        const pct = idxQuote.changePct;
        const seriesScale = m.code === 'RO' ? 1 : (m.indexValue / idxQuote.price);
        marketsOut[m.code] = {
          indexValue: m.code === 'RO' ? idxQuote.price : m.indexValue * (1 + pct / 100),
          changePct: pct,
          liveStatus: 'live_etf',
          sourceSymbol: idxQuote.symbol,
          updatedAt: idxQuote.marketTime,
          series1M: idxQuote.series1M ? idxQuote.series1M.map(v => v * seriesScale) : null
        };
      } else {
        marketsOut[m.code] = {
          indexValue: idxQuote.price,
          changePct: idxQuote.changePct,
          liveStatus: 'live',
          sourceSymbol: idxQuote.symbol,
          updatedAt: idxQuote.marketTime,
          series1M: idxQuote.series1M
        };
      }
    } else if (liveStockChanges.length > 0) {
      liveMarketsCount++;
      const avgChg = liveStockChanges.reduce((a, b) => a + b, 0) / liveStockChanges.length;
      marketsOut[m.code] = {
        indexValue: m.indexValue * (1 + avgChg / 100),
        changePct: avgChg,
        liveStatus: 'live_basket',
        sourceSymbol: `${liveStockChanges.length} Live-Werte`,
        updatedAt: new Date().toISOString(),
        series1M: null
      };
    }
  }

  return {
    fetchedAt: new Date().toISOString(),
    fx,
    stats: {
      totalMarkets: RAW_MARKETS.length,
      liveMarkets: liveMarketsCount,
      totalStocks: RAW_MARKETS.reduce((s, m) => s + m.stocks.length, 0),
      liveStocks: liveStocksCount,
      eodhdEnabled: Boolean(EODHD_API_KEY)
    },
    markets: marketsOut,
    stocks: stocksOut
  };
}

async function getLiveSnapshot(force = false) {
  const now = Date.now();
  if (!force && liveSnapshotCache.payload && now - liveSnapshotCache.ts < CACHE_TTL_MS) {
    return liveSnapshotCache.payload;
  }
  if (!liveSnapshotCache.inflight) {
    liveSnapshotCache.inflight = buildLiveSnapshot()
      .then(payload => {
        liveSnapshotCache = { ts: Date.now(), payload, inflight: null };
        return payload;
      })
      .catch(err => {
        liveSnapshotCache.inflight = null;
        throw err;
      });
  }
  return liveSnapshotCache.inflight;
}

const RANGE_MAP = {
  '15m': { range: '5d', interval: '15m' },
  '1D': { range: '1d', interval: '15m' },
  '1W': { range: '5d', interval: '1h' },
  '1M': { range: '1mo', interval: '1d' },
  '3M': { range: '3mo', interval: '1d' },
  'YTD': { range: 'ytd', interval: '1d' },
  '1Y': { range: '1y', interval: '1wk' },
  '5Y': { range: '5y', interval: '1mo' }
};

async function getLiveChart(symbol, tf) {
  const cfg = RANGE_MAP[tf] || RANGE_MAP['1M'];
  const key = `${symbol}:${tf}`;
  const cached = chartCache.get(key);
  if (cached && Date.now() - cached.ts < CHART_TTL_MS) return cached.data;

  let lastErr = null;
  for (const host of ['query2.finance.yahoo.com', 'query1.finance.yahoo.com']) {
    try {
      const url = `https://${host}/v8/finance/chart/${encodeURIComponent(symbol)}?range=${cfg.range}&interval=${cfg.interval}`;
      const json = await fetchJson(url, 7000);
      const res = json?.chart?.result?.[0];
      const q = res?.indicators?.quote?.[0] || {};
      const ts = res?.timestamp || [];
      const opens = q.open || [];
      const highs = q.high || [];
      const lows = q.low || [];
      const closes = q.close || [];

      const candles = [];
      const values = [];
      const timestamps = [];
      for (let i = 0; i < closes.length; i++) {
        const c = closes[i];
        if (typeof c !== 'number' || !Number.isFinite(c) || c <= 0) continue;
        const o = typeof opens[i] === 'number' && Number.isFinite(opens[i]) && opens[i] > 0 ? opens[i] : c;
        const h = typeof highs[i] === 'number' && Number.isFinite(highs[i]) && highs[i] > 0 ? Math.max(highs[i], o, c) : Math.max(o, c);
        const l = typeof lows[i] === 'number' && Number.isFinite(lows[i]) && lows[i] > 0 ? Math.min(lows[i], o, c) : Math.min(o, c);
        const t = ts[i] || 0;
        candles.push({ t, o, h, l, c });
        values.push(c);
        timestamps.push(t);
      }

      const data = {
        symbol,
        tf,
        currency: res?.meta?.currency || 'EUR',
        values,
        timestamps,
        candles
      };
      chartCache.set(key, { ts: Date.now(), data });
      return data;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Chart unavailable');
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

    if (urlObj.pathname === '/api/live') {
      const force = urlObj.searchParams.get('refresh') === '1';
      const data = await getLiveSnapshot(force);
      return sendJson(res, 200, data);
    }

    if (urlObj.pathname === '/api/chart') {
      const symbol = urlObj.searchParams.get('symbol');
      const tf = urlObj.searchParams.get('tf') || '1M';
      if (!symbol || !/^[A-Za-z0-9^._-]{1,20}$/.test(symbol)) {
        return sendJson(res, 400, { error: 'Invalid symbol' });
      }
      try {
        const data = await getLiveChart(symbol, tf);
        return sendJson(res, 200, data);
      } catch (err) {
        return sendJson(res, 502, { error: 'Chart fetch failed', detail: err.message });
      }
    }

    // Static file serving
    let relPath = urlObj.pathname === '/' ? 'index.html' : urlObj.pathname.replace(/^\/+/, '');
    const safePath = path.normalize(path.join(__dirname, relPath));
    if (!safePath.startsWith(__dirname)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }

    const content = await fs.readFile(safePath);
    const ext = path.extname(safePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  } catch (err) {
    if (err.code === 'ENOENT') {
      res.writeHead(404);
      res.end('Not Found');
    } else {
      res.writeHead(500);
      res.end('Internal Server Error');
    }
  }
});

server.listen(PORT, () => {
  console.log(`EuroBörse 27 Live Server running on http://localhost:${PORT}`);
});
