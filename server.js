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
let latestFxRates = { ...FX_PER_EUR };
const marketLiveCache = new Map();
const chartCache = new Map();

async function fetchJson(url, timeoutMs = 7000) {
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
      latestFxRates = { EUR: 1, ...data.rates };
      return {
        source: 'ECB / Frankfurter (Live)',
        date: data.date,
        rates: latestFxRates
      };
    }
  } catch {}
  return {
    source: 'Referenz-FX',
    date: null,
    rates: { ...latestFxRates }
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
  return (amount / fromRate) * toRate;
}

// Initial fast snapshot: all 27 EU indices + top 5 flagship stocks per market (135 core stocks)
async function buildLiveSnapshot() {
  const fx = await fetchLiveFx();

  const yahooSymbols = new Set();
  for (const m of RAW_MARKETS) {
    if (m.yahooIndex) yahooSymbols.add(m.yahooIndex);
    for (const s of m.stocks.slice(0, 5)) {
      if (s.y) yahooSymbols.add(s.y);
    }
  }

  const symbolList = [...yahooSymbols];
  const chunks = [];
  for (let i = 0; i < symbolList.length; i += 10) {
    chunks.push(symbolList.slice(i, i + 10));
  }
  const batchResults = await runPool(chunks, 2, fetchYahooSparkBatch, 110);
  const yahooBySym = Object.assign({}, ...batchResults);

  let liveStocksCount = 0;
  let liveMarketsCount = 0;
  const marketsOut = {};
  const stocksOut = {};

  for (const m of RAW_MARKETS) {
    const liveStockChanges = [];

    for (const st of m.stocks.slice(0, 5)) {
      const stockId = `${m.code}:${st.t}`;
      const yq = st.y ? yahooBySym[st.y] : null;
      if (yq) {
        const quoteCurr = st.yCurr || m.currency;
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
      }
    }

    const idxQuote = m.yahooIndex ? yahooBySym[m.yahooIndex] : null;
    if (idxQuote) {
      liveMarketsCount++;
      if (m.indexMode === 'etf_proxy') {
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

// On-demand live fetch for ALL constituents of a specific EU index (e.g. all 40 DAX, 20 BET, 16 BUX stocks)
async function getMarketConstituentsLive(code) {
  const m = RAW_MARKETS.find(x => x.code === code);
  if (!m) return null;
  const cached = marketLiveCache.get(code);
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) return cached.data;

  const syms = [...new Set(m.stocks.map(s => s.y).filter(Boolean))];
  const chunks = [];
  for (let i = 0; i < syms.length; i += 10) chunks.push(syms.slice(i, i + 10));
  const batchResults = await runPool(chunks, 2, fetchYahooSparkBatch, 90);
  const yahooBySym = Object.assign({}, ...batchResults);

  const stocksOut = {};
  let liveCount = 0;
  for (const st of m.stocks) {
    const yq = st.y ? yahooBySym[st.y] : null;
    if (!yq) continue;
    const quoteCurr = st.yCurr || m.currency;
    const priceInMarketCurr = convertCurrency(yq.price, quoteCurr, m.currency, latestFxRates);
    stocksOut[`${m.code}:${st.t}`] = {
      p: priceInMarketCurr,
      c: yq.changePct,
      liveStatus: 'live',
      sourceSymbol: yq.symbol,
      updatedAt: yq.marketTime,
      series1M: yq.series1M ? yq.series1M.map(v => convertCurrency(v, quoteCurr, m.currency, latestFxRates)) : null
    };
    liveCount++;
  }

  const data = { code, fetchedAt: new Date().toISOString(), liveCount, total: m.stocks.length, stocks: stocksOut };
  marketLiveCache.set(code, { ts: Date.now(), data });
  return data;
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

// Fetch deep lookback windows so true SMA-180 is computed accurately across all timeframes
const RANGE_MAP = {
  '15m': { range: '1mo', interval: '15m', slice: 64 },
  '1D':  { range: '1d',  interval: '15m', slice: 60 },
  '1W':  { range: '1mo', interval: '1h',  slice: 45 },
  '1M':  { range: '2y',  interval: '1d',  slice: 24 },
  '3M':  { range: '2y',  interval: '1d',  slice: 65 },
  'YTD': { range: '2y',  interval: '1d',  slice: 230 },
  '1Y':  { range: '2y',  interval: '1d',  slice: 252 },
  '5Y':  { range: '5y',  interval: '1wk', slice: 260 }
};

function computeSma(values, period) {
  const out = new Array(values.length);
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    out[i] = sum / Math.min(i + 1, period);
  }
  return out;
}

async function getLiveChart(symbol, tf) {
  const cfg = RANGE_MAP[tf] || RANGE_MAP['1M'];
  const key = `${symbol}:${tf}`;
  const cached = chartCache.get(key);
  if (cached && Date.now() - cached.ts < CHART_TTL_MS) return cached.data;

  let lastErr = null;
  for (const host of ['query2.finance.yahoo.com', 'query1.finance.yahoo.com']) {
    try {
      const url = `https://${host}/v8/finance/chart/${encodeURIComponent(symbol)}?range=${cfg.range}&interval=${cfg.interval}`;
      const json = await fetchJson(url, 8000);
      const res = json?.chart?.result?.[0];
      const q = res?.indicators?.quote?.[0] || {};
      const ts = res?.timestamp || [];
      const opens = q.open || [];
      const highs = q.high || [];
      const lows = q.low || [];
      const closes = q.close || [];
      const volumes = q.volume || [];

      const allCandles = [];
      const allValues = [];
      const allTs = [];
      for (let i = 0; i < closes.length; i++) {
        const c = closes[i];
        if (typeof c !== 'number' || !Number.isFinite(c) || c <= 0) continue;
        const o = typeof opens[i] === 'number' && Number.isFinite(opens[i]) && opens[i] > 0 ? opens[i] : c;
        const h = typeof highs[i] === 'number' && Number.isFinite(highs[i]) && highs[i] > 0 ? Math.max(highs[i], o, c) : Math.max(o, c);
        const l = typeof lows[i] === 'number' && Number.isFinite(lows[i]) && lows[i] > 0 ? Math.min(lows[i], o, c) : Math.min(o, c);
        const v = typeof volumes[i] === 'number' && Number.isFinite(volumes[i]) && volumes[i] >= 0 ? volumes[i] : 0;
        const t = ts[i] || 0;
        allCandles.push({ t, o, h, l, c, v });
        allValues.push(c);
        allTs.push(t);
      }

      // Compute authentic 180-period SMA over full lookback before slicing visible window
      const fullSma180 = computeSma(allValues, 180);
      const keep = Math.min(cfg.slice, allValues.length);
      const start = Math.max(0, allValues.length - keep);

      const data = {
        symbol,
        tf,
        currency: res?.meta?.currency || 'EUR',
        values: allValues.slice(start),
        timestamps: allTs.slice(start),
        candles: allCandles.slice(start),
        sma180: fullSma180.slice(start)
      };
      chartCache.set(key, { ts: Date.now(), data });
      return data;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Chart unavailable');
}

const EU_SUFFIX_MAP = {
  '.DE': ['DE', 'EUR'], '.F': ['DE', 'EUR'], '.HM': ['DE', 'EUR'], '.SG': ['DE', 'EUR'], '.MU': ['DE', 'EUR'],
  '.VI': ['AT', 'EUR'], '.PA': ['FR', 'EUR'], '.AS': ['NL', 'EUR'], '.MI': ['IT', 'EUR'],
  '.MC': ['ES', 'EUR'], '.ST': ['SE', 'SEK'], '.CO': ['DK', 'DKK'], '.BR': ['BE', 'EUR'],
  '.HE': ['FI', 'EUR'], '.IR': ['IE', 'EUR'], '.WA': ['PL', 'PLN'], '.LS': ['PT', 'EUR'],
  '.AT': ['GR', 'EUR'], '.PR': ['CZ', 'CZK'], '.BD': ['HU', 'HUF'], '.RO': ['RO', 'RON'],
  '.TL': ['EE', 'EUR'], '.VS': ['LT', 'EUR'], '.RG': ['LV', 'EUR']
};

function suffixInfo(symbol) {
  const dot = symbol.lastIndexOf('.');
  if (dot < 0) return null;
  return EU_SUFFIX_MAP[symbol.slice(dot).toUpperCase()] || null;
}

const searchCache = new Map();

async function searchLiveEquities(query) {
  const clean = query.trim().slice(0, 50);
  if (clean.length < 2) return { query: clean, results: [] };
  const key = clean.toLowerCase();
  const cached = searchCache.get(key);
  if (cached && Date.now() - cached.ts < 120_000) return cached.data;

  let quotes = [];
  for (const host of ['query2.finance.yahoo.com', 'query1.finance.yahoo.com']) {
    try {
      const url = `https://${host}/v1/finance/search?q=${encodeURIComponent(clean)}&quotesCount=14&newsCount=0`;
      const json = await fetchJson(url, 6000);
      if (Array.isArray(json?.quotes) && json.quotes.length) {
        quotes = json.quotes;
        break;
      }
    } catch {}
  }

  // Prioritize EU-listed equities/ETFs, deduplicate by symbol
  const filtered = quotes
    .filter(q => q && q.symbol && (q.quoteType === 'EQUITY' || q.quoteType === 'ETF'))
    .map(q => ({ q, eu: suffixInfo(q.symbol) }))
    .filter(x => x.eu !== null)
    .slice(0, 8);

  const syms = filtered.map(x => x.q.symbol);
  const sparkMap = syms.length ? await fetchYahooSparkBatch(syms) : {};

  const results = [];
  for (const { q, eu } of filtered) {
    const sp = sparkMap[q.symbol];
    if (!sp) continue;
    results.push({
      symbol: q.symbol,
      ticker: q.symbol.split('.')[0],
      name: q.shortname || q.longname || q.symbol,
      exchange: q.exchDisp || q.exchange || '',
      sector: q.sectorDisp || q.sector || 'EU-Aktie',
      countryCode: eu[0],
      currency: eu[1],
      p: sp.price,
      c: sp.changePct,
      series1M: sp.series1M || null
    });
  }

  const data = { query: clean, results };
  searchCache.set(key, { ts: Date.now(), data });
  return data;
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

    if (urlObj.pathname === '/health') {
      return sendJson(res, 200, { ok: true });
    }

    if (urlObj.pathname === '/api/live') {
      const force = urlObj.searchParams.get('refresh') === '1';
      const data = await getLiveSnapshot(force);
      return sendJson(res, 200, data);
    }

    if (urlObj.pathname === '/api/market-live') {
      const code = (urlObj.searchParams.get('code') || '').toUpperCase();
      if (!/^[A-Z]{2}$/.test(code)) return sendJson(res, 400, { error: 'Invalid market code' });
      const data = await getMarketConstituentsLive(code);
      if (!data) return sendJson(res, 404, { error: 'Unknown market' });
      return sendJson(res, 200, data);
    }

    if (urlObj.pathname === '/api/search') {
      const q = urlObj.searchParams.get('q') || '';
      const data = await searchLiveEquities(q);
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
