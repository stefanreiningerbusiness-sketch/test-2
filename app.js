import { FX_PER_EUR, CURR_SYMBOL, buildMarketDataset } from './data/eu-markets.js';

const { markets: MARKETS, allStocks: ALL_STOCKS, marketByCode: MARKET_BY_CODE, stockById: STOCK_BY_ID } = buildMarketDataset();
const liveFx = { ...FX_PER_EUR };

// Initialize SMA-180 cache maps on every market & constituent (histories & 260-day baselines come from buildMarketDataset)
MARKETS.forEach((m) => {
  m.sma180 = {};
  m.stocks.forEach((st) => {
    st.sma180 = {};
  });
});

const STORAGE_KEY = 'euroboerse27_repo_v4';
let saved = null;
try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch {}

const TAB_ORDER = ['markets', 'heatmap', 'screener', 'compare', 'portfolio'];
const TAB_TITLES = {
  de: { markets: '27 EU-Märkte', heatmap: 'EU-Heatmap', screener: 'Aktien-Screener', compare: 'Index-Vergleich', portfolio: 'Watchlist & Depot' },
  en: { markets: '27 EU Markets', heatmap: 'EU Heatmap', screener: 'Stock Screener', compare: 'Index Compare', portfolio: 'Watchlist & Portfolio' }
};

const state = {
  lang: saved?.lang || 'de',
  theme: saved?.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  currencyMode: saved?.currencyMode || 'EUR',
  activeTab: 'markets',
  liveConnected: false,
  liveStats: null,
  liveFetchedAt: null,
  liveFxDate: null,
  regionFilter: 'all',
  tierFilter: 'all',
  currFilter: 'all',
  onlyOpenFilter: false,
  marketSearch: '',
  marketSort: 'mcap_desc',
  marketViewMode: 'cards',
  selectedMarketCode: 'HU',
  detailTf: '1M',
  detailChartType: 'candle', // 'line' | 'candle'
  detailStockFilter: '',
  showSma: true,
  showSma180: true,
  showBb: true,
  modalTf: '1M',
  modalChartType: 'candle',
  heatmapMetric: 'day',
  screenerSearch: '',
  screenerCountry: 'all',
  screenerSector: 'all',
  screenerSort: 'mcap_desc',
  screenerTier: 'all',
  compareCodes: ['DE', 'HU', 'RO', 'PL', 'SI'],
  compareTf: 'YTD',
  watchlist: saved?.watchlist || ['DE:SAP', 'HU:OTP', 'RO:H2O', 'SI:KRKG', 'BG:SLYG', 'HR:HT'],
  alerts: saved?.alerts || [],
  portfolio: saved?.portfolio || [
    { id: 'DE:SAP', qty: 12, avgPriceLocal: 185.00 },
    { id: 'HU:OTP', qty: 80, avgPriceLocal: 38500.00 },
    { id: 'RO:H2O', qty: 120, avgPriceLocal: 184.00 },
    { id: 'SI:KRKG', qty: 20, avgPriceLocal: 238.00 },
    { id: 'BG:SLYG', qty: 40, avgPriceLocal: 61.50 }
  ],
  modalStockId: null
};

const REGION_LABELS = {
  de: { west: 'Westeuropa & DACH', north: 'Nordeuropa (Nordics)', south: 'Südeuropa & Mittelmeer', cee: 'Mittel- & Osteuropa (CEE)', baltic: 'Baltikum' },
  en: { west: 'Western Europe & DACH', north: 'Northern Europe (Nordics)', south: 'Southern Europe & Med', cee: 'Central & Eastern Europe (CEE)', baltic: 'Baltics' }
};

const TIER_LABELS = {
  de: { large: 'Groß', mid: 'Mittel', small: 'Klein' },
  en: { large: 'Large', mid: 'Mid', small: 'Small' }
};

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      lang: state.lang,
      theme: state.theme,
      currencyMode: state.currencyMode,
      watchlist: state.watchlist,
      alerts: state.alerts,
      portfolio: state.portfolio
    }));
  } catch {}
}

const countryName = (m) => state.lang === 'de' ? m.nameDE : m.nameEN;
const toEur = (amount, currency) => amount / (liveFx[currency] || 1);
const fmtNum = (val, dec = 2) => val.toLocaleString(state.lang === 'de' ? 'de-DE' : 'en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const fmtIndex = (val) => fmtNum(val, val >= 10000 ? 0 : 2);
const fmtPct = (val) => `${val > 0 ? '+' : ''}${fmtNum(val, 2)}%`;
const pctClass = (val) => val > 0.005 ? 'pos' : val < -0.005 ? 'neg' : 'muted';
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function fmtPrice(val, currency) {
  if (state.currencyMode === 'EUR') {
    const eurVal = toEur(val, currency);
    return `€${fmtNum(eurVal, eurVal < 2 ? 3 : eurVal >= 1000 ? 0 : 2)}`;
  }
  const dec = val < 2 ? 3 : val >= 1000 ? 0 : 2;
  return currency === 'EUR' ? `€${fmtNum(val, dec)}` : `${fmtNum(val, dec)} ${CURR_SYMBOL[currency] || currency}`;
}

function fmtMcapBn(bnEur) {
  if (bnEur >= 1000) return `€${fmtNum(bnEur / 1000, 2)} Bio.`;
  if (bnEur >= 1) return `€${fmtNum(bnEur, bnEur >= 100 ? 0 : 1)} Mrd.`;
  return `€${fmtNum(bnEur * 1000, 0)} Mio.`;
}

function fmtCandleTime(unixSec, tf) {
  if (!unixSec) return '';
  const d = new Date(unixSec * 1000);
  const loc = state.lang === 'de' ? 'de-DE' : 'en-US';
  if (tf === '15m' || tf === '1D' || tf === '1W') {
    return d.toLocaleString(loc, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  }
  return d.toLocaleDateString(loc, { day: '2-digit', month: '2-digit', year: '2-digit' });
}

function buildCandlesFromSeries(series, tf = '15m') {
  if (!Array.isArray(series) || !series.length) return [];
  const stepSec = tf === '15m' || tf === '1D' ? 900 : tf === '1W' ? 3600 : 86400;
  const nowSec = Math.floor(Date.now() / 1000);
  return series.map((c, i) => {
    const o = i === 0 ? c * (1 - 0.0015) : series[i - 1];
    const bodyMax = Math.max(o, c);
    const bodyMin = Math.min(o, c);
    const wickPad = Math.max(Math.abs(c - o) * 0.42, c * 0.0016);
    const t = nowSec - (series.length - 1 - i) * stepSec;
    return { t, o, h: bodyMax + wickPad, l: Math.max(0.01, bodyMin - wickPad), c };
  });
}

// Live CET/CEST Exchange Open/Closed Calculator
function isExchangeOpen(hoursStr) {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Berlin',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).formatToParts(now);
    const weekday = parts.find(p => p.type === 'weekday')?.value || '';
    if (weekday === 'Sat' || weekday === 'Sun') return false;
    const h = Number(parts.find(p => p.type === 'hour')?.value || 0);
    const min = Number(parts.find(p => p.type === 'minute')?.value || 0);
    const curMins = h * 60 + min;

    const match = hoursStr.match(/(\d{2}):(\d{2})[–-](\d{2}):(\d{2})/);
    if (!match) return false;
    const startMins = Number(match[1]) * 60 + Number(match[2]);
    const endMins = Number(match[3]) * 60 + Number(match[4]);
    return curMins >= startMins && curMins <= endMins;
  } catch {
    return false;
  }
}

function openBadgeHtml(hoursStr) {
  const open = isExchangeOpen(hoursStr);
  if (open) {
    return `<span class="tag" style="color:var(--success);" title="${hoursStr}">${state.lang === 'de' ? '● Offen' : '● Open'}</span>`;
  }
  return `<span class="tag" title="${hoursStr}">${state.lang === 'de' ? '○ Zu' : '○ Closed'}</span>`;
}

// Technical Indicators (SMA & RSI-14)
function calcSma(series, period = 5) {
  return series.map((_, i) => {
    const start = Math.max(0, i - period + 1);
    const slice = series.slice(start, i + 1);
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  });
}

function calcRsi(series, period = 14) {
  if (!series || series.length < 3) return 50;
  const n = Math.min(period, series.length - 1);
  let gains = 0, losses = 0;
  for (let i = series.length - n; i < series.length; i++) {
    const diff = series[i] - series[i - 1];
    if (diff > 0) gains += diff;
    else losses -= diff;
  }
  if (losses === 0) return gains === 0 ? 50 : 100;
  const rs = (gains / n) / (losses / n);
  return 100 - (100 / (1 + rs));
}

function calcBollinger(series, period = 20, mult = 2) {
  if (!Array.isArray(series) || !series.length) return null;
  const upper = [], mid = [], lower = [];
  for (let i = 0; i < series.length; i++) {
    const start = Math.max(0, i - period + 1);
    const slice = series.slice(start, i + 1);
    const mean = slice.reduce((a, b) => a + b, 0) / slice.length;
    const variance = slice.reduce((a, b) => a + (b - mean) ** 2, 0) / slice.length;
    const sd = Math.sqrt(variance);
    mid.push(mean);
    upper.push(mean + mult * sd);
    lower.push(Math.max(0.001, mean - mult * sd));
  }
  const last = series[series.length - 1];
  const uLast = upper[upper.length - 1];
  const lLast = lower[lower.length - 1];
  const pctB = uLast > lLast ? ((last - lLast) / (uLast - lLast)) * 100 : 50;
  const posLabel = pctB >= 85 ? 'Oberes Band' : pctB <= 15 ? 'Unteres Band' : 'Im Kanal';
  return { upper, mid, lower, pctB, posLabel };
}

function calcGraham(pe, pb) {
  const product = (pe > 0 && pb > 0) ? pe * pb : 999;
  const fairMult = product > 0 ? Math.sqrt(22.5 / product) : 0;
  const upsidePct = (fairMult - 1) * 100;
  if (product <= 15) return { product, upsidePct, label: 'Stark unterbewertet', cls: 'pos' };
  if (product <= 22.5) return { product, upsidePct, label: 'Graham Value (≤ 22,5)', cls: 'pos' };
  if (product <= 36) return { product, upsidePct, label: 'Fair bewertet', cls: 'muted' };
  return { product, upsidePct, label: 'Wachstum / Hoch bewertet', cls: 'neg' };
}

// Price Alerts Engine
function checkAlerts() {
  const triggered = [];
  state.alerts.forEach(a => {
    const st = STOCK_BY_ID[a.stockId];
    if (!st) return;
    const hit = a.dir === 'above' ? st.p >= a.target : st.p <= a.target;
    a.triggered = hit;
    if (hit && !a.dismissed) {
      const m = MARKET_BY_CODE[st.marketCode];
      triggered.push(`${m.flag} ${st.t} ${a.dir === 'above' ? '≥' : '≤'} ${fmtNum(a.target, 2)} ${st.currency} (aktuell ${fmtNum(st.p, 2)})`);
    }
  });
  const banner = document.getElementById('alertBanner');
  if (banner) {
    if (triggered.length) {
      document.getElementById('alertBannerText').textContent = `🔔 Kursalarm ausgelöst: ${triggered.join(' · ')}`;
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }
}

function statusBadgeHtml(status, symbol = '') {
  if (status === 'live') {
    return `<span class="tag" style="color:var(--success);" title="Live: ${symbol}">● LIVE</span>`;
  }
  if (status === 'live_etf') {
    return `<span class="tag" style="color:var(--success);" title="Live Index-ETF: ${symbol}">● LIVE ETF</span>`;
  }
  if (status === 'live_basket') {
    return `<span class="tag" style="color:var(--success);" title="${symbol}">● LIVE</span>`;
  }
  return `<span class="tag" title="Referenzkurs (optional live via EODHD_API_KEY)">○ Ref.</span>`;
}

function getChartPalette() {
  return ['--chart-1', '--chart-2', '--chart-3', '--chart-4', '--chart-5', '--chart-6'].map(cssVar);
}

// Swipe toast notification
let toastTimer = null;
function showSwipeToast(text) {
  const el = document.getElementById('swipeToast');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1100);
}

function renderSwipeDots() {
  const el = document.getElementById('swipeDots');
  if (!el) return;
  el.innerHTML = TAB_ORDER.map(tab => `<span class="swipe-dot ${tab === state.activeTab ? 'active' : ''}"></span>`).join('');
}

// =========================================================================
// LIVE BACKEND INTEGRATION (/api/live, /api/market-live & /api/chart + SMA-180)
// =========================================================================
const loadedCharts = new Set();
const loadedMarketConstituents = new Set();

async function fetchLiveData(forceRefresh = false) {
  const label = document.getElementById('liveLabel');
  const dot = document.getElementById('liveDot');
  if (label) label.textContent = state.lang === 'de' ? 'Aktualisiere…' : 'Updating…';
  if (forceRefresh) {
    loadedCharts.clear();
    loadedMarketConstituents.clear();
  }

  try {
    const res = await fetch(`/api/live${forceRefresh ? '?refresh=1' : ''}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();

    if (payload.fx?.rates) {
      Object.assign(liveFx, payload.fx.rates);
      state.liveFxDate = payload.fx.date;
    }

    for (const [code, upd] of Object.entries(payload.markets || {})) {
      const m = MARKET_BY_CODE[code];
      if (!m) continue;
      m.indexValue = upd.indexValue;
      m.changePct = upd.changePct;
      m.liveStatus = upd.liveStatus;
      m.sourceSymbol = upd.sourceSymbol;
      m.liveUpdatedAt = upd.updatedAt;
      if (Array.isArray(upd.series1M) && upd.series1M.length >= 4) {
        m.history['1M'] = upd.series1M;
        m.history['1D'] = upd.series1M.slice(-14);
      }
    }

    for (const [id, upd] of Object.entries(payload.stocks || {})) {
      const st = STOCK_BY_ID[id];
      if (!st) continue;
      st.p = upd.p;
      st.c = upd.c;
      st.liveStatus = upd.liveStatus;
      st.sourceSymbol = upd.sourceSymbol;
      st.liveUpdatedAt = upd.updatedAt;
      if (Array.isArray(upd.series1M) && upd.series1M.length >= 4) {
        st.history = upd.series1M;
        st.historyByTf['1M'] = upd.series1M;
      }
    }

    state.liveConnected = true;
    state.liveStats = payload.stats;
    state.liveFetchedAt = payload.fetchedAt;

    const timeStr = new Date(payload.fetchedAt).toLocaleTimeString(state.lang === 'de' ? 'de-DE' : 'en-US', {
      hour: '2-digit', minute: '2-digit'
    });
    if (dot) dot.classList.remove('paused');
    if (label) label.textContent = `LIVE ${payload.stats.liveMarkets}/27 · ${timeStr}`;

    const totalStocks = payload.stats.totalStocks || ALL_STOCKS.length;
    const footerEl = document.getElementById('footerDataSource');
    if (footerEl) {
      footerEl.textContent = `Live aktiv: ${payload.stats.liveMarkets}/27 Märkte · ${totalStocks} Index-Aktien · SMA-180 & EZB-FX (${payload.fx?.date || 'heute'})`;
    }

    checkAlerts();
    refreshAll();
    fetchMarketChartIfLive(state.selectedMarketCode, state.detailTf);
    fetchMarketConstituentsIfLive(state.selectedMarketCode, forceRefresh);
  } catch {
    state.liveConnected = false;
    if (dot) dot.classList.add('paused');
    if (label) label.textContent = state.lang === 'de' ? 'Offline-Snapshot' : 'Offline Snapshot';
  }
}

async function fetchMarketConstituentsIfLive(code, force = false) {
  const m = MARKET_BY_CODE[code];
  if (!m || !state.liveConnected) return;
  if (!force && loadedMarketConstituents.has(code)) return;
  try {
    const res = await fetch(`/api/market-live?code=${encodeURIComponent(code)}`, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    let updated = 0;
    for (const [id, upd] of Object.entries(data.stocks || {})) {
      const st = STOCK_BY_ID[id];
      if (!st) continue;
      st.p = upd.p;
      st.c = upd.c;
      st.liveStatus = upd.liveStatus;
      st.sourceSymbol = upd.sourceSymbol;
      st.liveUpdatedAt = upd.updatedAt;
      if (Array.isArray(upd.series1M) && upd.series1M.length >= 4) {
        st.history = upd.series1M;
        st.historyByTf['1M'] = upd.series1M;
      }
      updated++;
    }
    m.liveConstituentsCount = updated;
    loadedMarketConstituents.add(code);
    checkAlerts();
    if (state.activeTab === 'markets' && state.selectedMarketCode === code) {
      const activeEl = document.activeElement;
      if (!activeEl || activeEl.id !== 'detailStockSearch') {
        renderMarketDetail();
      } else {
        renderDetailStockRows(m);
      }
    }
    if (state.activeTab === 'screener') renderScreener();
  } catch {}
}

async function fetchMarketChartIfLive(code, tf) {
  const m = MARKET_BY_CODE[code];
  if (!m || !m.yahooIndex || !state.liveConnected) return;
  const key = `M:${code}:${tf}`;
  if (loadedCharts.has(key)) return;
  try {
    const res = await fetch(`/api/chart?symbol=${encodeURIComponent(m.yahooIndex)}&tf=${encodeURIComponent(tf)}`);
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.values) && data.values.length >= 3) {
      const last = data.values[data.values.length - 1];
      const scale = (m.indexMode === 'etf_proxy' && m.code !== 'RO' && last > 0) ? (m.indexValue / last) : 1;
      const maxPts = tf === '15m' ? 48 : data.values.length;
      const vals = data.values.slice(-maxPts);
      m.history[tf] = scale === 1 ? vals : vals.map(v => v * scale);
      if (Array.isArray(data.candles) && data.candles.length >= 3) {
        const sliced = data.candles.slice(-maxPts);
        m.candles[tf] = scale === 1 ? sliced : sliced.map(cd => ({
          t: cd.t, o: cd.o * scale, h: cd.h * scale, l: cd.l * scale, c: cd.c * scale
        }));
      }
      if (Array.isArray(data.sma180) && data.sma180.length >= 3) {
        const smaSlice = data.sma180.slice(-maxPts);
        m.sma180[tf] = scale === 1 ? smaSlice : smaSlice.map(v => v * scale);
      }
      loadedCharts.add(key);
      if (state.activeTab === 'markets' && state.selectedMarketCode === code && state.detailTf === tf) {
        renderMarketDetail();
      }
      if (state.activeTab === 'compare' && state.compareCodes.includes(code) && state.compareTf === tf) {
        drawCompareChart();
      }
    }
  } catch {}
}

async function fetchStockChartIfLive(stockId, tf) {
  const st = STOCK_BY_ID[stockId];
  if (!st || !st.y || !state.liveConnected) return;
  const key = `S:${stockId}:${tf}`;
  if (loadedCharts.has(key)) return;
  try {
    const res = await fetch(`/api/chart?symbol=${encodeURIComponent(st.y)}&tf=${encodeURIComponent(tf)}`);
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.values) && data.values.length >= 3) {
      const last = data.values[data.values.length - 1];
      const scale = (st.yCurr && st.yCurr !== st.currency && last > 0) ? (st.p / last) : 1;
      const maxPts = tf === '15m' ? 48 : data.values.length;
      const vals = data.values.slice(-maxPts);
      st.historyByTf[tf] = scale === 1 ? vals : vals.map(v => v * scale);
      if (Array.isArray(data.candles) && data.candles.length >= 3) {
        const sliced = data.candles.slice(-maxPts);
        st.candles[tf] = scale === 1 ? sliced : sliced.map(cd => ({
          t: cd.t, o: cd.o * scale, h: cd.h * scale, l: cd.l * scale, c: cd.c * scale
        }));
      }
      if (Array.isArray(data.sma180) && data.sma180.length >= 3) {
        const smaSlice = data.sma180.slice(-maxPts);
        st.sma180[tf] = scale === 1 ? smaSlice : smaSlice.map(v => v * scale);
      }
      loadedCharts.add(key);
      if (state.modalStockId === stockId && state.modalTf === tf) {
        renderModalChart();
      }
    }
  } catch {}
}

function getChartDataWithSma180(item, tf, isStock = false) {
  const liveCandles = item.candles && item.candles[tf];
  if (Array.isArray(liveCandles) && liveCandles.length >= 3) {
    const closeVals = liveCandles.map(c => c.c);
    const liveSma = item.sma180 && Array.isArray(item.sma180[tf]) && item.sma180[tf].length === closeVals.length
      ? item.sma180[tf]
      : calcSma(closeVals, 180);
    return { candles: liveCandles, closeVals, sma180: liveSma };
  }

  const rawMap = isStock ? item.historyByTf : item.history;
  const rawSeries = (rawMap && rawMap[tf]) || (isStock ? item.history : item.history['1M']);
  const visibleSeries = tf === '15m' && rawSeries.length > 48 ? rawSeries.slice(-48) : rawSeries;
  const candles = buildCandlesFromSeries(visibleSeries, tf);
  const closeVals = candles.map(c => c.c);

  let sma180;
  if (tf === '15m' && rawSeries.length >= 48) {
    sma180 = calcSma(rawSeries, 180).slice(-closeVals.length);
  } else if ((tf === '1M' || tf === '3M' || tf === 'YTD' || tf === '1Y') && Array.isArray(item.dailyBaseline260) && item.dailyBaseline260.length >= closeVals.length) {
    sma180 = calcSma(item.dailyBaseline260, 180).slice(-closeVals.length);
  } else if (tf === '5Y' && rawSeries.length >= 180) {
    sma180 = calcSma(rawSeries, 180).slice(-closeVals.length);
  } else {
    const raw15 = rawMap && rawMap['15m'];
    sma180 = Array.isArray(raw15) && raw15.length >= closeVals.length
      ? calcSma(raw15, 180).slice(-closeVals.length)
      : calcSma(closeVals, 180);
  }
  return { candles, closeVals, sma180 };
}

// =========================================================================
// CHARTS (Sparkline, Line Chart, 15m Candlestick Chart, Compare Chart)
// =========================================================================
function drawSparkline(canvas, data, positive) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const w = rect.width, h = rect.height, pad = 2;
  const min = Math.min(...data), max = Math.max(...data), span = max - min || 1;
  ctx.beginPath();
  data.forEach((v, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / span) * (h - pad * 2);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.strokeStyle = positive ? cssVar('--success') : cssVar('--error');
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function attachPointerScrub(canvas, padL, plotW, count, onMove, onLeave) {
  const handleX = (clientX) => {
    const r = canvas.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - r.left - padL) / plotW));
    const idx = Math.round(ratio * (count - 1));
    onMove(idx);
  };
  canvas.onmousemove = (e) => handleX(e.clientX);
  canvas.onmouseleave = onLeave;
  canvas.ontouchstart = (e) => {
    if (e.touches.length === 1) handleX(e.touches[0].clientX);
  };
  canvas.ontouchmove = (e) => {
    if (e.touches.length === 1) handleX(e.touches[0].clientX);
  };
  canvas.ontouchend = onLeave;
}

function drawDetailChart(canvas, data, positive, tooltipEl, label, smaSeries = null, sma180Series = null, bb = null) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height || !data.length) return;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const w = rect.width, h = rect.height;
  const padL = 8, padR = 54, padT = 10, padB = 20;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const allVals = [...data];
  if (Array.isArray(sma180Series) && sma180Series.length === data.length) allVals.push(...sma180Series);
  if (bb && bb.upper.length === data.length) allVals.push(...bb.upper, ...bb.lower);
  const min = Math.min(...allVals), max = Math.max(...allVals), span = max - min || 1;
  const lineColor = positive ? cssVar('--success') : cssVar('--error');
  const smaColor = cssVar('--warning') || '#d97706';
  const sma180Color = state.theme === 'dark' ? '#60a5fa' : '#2563eb';
  const bbColor = state.theme === 'dark' ? '#2dd4bf' : '#0d9488';
  const borderColor = cssVar('--border');
  const mutedColor = cssVar('--muted');

  function render(hoverIdx = -1) {
    ctx.clearRect(0, 0, w, h);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = mutedColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (let g = 0; g <= 2; g++) {
      const y = padT + (g / 2) * plotH;
      const val = max - (g / 2) * span;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 0.7;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText(fmtNum(val, val >= 1000 ? 0 : 1), padL + plotW + 6, y);
    }

    if (bb && bb.upper.length === data.length) {
      ctx.beginPath();
      bb.upper.forEach((v, i) => {
        const x = padL + (i / Math.max(1, data.length - 1)) * plotW;
        const y = padT + plotH - ((v - min) / span) * plotH;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      for (let i = data.length - 1; i >= 0; i--) {
        const x = padL + (i / Math.max(1, data.length - 1)) * plotW;
        const y = padT + plotH - ((bb.lower[i] - min) / span) * plotH;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = bbColor;
      ctx.globalAlpha = 0.09;
      ctx.fill();
      ctx.globalAlpha = 0.65;
      [bb.upper, bb.lower].forEach(arr => {
        ctx.beginPath();
        arr.forEach((v, i) => {
          const x = padL + (i / Math.max(1, data.length - 1)) * plotW;
          const y = padT + plotH - ((v - min) / span) * plotH;
          i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        });
        ctx.strokeStyle = bbColor;
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        ctx.stroke();
        ctx.setLineDash([]);
      });
      ctx.globalAlpha = 1;
    }

    ctx.beginPath();
    data.forEach((v, i) => {
      const x = padL + (i / Math.max(1, data.length - 1)) * plotW;
      const y = padT + plotH - ((v - min) / span) * plotH;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.lineTo(padL, padT + plotH);
    ctx.closePath();
    ctx.fillStyle = lineColor;
    ctx.globalAlpha = 0.12;
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.beginPath();
    data.forEach((v, i) => {
      const x = padL + (i / Math.max(1, data.length - 1)) * plotW;
      const y = padT + plotH - ((v - min) / span) * plotH;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    if (Array.isArray(sma180Series) && sma180Series.length === data.length) {
      ctx.beginPath();
      sma180Series.forEach((v, i) => {
        const x = padL + (i / Math.max(1, sma180Series.length - 1)) * plotW;
        const y = padT + plotH - ((v - min) / span) * plotH;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.strokeStyle = sma180Color;
      ctx.lineWidth = 1.9;
      ctx.stroke();
    }

    if (Array.isArray(smaSeries) && smaSeries.length === data.length) {
      ctx.beginPath();
      smaSeries.forEach((v, i) => {
        const x = padL + (i / Math.max(1, smaSeries.length - 1)) * plotW;
        const y = padT + plotH - ((v - min) / span) * plotH;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.strokeStyle = smaColor;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (hoverIdx >= 0 && hoverIdx < data.length) {
      const x = padL + (hoverIdx / Math.max(1, data.length - 1)) * plotW;
      const y = padT + plotH - ((data[hoverIdx] - min) / span) * plotH;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.strokeStyle = mutedColor;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = lineColor;
      ctx.fill();
    }
  }

  render();
  attachPointerScrub(
    canvas, padL, plotW, data.length,
    (idx) => {
      render(idx);
      if (tooltipEl) {
        const chg = ((data[idx] - data[0]) / data[0]) * 100;
        const smaTxt = smaSeries ? ` · SMA5 ${fmtIndex(smaSeries[idx])}` : '';
        const sma180Txt = sma180Series ? ` · SMA180 ${fmtIndex(sma180Series[idx])}` : '';
        tooltipEl.textContent = `${label}: ${fmtIndex(data[idx])} (${fmtPct(chg)})${smaTxt}${sma180Txt}`;
        tooltipEl.classList.remove('hidden');
      }
    },
    () => {
      render(-1);
      if (tooltipEl) tooltipEl.classList.add('hidden');
    }
  );
}

// Japanese Candlestick Chart Renderer (15m + all timeframes + SMA-180 + Bollinger Bands)
function drawCandleChart(canvas, candles, tooltipEl, label, tf, smaSeries = null, sma180Series = null, bb = null) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height || !candles.length) return;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const w = rect.width, h = rect.height;
  const padL = 8, padR = 54, padT = 10, padB = 20;
  const plotW = w - padL - padR, plotH = h - padT - padB;

  const lows = candles.map(c => c.l);
  const highs = candles.map(c => c.h);
  if (Array.isArray(sma180Series) && sma180Series.length === candles.length) {
    lows.push(...sma180Series);
    highs.push(...sma180Series);
  }
  if (bb && bb.upper.length === candles.length) {
    lows.push(...bb.lower);
    highs.push(...bb.upper);
  }
  const min = Math.min(...lows);
  const max = Math.max(...highs);
  const span = max - min || 1;
  const upColor = cssVar('--success') || '#16a34a';
  const downColor = cssVar('--error') || '#dc2626';
  const smaColor = cssVar('--warning') || '#d97706';
  const sma180Color = state.theme === 'dark' ? '#60a5fa' : '#2563eb';
  const bbColor = state.theme === 'dark' ? '#2dd4bf' : '#0d9488';
  const borderColor = cssVar('--border');
  const mutedColor = cssVar('--muted');

  const step = plotW / Math.max(1, candles.length);
  const bodyW = Math.max(2.5, Math.min(10, step * 0.64));
  const yOf = (val) => padT + plotH - ((val - min) / span) * plotH;

  function render(hoverIdx = -1) {
    ctx.clearRect(0, 0, w, h);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = mutedColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    for (let g = 0; g <= 2; g++) {
      const y = padT + (g / 2) * plotH;
      const val = max - (g / 2) * span;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 0.7;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText(fmtNum(val, val >= 1000 ? 0 : 1), padL + plotW + 6, y);
    }

    if (bb && bb.upper.length === candles.length) {
      ctx.beginPath();
      bb.upper.forEach((v, i) => {
        const cx = padL + (i + 0.5) * step;
        i === 0 ? ctx.moveTo(cx, yOf(v)) : ctx.lineTo(cx, yOf(v));
      });
      for (let i = candles.length - 1; i >= 0; i--) {
        const cx = padL + (i + 0.5) * step;
        ctx.lineTo(cx, yOf(bb.lower[i]));
      }
      ctx.closePath();
      ctx.fillStyle = bbColor;
      ctx.globalAlpha = 0.09;
      ctx.fill();
      ctx.globalAlpha = 0.65;
      [bb.upper, bb.lower].forEach(arr => {
        ctx.beginPath();
        arr.forEach((v, i) => {
          const cx = padL + (i + 0.5) * step;
          i === 0 ? ctx.moveTo(cx, yOf(v)) : ctx.lineTo(cx, yOf(v));
        });
        ctx.strokeStyle = bbColor;
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);
        ctx.stroke();
        ctx.setLineDash([]);
      });
      ctx.globalAlpha = 1;
    }

    candles.forEach((cd, i) => {
      const cx = padL + (i + 0.5) * step;
      const isUp = cd.c >= cd.o;
      const color = isUp ? upColor : downColor;

      // Wick (High to Low)
      ctx.beginPath();
      ctx.moveTo(cx, yOf(cd.h));
      ctx.lineTo(cx, yOf(cd.l));
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Body (Open to Close)
      const topY = yOf(Math.max(cd.o, cd.c));
      const botY = yOf(Math.min(cd.o, cd.c));
      const bh = Math.max(1.6, botY - topY);
      ctx.fillStyle = color;
      ctx.fillRect(cx - bodyW / 2, topY, bodyW, bh);
    });

    if (Array.isArray(sma180Series) && sma180Series.length === candles.length) {
      ctx.beginPath();
      sma180Series.forEach((v, i) => {
        const cx = padL + (i + 0.5) * step;
        const y = yOf(v);
        i === 0 ? ctx.moveTo(cx, y) : ctx.lineTo(cx, y);
      });
      ctx.strokeStyle = sma180Color;
      ctx.lineWidth = 1.9;
      ctx.stroke();
    }

    if (Array.isArray(smaSeries) && smaSeries.length === candles.length) {
      ctx.beginPath();
      smaSeries.forEach((v, i) => {
        const cx = padL + (i + 0.5) * step;
        const y = yOf(v);
        i === 0 ? ctx.moveTo(cx, y) : ctx.lineTo(cx, y);
      });
      ctx.strokeStyle = smaColor;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (hoverIdx >= 0 && hoverIdx < candles.length) {
      const cx = padL + (hoverIdx + 0.5) * step;
      ctx.beginPath();
      ctx.moveTo(cx, padT);
      ctx.lineTo(cx, padT + plotH);
      ctx.strokeStyle = mutedColor;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  render();
  attachPointerScrub(
    canvas, padL, plotW, candles.length,
    (idx) => {
      render(idx);
      if (tooltipEl) {
        const cd = candles[idx];
        const tsTxt = fmtCandleTime(cd.t, tf);
        const dec = cd.c >= 1000 ? 0 : cd.c < 2 ? 3 : 2;
        const sma180Txt = sma180Series ? ` · SMA180:${fmtNum(sma180Series[idx], dec)}` : '';
        tooltipEl.textContent = `${tsTxt ? tsTxt + ' · ' : ''}O:${fmtNum(cd.o, dec)} H:${fmtNum(cd.h, dec)} L:${fmtNum(cd.l, dec)} C:${fmtNum(cd.c, dec)}${sma180Txt}`;
        tooltipEl.classList.remove('hidden');
      }
    },
    () => {
      render(-1);
      if (tooltipEl) tooltipEl.classList.add('hidden');
    }
  );
}

function drawCompareChart() {
  const canvas = document.getElementById('compareCanvas');
  const tooltip = document.getElementById('compareTooltip');
  if (!canvas || state.activeTab !== 'compare') return;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const w = rect.width, h = rect.height;
  const padL = 10, padR = 54, padT = 14, padB = 20;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const palette = getChartPalette();
  const borderColor = cssVar('--border');
  const mutedColor = cssVar('--muted');

  const seriesList = state.compareCodes.map((code, idx) => {
    const m = MARKET_BY_CODE[code];
    const raw = m.history[state.compareTf] || m.history['YTD'];
    return { market: m, norm: raw.map(v => (v / raw[0]) * 100), color: palette[idx % palette.length] };
  });
  if (!seriesList.length) return;

  const allVals = seriesList.flatMap(s => s.norm);
  const min = Math.min(98, ...allVals), max = Math.max(102, ...allVals), span = max - min || 1;

  function render(hoverIdx = -1) {
    ctx.clearRect(0, 0, w, h);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = mutedColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (let g = 0; g <= 4; g++) {
      const y = padT + (g / 4) * plotH;
      const val = max - (g / 4) * span;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 0.7;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText(fmtNum(val, 1), padL + plotW + 6, y);
    }

    const y100 = padT + plotH - ((100 - min) / span) * plotH;
    ctx.beginPath();
    ctx.moveTo(padL, y100);
    ctx.lineTo(padL + plotW, y100);
    ctx.strokeStyle = mutedColor;
    ctx.lineWidth = 1;
    ctx.stroke();

    seriesList.forEach(s => {
      ctx.beginPath();
      s.norm.forEach((v, i) => {
        const x = padL + (i / Math.max(1, s.norm.length - 1)) * plotW;
        const y = padT + plotH - ((v - min) / span) * plotH;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    if (hoverIdx >= 0) {
      const len = seriesList[0].norm.length;
      const idx = Math.min(len - 1, hoverIdx);
      const x = padL + (idx / Math.max(1, len - 1)) * plotW;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.strokeStyle = mutedColor;
      ctx.setLineDash([2, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
      seriesList.forEach(s => {
        const mappedIdx = Math.round((idx / Math.max(1, len - 1)) * (s.norm.length - 1));
        const v = s.norm[mappedIdx];
        const y = padT + plotH - ((v - min) / span) * plotH;
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
      });
    }
  }

  render();
  attachPointerScrub(
    canvas, padL, plotW, seriesList[0].norm.length,
    (idx) => {
      render(idx);
      tooltip.innerHTML = seriesList.map(s => {
        const mappedIdx = Math.round((idx / Math.max(1, seriesList[0].norm.length - 1)) * (s.norm.length - 1));
        const val = s.norm[mappedIdx];
        return `<div style="display:flex;justify-content:space-between;gap:12px;" class="tabular">
          <span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${s.color};margin-right:5px;"></span>${s.market.flag} ${s.market.indexName}</span>
          <strong class="${pctClass(val - 100)}">${fmtNum(val, 1)} (${fmtPct(val - 100)})</strong>
        </div>`;
      }).join('');
      tooltip.classList.remove('hidden');
    },
    () => {
      render(-1);
      tooltip.classList.add('hidden');
    }
  );
}

// =========================================================================
// RENDERERS
// =========================================================================
function applyThemeAndControls() {
  document.documentElement.setAttribute('data-theme', state.theme);
  document.getElementById('btnCurrEUR').classList.toggle('active', state.currencyMode === 'EUR');
  document.getElementById('btnCurrLocal').classList.toggle('active', state.currencyMode === 'LOCAL');
  document.getElementById('btnLangDE').classList.toggle('active', state.lang === 'de');
  document.getElementById('btnLangEN').classList.toggle('active', state.lang === 'en');
  document.getElementById('appTitle').textContent = state.lang === 'de' ? 'EuroBörse 27 — Alle EU-Aktienmärkte' : 'EuroBörse 27 — All EU Stock Markets';
  document.getElementById('appSubtitle').textContent = state.lang === 'de'
    ? `27 nationale EU-Börsen inkl. Ungarn, Rumänien, CEE & Baltikum · ${ALL_STOCKS.length} Index-Aktien · SMA-180 & KBV`
    : `27 national EU exchanges incl. Hungary, Romania, CEE & Baltics · ${ALL_STOCKS.length} Index Stocks · SMA-180 & P/B`;
  const stockBadge = document.getElementById('badgeStockTotal');
  if (stockBadge) stockBadge.textContent = String(ALL_STOCKS.length);
}

function renderSummary() {
  const avg = MARKETS.reduce((s, m) => s + m.changePct, 0) / MARKETS.length;
  const up = MARKETS.filter(m => m.changePct >= 0).length;
  const avgEl = document.getElementById('kpiAvgVal');
  avgEl.textContent = fmtPct(avg);
  avgEl.className = `kpi-val tabular ${pctClass(avg)}`;
  document.getElementById('kpiBreadth').textContent = `${up}↑ / ${MARKETS.length - up}↓`;
  document.getElementById('breadthUpBar').style.width = `${(up / MARKETS.length) * 100}%`;
  document.getElementById('breadthDownBar').style.width = `${((MARKETS.length - up) / MARKETS.length) * 100}%`;

  const top = [...MARKETS].sort((a, b) => b.changePct - a.changePct)[0];
  document.getElementById('kpiTopName').textContent = `${top.flag} ${countryName(top)} · ${top.indexName}`;
  document.getElementById('kpiTopMeta').textContent = `${fmtPct(top.changePct)} · ${fmtIndex(top.indexValue)}`;

  const smallCee = MARKETS.filter(m => m.tier === 'small' || m.region === 'cee' || m.region === 'baltic');
  const ceeAvg = smallCee.reduce((s, m) => s + m.changePct, 0) / smallCee.length;
  const ceeEl = document.getElementById('kpiCeeVal');
  ceeEl.textContent = fmtPct(ceeAvg);
  ceeEl.className = `kpi-val tabular ${pctClass(ceeAvg)}`;
  document.getElementById('badgeWatchCount').textContent = state.watchlist.length;
  renderMoversStrip();
}

function renderMoversStrip() {
  const el = document.getElementById('moversStrip');
  if (!el) return;
  const sorted = [...ALL_STOCKS].sort((a, b) => b.c - a.c);
  const gainers = sorted.slice(0, 5);
  const losers = sorted.slice(-5).reverse();
  const renderChip = (st) => {
    const m = MARKET_BY_CODE[st.marketCode];
    return `<button type="button" data-mover-id="${st.id}" class="mover-chip tabular">
      <span>${m.flag}</span><strong>${st.t}</strong>
      <span class="${pctClass(st.c)}" style="font-weight:600;">${fmtPct(st.c)}</span>
    </button>`;
  };
  el.innerHTML =
    `<span class="muted" style="font-size:11.5px;flex-shrink:0;font-weight:600;">EU Top ↑</span>` +
    gainers.map(renderChip).join('') +
    `<span class="muted" style="font-size:11.5px;flex-shrink:0;font-weight:600;margin-left:6px;">Flop ↓</span>` +
    losers.map(renderChip).join('');
  el.querySelectorAll('[data-mover-id]').forEach(b => {
    b.onclick = () => openStockModal(b.dataset.moverId);
  });
}

function getFilteredMarkets() {
  const q = state.marketSearch.trim().toLowerCase();
  const list = MARKETS.filter(m => {
    if (state.regionFilter !== 'all' && m.region !== state.regionFilter) return false;
    if (state.tierFilter !== 'all' && m.tier !== state.tierFilter) return false;
    if (state.currFilter === 'eur' && !m.eurozone) return false;
    if (state.currFilter === 'noneur' && m.eurozone) return false;
    if (state.onlyOpenFilter && !isExchangeOpen(m.hours)) return false;
    if (q) {
      const hay = `${m.nameDE} ${m.nameEN} ${m.code} ${m.exchange} ${m.indexName} ${m.city} ${m.currency} ${m.mic}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  list.sort((a, b) => {
    if (state.marketSort === 'mcap_asc') return a.mcapEurBn - b.mcapEurBn;
    if (state.marketSort === 'chg_desc') return b.changePct - a.changePct;
    if (state.marketSort === 'chg_asc') return a.changePct - b.changePct;
    if (state.marketSort === 'ytd_desc') return b.ytdPct - a.ytdPct;
    if (state.marketSort === 'name_asc') return countryName(a).localeCompare(countryName(b));
    return b.mcapEurBn - a.mcapEurBn;
  });
  return list;
}

function selectMarket(code) {
  state.selectedMarketCode = code;
  state.detailStockFilter = '';
  renderMarketsList();
  renderMarketDetail();
  fetchMarketChartIfLive(code, state.detailTf);
  fetchMarketConstituentsIfLive(code);
}

function stepSelectedMarket(delta) {
  const list = getFilteredMarkets();
  if (!list.length) return;
  const idx = list.findIndex(m => m.code === state.selectedMarketCode);
  const nextIdx = idx < 0 ? 0 : (idx + delta + list.length) % list.length;
  selectMarket(list[nextIdx].code);
  showSwipeToast(`${list[nextIdx].flag} ${countryName(list[nextIdx])} · ${list[nextIdx].indexName}`);
}

function renderMarketsList() {
  document.querySelectorAll('.region-pill').forEach(b => b.classList.toggle('active', b.dataset.region === state.regionFilter));
  document.querySelectorAll('.tier-pill').forEach(b => b.classList.toggle('active', b.dataset.tier === state.tierFilter));
  document.querySelectorAll('.curr-pill').forEach(b => b.classList.toggle('active', b.dataset.currfilter === state.currFilter));
  const openBtn = document.getElementById('btnOnlyOpen');
  if (openBtn) {
    const openCount = MARKETS.filter(m => isExchangeOpen(m.hours)).length;
    openBtn.classList.toggle('active', state.onlyOpenFilter);
    openBtn.textContent = `● Offen (${openCount})`;
  }
  document.getElementById('btnViewCards').classList.toggle('active', state.marketViewMode === 'cards');
  document.getElementById('btnViewTable').classList.toggle('active', state.marketViewMode === 'table');

  const list = getFilteredMarkets();
  document.getElementById('marketsCountLabel').textContent = `${list.length} / 27 EU-Märkte`;

  const grid = document.getElementById('marketsGrid');
  const tableWrap = document.getElementById('marketsTableWrap');

  if (state.marketViewMode === 'cards') {
    grid.classList.remove('hidden');
    tableWrap.classList.add('hidden');
    grid.innerHTML = list.map(m => `
      <button type="button" data-market-code="${m.code}" class="market-card ${m.code === state.selectedMarketCode ? 'selected' : ''}">
        <div class="mc-top">
          <div style="min-width:0;">
            <div class="mc-country">${m.flag} <span>${countryName(m)}</span> <span class="tag">${m.currency}</span> ${openBadgeHtml(m.hours)}</div>
            <div class="mc-exchange">${m.exchange}</div>
          </div>
          <div style="text-align:right;flex-shrink:0;" class="tabular">
            <div style="font-weight:600;font-size:13px;">${fmtIndex(m.indexValue)}</div>
            <div style="font-weight:600;font-size:12px;" class="${pctClass(m.changePct)}">${fmtPct(m.changePct)}</div>
          </div>
        </div>
        <div class="mc-bottom">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
            <strong style="color:var(--fg);">${m.indexName}</strong> · ${m.stocks.length} Aktien · KBV ${fmtNum(m.pb, 2)}× · ${statusBadgeHtml(m.liveStatus, m.sourceSymbol || '')}
          </span>
          <canvas data-spark="${m.code}" class="spark-canvas"></canvas>
        </div>
      </button>
    `).join('') || `<div class="card muted" style="grid-column:1/-1;text-align:center;">Keine EU-Märkte für diesen Filter gefunden.</div>`;

    grid.querySelectorAll('canvas[data-spark]').forEach(c => {
      const m = MARKET_BY_CODE[c.dataset.spark];
      if (m) drawSparkline(c, m.history['1D'], m.changePct >= 0);
    });
  } else {
    grid.classList.add('hidden');
    tableWrap.classList.remove('hidden');
    document.getElementById('marketsTableBody').innerHTML = list.map(m => `
      <tr data-market-code="${m.code}" style="cursor:pointer;${m.code === state.selectedMarketCode ? 'background:var(--surface-subtle);' : ''}">
        <td>
          <strong>${m.flag} ${countryName(m)}</strong> <span class="muted">(${m.currency})</span> ${openBadgeHtml(m.hours)}
          <div class="muted" style="font-size:12px;">${m.exchange} · ${m.stocks.length} Titel</div>
        </td>
        <td><strong>${m.indexName}</strong> ${statusBadgeHtml(m.liveStatus, m.sourceSymbol || '')}</td>
        <td class="num tabular">${fmtIndex(m.indexValue)}</td>
        <td class="num tabular ${pctClass(m.changePct)}"><strong>${fmtPct(m.changePct)}</strong></td>
        <td class="num tabular ${pctClass(m.ytdPct)}">${fmtPct(m.ytdPct)}</td>
        <td class="num tabular ${m.pb <= 1.2 ? 'pos' : ''}">${fmtNum(m.pb, 2)}×</td>
        <td class="num tabular">${fmtMcapBn(m.mcapEurBn)}</td>
      </tr>
    `).join('');
  }

  document.querySelectorAll('[data-market-code]').forEach(el => {
    el.onclick = () => {
      selectMarket(el.dataset.marketCode);
      if (window.innerWidth < 1024) {
        document.getElementById('marketDetailPane')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
  });
}

const DETAIL_TFS = [
  { id: '15m', label: '15m' },
  { id: '1D', label: '1T' },
  { id: '1W', label: '1W' },
  { id: '1M', label: '1M' },
  { id: '3M', label: '3M' },
  { id: 'YTD', label: 'YTD' },
  { id: '1Y', label: '1J' },
  { id: '5Y', label: '5J' }
];

function renderDetailStockRows(m) {
  const listEl = document.getElementById('detailStockList');
  if (!listEl) return;
  const q = state.detailStockFilter.trim().toLowerCase();
  const filtered = q
    ? m.stocks.filter(st => `${st.t} ${st.n} ${st.s}`.toLowerCase().includes(q))
    : m.stocks;

  listEl.innerHTML = filtered.map(st => {
    const watched = state.watchlist.includes(st.id);
    const pbCls = st.pb < 1.0 ? 'pos' : '';
    return `
      <div class="stock-row">
        <button type="button" data-open-stock="${st.id}" class="stock-row-btn">
          <div style="font-size:13px;"><strong>${st.t}</strong> <span class="muted">${st.n}</span> ${statusBadgeHtml(st.liveStatus, st.sourceSymbol || '')}</div>
          <div class="muted tabular" style="font-size:11.5px;">${st.s} · KGV ${fmtNum(st.pe, 1)} · <span class="${pbCls}">KBV ${fmtNum(st.pb, 2)}×</span> · Div ${fmtNum(st.d, 1)}%</div>
        </button>
        <div style="text-align:right;" class="tabular">
          <div style="font-weight:600;font-size:13px;">${fmtPrice(st.p, st.currency)}</div>
          <div style="font-size:12px;" class="${pctClass(st.c)}">${fmtPct(st.c)}</div>
        </div>
        <button type="button" data-toggle-watch="${st.id}" class="btn btn-subtle" style="padding:4px 7px;color:${watched ? 'var(--warning)' : 'var(--muted)'};">${watched ? '★' : '☆'}</button>
      </div>`;
  }).join('') || `<div class="muted" style="padding:14px;text-align:center;font-size:12px;">Keine Aktie im ${m.indexName} für „${state.detailStockFilter}“ gefunden.</div>`;

  listEl.querySelectorAll('[data-open-stock]').forEach(b => b.onclick = () => openStockModal(b.dataset.openStock));
  listEl.querySelectorAll('[data-toggle-watch]').forEach(b => b.onclick = () => toggleWatchlist(b.dataset.toggleWatch));
}

function renderMarketDetail() {
  const m = MARKET_BY_CODE[state.selectedMarketCode] || MARKETS[0];
  const pane = document.getElementById('marketDetailPane');
  const { candles, closeVals, sma180 } = getChartDataWithSma180(m, state.detailTf, false);
  const periodPct = closeVals.length >= 2 ? ((closeVals[closeVals.length - 1] - closeVals[0]) / closeVals[0]) * 100 : m.changePct;
  const fxNote = m.currency === 'EUR' ? 'Eurozone (EUR)' : `1 EUR = ${fmtNum(liveFx[m.currency], 2)} ${m.currency}`;

  const rsi = calcRsi(closeVals, 14);
  const rsiLabel = rsi >= 70 ? 'Überkauft' : rsi <= 30 ? 'Überverkauft' : 'Neutral';
  const rsiCls = rsi >= 70 ? 'neg' : rsi <= 30 ? 'pos' : 'muted';
  const highVal = Math.max(...candles.map(c => c.h));
  const lowVal = Math.min(...candles.map(c => c.l));
  const smaSeries = state.showSma ? calcSma(closeVals, 5) : null;
  const sma180Series = state.showSma180 ? sma180 : null;
  const bbCalc = calcBollinger(closeVals, 20, 2);
  const bbData = state.showBb ? bbCalc : null;
  const lastClose = closeVals[closeVals.length - 1] || m.indexValue;
  const lastSma180 = sma180[sma180.length - 1] || lastClose;
  const sma180DiffPct = lastSma180 > 0 ? ((lastClose - lastSma180) / lastSma180) * 100 : 0;

  const liveBadgeNote = m.liveConstituentsCount
    ? ` · ${m.liveConstituentsCount}/${m.stocks.length} Live`
    : '';

  pane.innerHTML = `
    <div id="detailSwipeHeader" style="display:flex;justify-content:space-between;align-items:start;gap:8px;">
      <div style="min-width:0;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span style="font-size:20px;">${m.flag}</span>
          <h2 style="margin:0;font-size:17px;">${countryName(m)}</h2>
          <span class="tag">${m.mic}</span>
          ${openBadgeHtml(m.hours)}
          ${statusBadgeHtml(m.liveStatus, m.sourceSymbol || '')}
        </div>
        <div class="muted" style="font-size:12px;margin-top:2px;">${m.exchange} · ${m.city}${m.sourceSymbol ? ` · Feed: ${m.sourceSymbol}` : ''}</div>
      </div>
      <div style="display:flex;gap:4px;flex-shrink:0;">
        <button id="btnPrevMarket" type="button" class="btn" title="Vorheriger Markt">‹</button>
        <button id="btnNextMarket" type="button" class="btn" title="Nächster Markt">›</button>
        <button id="btnAddToCompare" type="button" class="btn">+</button>
      </div>
    </div>

    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px;">
      <div>
        <div class="muted" style="font-size:12px;">${m.indexName}</div>
        <div style="display:flex;align-items:baseline;gap:8px;" class="tabular">
          <strong style="font-size:22px;">${fmtIndex(m.indexValue)}</strong>
          <span style="font-weight:600;font-size:13px;" class="${pctClass(m.changePct)}">${fmtPct(m.changePct)} (1T)</span>
        </div>
      </div>
      <div class="segmented">
        <button data-dtype="line" class="dtype-btn ${state.detailChartType === 'line' ? 'active' : ''}">Linie</button>
        <button data-dtype="candle" class="dtype-btn ${state.detailChartType === 'candle' ? 'active' : ''}">Kerzen</button>
      </div>
    </div>

    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">
      <div class="segmented tf-strip">
        ${DETAIL_TFS.map(tf => `<button data-dtf="${tf.id}" class="dtf-btn ${state.detailTf === tf.id ? 'active' : ''}">${tf.label}</button>`).join('')}
      </div>
      <div style="display:flex;gap:4px;flex-wrap:wrap;">
        <button id="btnToggleSma" type="button" class="pill ${state.showSma ? 'active' : ''}" style="padding:3px 7px;">SMA-5</button>
        <button id="btnToggleSma180" type="button" class="pill sma180-pill ${state.showSma180 ? 'active' : ''}" style="padding:3px 7px;">SMA-180</button>
        <button id="btnToggleBb" type="button" class="pill bb-pill ${state.showBb ? 'active' : ''}" style="padding:3px 7px;">BB(20)</button>
      </div>
    </div>

    <div class="tabular muted" style="font-size:11.5px;display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;">
      <span>SMA-180: <strong style="color:${state.theme === 'dark' ? '#60a5fa' : '#2563eb'};">${fmtIndex(lastSma180)}</strong> (<span class="${pctClass(sma180DiffPct)}">${fmtPct(sma180DiffPct)}</span>)</span>
      ${bbCalc ? `<span>BB: <strong style="color:${state.theme === 'dark' ? '#2dd4bf' : '#0d9488'};">${bbCalc.posLabel} (${fmtNum(bbCalc.pctB, 0)}%)</strong></span>` : ''}
      <span>RSI-14: <strong class="${rsiCls}">${fmtNum(rsi, 0)} (${rsiLabel})</strong></span>
      <span>H ${fmtIndex(highVal)} / T ${fmtIndex(lowVal)} (${fmtPct(periodPct)})</span>
    </div>

    <div class="chart-box" style="height:215px;">
      <canvas id="detailChartCanvas"></canvas>
      <div id="detailChartTooltip" class="chart-tooltip hidden tabular"></div>
    </div>

    <div class="detail-metrics">
      <div class="metric-box"><div class="kpi-label">Marktkapitalisierung</div><div class="tabular" style="font-weight:600;">${fmtMcapBn(m.mcapEurBn)}</div></div>
      <div class="metric-box"><div class="kpi-label">Ø KGV / KBV / Div.</div><div class="tabular" style="font-weight:600;">${fmtNum(m.pe, 1)} · <span class="${m.pb <= 1.2 ? 'pos' : ''}">${fmtNum(m.pb, 2)}×</span> · ${fmtNum(m.divYield, 1)}%</div></div>
      <div class="metric-box"><div class="kpi-label">Währung (EZB Live-FX)</div><div style="font-weight:600;">${fxNote}</div></div>
      <div class="metric-box"><div class="kpi-label">Handelszeit</div><div class="tabular" style="font-weight:600;">${m.hours}</div></div>
    </div>

    <p class="muted" style="margin:0;font-size:12.5px;">${state.lang === 'de' ? m.summaryDE : m.summaryEN}</p>

    <div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:12px;margin-bottom:6px;flex-wrap:wrap;">
        <strong>Alle ${m.stocks.length} Index-Aktien (${m.indexName})</strong>
        <span class="muted">${state.currencyMode === 'EUR' ? 'Kurse in EUR' : `Kurse in ${m.currency}`}${liveBadgeNote}</span>
      </div>
      ${m.stocks.length > 8 ? `<input id="detailStockSearch" type="search" class="input" style="width:100%;margin-bottom:6px;padding:6px 9px;font-size:12.5px;" placeholder="Im ${m.indexName} filtern (Ticker, Name, Sektor)..." value="${state.detailStockFilter.replace(/"/g, '&quot;')}" />` : ''}
      <div id="detailStockList" class="stock-list"></div>
    </div>
  `;

  renderDetailStockRows(m);

  const dSearch = document.getElementById('detailStockSearch');
  if (dSearch) {
    dSearch.oninput = (e) => {
      state.detailStockFilter = e.target.value;
      renderDetailStockRows(m);
    };
  }

  document.getElementById('btnPrevMarket').onclick = () => stepSelectedMarket(-1);
  document.getElementById('btnNextMarket').onclick = () => stepSelectedMarket(1);
  document.getElementById('btnAddToCompare').onclick = () => {
    if (!state.compareCodes.includes(m.code)) {
      if (state.compareCodes.length >= 6) state.compareCodes.shift();
      state.compareCodes.push(m.code);
    }
    switchTab('compare');
  };
  document.getElementById('btnToggleSma').onclick = () => {
    state.showSma = !state.showSma;
    renderMarketDetail();
  };
  document.getElementById('btnToggleSma180').onclick = () => {
    state.showSma180 = !state.showSma180;
    renderMarketDetail();
  };
  document.getElementById('btnToggleBb').onclick = () => {
    state.showBb = !state.showBb;
    renderMarketDetail();
  };
  pane.querySelectorAll('.dtype-btn').forEach(b => b.onclick = () => {
    state.detailChartType = b.dataset.dtype;
    renderMarketDetail();
  });
  pane.querySelectorAll('.dtf-btn').forEach(b => b.onclick = () => {
    state.detailTf = b.dataset.dtf;
    if (state.detailTf === '15m') state.detailChartType = 'candle';
    renderMarketDetail();
    fetchMarketChartIfLive(m.code, state.detailTf);
  });

  // Swipe left/right on market detail header to switch between EU countries
  const hdr = document.getElementById('detailSwipeHeader');
  if (hdr) {
    let sx = 0, sy = 0;
    hdr.ontouchstart = (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; };
    hdr.ontouchend = (e) => {
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        e.stopPropagation();
        stepSelectedMarket(dx < 0 ? 1 : -1);
      }
    };
  }

  requestAnimationFrame(() => {
    const canvas = document.getElementById('detailChartCanvas');
    const tip = document.getElementById('detailChartTooltip');
    if (state.detailChartType === 'candle') {
      drawCandleChart(canvas, candles, tip, m.indexName, state.detailTf, smaSeries, sma180Series, bbData);
    } else {
      drawDetailChart(canvas, closeVals, periodPct >= 0, tip, m.indexName, smaSeries, sma180Series, bbData);
    }
  });
}

function renderHeatmap() {
  if (!state.heatmapMode) state.heatmapMode = 'countries';
  document.querySelectorAll('.hm-mode-btn').forEach(b => b.classList.toggle('active', b.dataset.hmmode === state.heatmapMode));
  document.querySelectorAll('.hm-metric-btn').forEach(b => b.classList.toggle('active', b.dataset.hm === state.heatmapMetric));

  if (state.heatmapMode === 'sectors') {
    const bySec = {};
    ALL_STOCKS.forEach(st => {
      if (!bySec[st.s]) bySec[st.s] = [];
      bySec[st.s].push(st);
    });
    const sectors = Object.entries(bySec).map(([name, stocks]) => {
      const avgDay = stocks.reduce((s, x) => s + x.c, 0) / stocks.length;
      const avgPb = stocks.reduce((s, x) => s + x.pb, 0) / stocks.length;
      const avgPe = stocks.reduce((s, x) => s + x.pe, 0) / stocks.length;
      const avgDiv = stocks.reduce((s, x) => s + x.d, 0) / stocks.length;
      const totalMcap = stocks.reduce((s, x) => s + x.m, 0);
      const best = [...stocks].sort((a, b) => b.c - a.c)[0];
      return { name, count: stocks.length, avgDay, avgPb, avgPe, avgDiv, totalMcap, best };
    }).sort((a, b) => {
      if (state.heatmapMetric === 'pb') return a.avgPb - b.avgPb;
      if (state.heatmapMetric === 'div') return b.avgDiv - a.avgDiv;
      return b.avgDay - a.avgDay;
    });

    document.getElementById('heatmapContainer').innerHTML = `
      <div>
        <div style="display:flex;justify-content:space-between;font-size:13px;">
          <strong>Alle ${sectors.length} EU-27 Aktiensektoren (${ALL_STOCKS.length} Titel)</strong>
          <span class="muted">Klick öffnet Sektor im Screener</span>
        </div>
        <div class="hm-grid">
          ${sectors.map(sec => {
            const val = state.heatmapMetric === 'pb' ? sec.avgPb : state.heatmapMetric === 'div' ? sec.avgDiv : sec.avgDay;
            const clr = state.heatmapMetric === 'div'
              ? 'var(--primary)'
              : state.heatmapMetric === 'pb'
                ? (val <= 1.5 ? 'var(--success)' : val >= 2.8 ? 'var(--warning)' : 'var(--primary)')
                : (val >= 0 ? 'var(--success)' : 'var(--error)');
            const pctMix = state.heatmapMetric === 'div'
              ? Math.min(30, Math.max(8, Math.round(val * 4.5)))
              : state.heatmapMetric === 'pb'
                ? Math.min(30, Math.max(10, Math.round((3.6 - Math.min(3.0, val)) * 10)))
                : Math.min(32, Math.max(8, Math.round(Math.abs(val) * 22)));
            const formattedVal = state.heatmapMetric === 'pb'
              ? `${fmtNum(val, 2)}×`
              : state.heatmapMetric === 'div'
                ? `${fmtNum(val, 1)}%`
                : fmtPct(val);
            const valCls = state.heatmapMetric === 'pb' ? (val <= 1.5 ? 'pos' : '') : state.heatmapMetric === 'div' ? '' : pctClass(val);
            return `
              <button type="button" data-hm-sector="${sec.name}" class="hm-tile" style="background:color-mix(in srgb, ${clr} ${pctMix}%, var(--bg));">
                <div style="display:flex;justify-content:space-between;font-size:12px;">
                  <strong>${sec.name}</strong>
                  <span class="muted">${sec.count} Aktien</span>
                </div>
                <div class="muted tabular" style="font-size:11px;margin-top:2px;">Ø KGV ${fmtNum(sec.avgPe, 1)} · Top: ${sec.best.t} (${fmtPct(sec.best.c)})</div>
                <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:6px;" class="tabular">
                  <strong style="font-size:15px;" class="${valCls}">${formattedVal}</strong>
                  <span class="muted" style="font-size:11.5px;">${fmtMcapBn(sec.totalMcap)}</span>
                </div>
              </button>`;
          }).join('')}
        </div>
      </div>`;

    document.querySelectorAll('[data-hm-sector]').forEach(b => b.onclick = () => {
      state.screenerSector = b.dataset.hmSector;
      const sSel = document.getElementById('screenerSector');
      if (sSel) sSel.value = state.screenerSector;
      switchTab('screener');
    });
    return;
  }

  const regions = ['cee', 'baltic', 'west', 'south', 'north'];
  document.getElementById('heatmapContainer').innerHTML = regions.map(reg => {
    const list = MARKETS.filter(m => m.region === reg);
    const avgVal = list.reduce((s, m) => s + (
      state.heatmapMetric === 'day' ? m.changePct
        : state.heatmapMetric === 'ytd' ? m.ytdPct
        : state.heatmapMetric === 'pb' ? m.pb
        : m.divYield
    ), 0) / list.length;
    const avgLabel = state.heatmapMetric === 'pb'
      ? `Ø KBV ${fmtNum(avgVal, 2)}×`
      : state.heatmapMetric === 'div'
        ? `Ø ${fmtNum(avgVal, 1)}%`
        : `Ø ${fmtPct(avgVal)}`;
    return `
      <div>
        <div style="display:flex;justify-content:space-between;font-size:13px;">
          <strong>${REGION_LABELS[state.lang][reg]} (${list.length})</strong>
          <span class="muted tabular">${avgLabel}</span>
        </div>
        <div class="hm-grid">
          ${list.map(m => {
            const val = state.heatmapMetric === 'day' ? m.changePct
              : state.heatmapMetric === 'ytd' ? m.ytdPct
              : state.heatmapMetric === 'pb' ? m.pb
              : m.divYield;
            const clr = state.heatmapMetric === 'div'
              ? 'var(--primary)'
              : state.heatmapMetric === 'pb'
                ? (val <= 1.25 ? 'var(--success)' : val >= 2.2 ? 'var(--warning)' : 'var(--primary)')
                : (val >= 0 ? 'var(--success)' : 'var(--error)');
            const pctMix = state.heatmapMetric === 'div'
              ? Math.min(30, Math.max(8, Math.round(val * 4)))
              : state.heatmapMetric === 'pb'
                ? Math.min(30, Math.max(10, Math.round((3.2 - Math.min(2.6, val)) * 12)))
                : Math.min(32, Math.max(8, Math.round(Math.abs(val) * (state.heatmapMetric === 'day' ? 18 : 1.3))));
            const formattedVal = state.heatmapMetric === 'pb'
              ? `${fmtNum(val, 2)}×`
              : state.heatmapMetric === 'div'
                ? `${fmtNum(val, 1)}%`
                : fmtPct(val);
            const valCls = state.heatmapMetric === 'pb'
              ? (val <= 1.25 ? 'pos' : '')
              : state.heatmapMetric === 'div'
                ? ''
                : pctClass(val);
            return `
              <button type="button" data-hm-code="${m.code}" class="hm-tile" style="background:color-mix(in srgb, ${clr} ${pctMix}%, var(--bg));">
                <div style="display:flex;justify-content:space-between;font-size:12px;">
                  <strong>${m.flag} ${countryName(m)}</strong>
                  <span class="muted">${m.currency}</span>
                </div>
                <div class="muted" style="font-size:11.5px;margin-top:2px;">${m.indexName} · ${m.stocks.length} Titel</div>
                <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:6px;" class="tabular">
                  <strong style="font-size:15px;" class="${valCls}">${formattedVal}</strong>
                  <span class="muted" style="font-size:11.5px;">${fmtMcapBn(m.mcapEurBn)}</span>
                </div>
              </button>`;
          }).join('')}
        </div>
      </div>`;
  }).join('');

  document.querySelectorAll('[data-hm-code]').forEach(b => b.onclick = () => {
    state.selectedMarketCode = b.dataset.hmCode;
    state.detailStockFilter = '';
    switchTab('markets');
    fetchMarketChartIfLive(state.selectedMarketCode, state.detailTf);
    fetchMarketConstituentsIfLive(state.selectedMarketCode);
  });
}

let screenerAllLiveRunning = false;
let screenerSearchTimer = null;
let screenerRemoteResults = [];
let screenerRemoteQuery = '';

function updateScreenerLiveBadge() {
  const badge = document.getElementById('screenerLiveBadge');
  if (!badge) return;
  const liveCnt = ALL_STOCKS.filter(s => s.liveStatus === 'live').length;
  badge.textContent = `● Live: ${liveCnt}/${ALL_STOCKS.length}`;
  badge.style.color = liveCnt > 200 ? 'var(--success)' : 'var(--muted)';
}

async function loadAllScreenerMarketsLive(force = false) {
  if (!state.liveConnected || screenerAllLiveRunning) return;
  const pending = MARKETS.filter(m => force || !loadedMarketConstituents.has(m.code));
  if (!pending.length) {
    updateScreenerLiveBadge();
    return;
  }
  screenerAllLiveRunning = true;
  const btn = document.getElementById('btnScreenerLoadAllLive');
  if (btn) btn.textContent = '⏳ Lade alle 27 Börsen…';
  try {
    for (let i = 0; i < pending.length; i += 2) {
      const pair = pending.slice(i, i + 2);
      await Promise.all(pair.map(m => fetchMarketConstituentsIfLive(m.code, force)));
      updateScreenerLiveBadge();
      if (btn) btn.textContent = `⏳ ${Math.min(MARKETS.length, loadedMarketConstituents.size)}/27 Börsen…`;
    }
  } finally {
    screenerAllLiveRunning = false;
    updateScreenerLiveBadge();
    if (btn) btn.textContent = '⚡ Alle Live aktualisieren';
    if (state.activeTab === 'screener') renderScreener();
  }
}

function registerRemoteStock(item) {
  const m = MARKET_BY_CODE[item.countryCode] || MARKET_BY_CODE['DE'];
  const id = `${m.code}:${item.ticker}`;
  if (STOCK_BY_ID[id]) {
    STOCK_BY_ID[id].p = item.p;
    STOCK_BY_ID[id].c = item.c;
    STOCK_BY_ID[id].liveStatus = 'live';
    STOCK_BY_ID[id].sourceSymbol = item.symbol;
    return STOCK_BY_ID[id];
  }
  const baseSeries = Array.isArray(item.series1M) && item.series1M.length >= 4
    ? item.series1M
    : Array.from({ length: 24 }, () => item.p);
  const st = {
    id,
    t: item.ticker,
    y: item.symbol,
    n: item.name,
    s: item.sector || 'EU-Aktie',
    p: item.p,
    c: item.c,
    m: 0.5,
    pe: 14.0,
    pb: 1.40,
    d: 2.0,
    marketCode: m.code,
    currency: item.currency || m.currency,
    liveStatus: 'live',
    sourceSymbol: item.symbol,
    liveUpdatedAt: new Date().toISOString(),
    basePrice: item.p / (1 + item.c / 100),
    dailyBaseline260: baseSeries,
    history: baseSeries,
    historyByTf: { '15m': baseSeries, '1D': baseSeries, '1W': baseSeries, '1M': baseSeries, '3M': baseSeries, '1Y': baseSeries },
    candles: {},
    sma180: {}
  };
  STOCK_BY_ID[id] = st;
  ALL_STOCKS.push(st);
  const stockBadge = document.getElementById('badgeStockTotal');
  if (stockBadge) stockBadge.textContent = String(ALL_STOCKS.length);
  return st;
}

function renderScreenerRemoteBox() {
  const box = document.getElementById('screenerRemoteBox');
  const listEl = document.getElementById('screenerRemoteList');
  const titleEl = document.getElementById('screenerRemoteTitle');
  if (!box || !listEl) return;

  const q = state.screenerSearch.trim();
  if (q.length < 2 || !screenerRemoteResults.length) {
    box.classList.add('hidden');
    return;
  }

  // Filter out symbols already matched by exact yahoo symbol in ALL_STOCKS
  const existingSyms = new Set(ALL_STOCKS.map(s => (s.y || '').toUpperCase()));
  const extras = screenerRemoteResults.filter(r => !existingSyms.has(r.symbol.toUpperCase()));
  if (!extras.length) {
    box.classList.add('hidden');
    return;
  }

  box.classList.remove('hidden');
  if (titleEl) titleEl.textContent = `Weitere Live-EU-Aktien für „${screenerRemoteQuery}“ (${extras.length})`;
  listEl.innerHTML = extras.map((r, idx) => {
    const m = MARKET_BY_CODE[r.countryCode] || MARKET_BY_CODE['DE'];
    return `
      <button type="button" data-remote-idx="${idx}" class="market-card" style="padding:9px 10px;gap:4px;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;">
          <strong style="font-size:13px;">${m.flag} ${r.ticker} <span class="tag" style="color:var(--success);">● LIVE</span></strong>
          <strong class="tabular" style="font-size:13px;">${fmtPrice(r.p, r.currency)}</strong>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;font-size:11.5px;">
          <span class="muted" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${r.name} · ${r.exchange}</span>
          <span class="tabular ${pctClass(r.c)}" style="font-weight:600;flex-shrink:0;">${fmtPct(r.c)}</span>
        </div>
      </button>`;
  }).join('');

  listEl.querySelectorAll('[data-remote-idx]').forEach(b => {
    b.onclick = () => {
      const item = extras[Number(b.dataset.remoteIdx)];
      if (!item) return;
      const st = registerRemoteStock(item);
      renderScreener();
      openStockModal(st.id);
    };
  });
}

function triggerRemoteEuSearch(query) {
  clearTimeout(screenerSearchTimer);
  const clean = query.trim();
  if (clean.length < 2 || !state.liveConnected) {
    screenerRemoteResults = [];
    renderScreenerRemoteBox();
    return;
  }
  screenerSearchTimer = setTimeout(async () => {
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(clean)}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (state.screenerSearch.trim() !== clean) return;
      screenerRemoteQuery = clean;
      screenerRemoteResults = Array.isArray(data.results) ? data.results : [];
      renderScreenerRemoteBox();
    } catch {}
  }, 320);
}

function renderScreenerIndexChips() {
  const wrap = document.getElementById('screenerIndexChips');
  if (!wrap) return;
  const ordered = [
    ...MARKETS.filter(m => ['AT', 'DE', 'FR', 'HU', 'RO', 'PL', 'NL', 'IT', 'ES', 'SE', 'DK', 'BE', 'FI', 'IE', 'PT', 'GR', 'CZ', 'HR', 'SI', 'BG', 'EE', 'LT', 'LV', 'LU', 'CY', 'MT', 'SK'].includes(m.code))
  ];
  // Put AT, DE, HU, RO, FR, PL first for quick access, then all remaining EU-27 indices
  const priority = ['AT', 'DE', 'HU', 'RO', 'FR', 'PL', 'IT', 'ES', 'NL', 'SE', 'DK', 'BE', 'FI', 'IE', 'PT', 'GR', 'CZ', 'HR', 'SI', 'BG', 'EE', 'LT', 'LV', 'LU', 'CY', 'MT', 'SK'];
  ordered.sort((a, b) => priority.indexOf(a.code) - priority.indexOf(b.code));

  wrap.innerHTML = `<button type="button" data-schip="all" class="pill ${state.screenerCountry === 'all' ? 'active' : ''}" style="flex-shrink:0;">Alle EU (${ALL_STOCKS.length})</button>` +
    ordered.map(m => `<button type="button" data-schip="${m.code}" class="pill ${state.screenerCountry === m.code ? 'active' : ''}" style="flex-shrink:0;">${m.flag} ${m.indexName.split(' ')[0]} (${m.stocks.length})</button>`).join('');

  wrap.querySelectorAll('[data-schip]').forEach(b => {
    b.onclick = () => {
      state.screenerCountry = b.dataset.schip;
      const cSel = document.getElementById('screenerCountry');
      if (cSel) cSel.value = state.screenerCountry;
      renderScreener();
      if (state.screenerCountry !== 'all') fetchMarketConstituentsIfLive(state.screenerCountry);
    };
  });
}

function initScreenerDropdowns() {
  const cSel = document.getElementById('screenerCountry');
  const sSel = document.getElementById('screenerSector');
  cSel.innerHTML = `<option value="all">Alle 27 EU-Länder (${ALL_STOCKS.length})</option>` +
    [...MARKETS].sort((a, b) => a.nameDE.localeCompare(b.nameDE)).map(m => `<option value="${m.code}">${m.flag} ${m.nameDE} (${m.indexName} · ${m.stocks.length})</option>`).join('');
  sSel.innerHTML = `<option value="all">Alle Sektoren</option>` +
    [...new Set(ALL_STOCKS.map(s => s.s))].sort().map(s => `<option value="${s}">${s}</option>`).join('');
}

function renderScreener() {
  renderScreenerIndexChips();
  updateScreenerLiveBadge();
  const q = state.screenerSearch.trim().toLowerCase();
  const list = ALL_STOCKS.filter(st => {
    const m = MARKET_BY_CODE[st.marketCode];
    if (state.screenerCountry !== 'all' && st.marketCode !== state.screenerCountry) return false;
    if (state.screenerSector !== 'all' && st.s !== state.screenerSector) return false;
    if (state.screenerTier === 'graham' && !(st.pe > 0 && st.pb > 0 && st.pe * st.pb <= 22.5)) return false;
    if (state.screenerTier === 'under_book' && !(st.pb > 0 && st.pb < 1.2)) return false;
    if (state.screenerTier === 'small' && m.tier !== 'small') return false;
    if (state.screenerTier === 'cee_baltic' && m.region !== 'cee' && m.region !== 'baltic') return false;
    if (q && !`${st.t} ${st.n} ${st.s} ${m.nameDE} ${m.nameEN} ${m.indexName} ${m.exchange}`.toLowerCase().includes(q)) return false;
    return true;
  });
  list.sort((a, b) => {
    if (state.screenerSort === 'chg_desc') return b.c - a.c;
    if (state.screenerSort === 'chg_asc') return a.c - b.c;
    if (state.screenerSort === 'pb_asc') return a.pb - b.pb;
    if (state.screenerSort === 'pb_desc') return b.pb - a.pb;
    if (state.screenerSort === 'graham_asc') return (a.pe * a.pb) - (b.pe * b.pb);
    if (state.screenerSort === 'div_desc') return b.d - a.d;
    if (state.screenerSort === 'pe_asc') return a.pe - b.pe;
    return b.m - a.m;
  });

  // If user searched and matched local stocks aren't live yet, auto-load their markets live
  if (q && state.liveConnected && list.length > 0 && list.length <= 45) {
    const needCodes = [...new Set(list.filter(s => s.y && s.liveStatus !== 'live' && !loadedMarketConstituents.has(s.marketCode)).map(s => s.marketCode))].slice(0, 3);
    needCodes.forEach(c => fetchMarketConstituentsIfLive(c));
  }

  document.querySelectorAll('.stier-btn').forEach(b => b.classList.toggle('active', b.dataset.stier === state.screenerTier));
  document.getElementById('screenerCount').textContent = `${list.length} / ${ALL_STOCKS.length} Index-Aktien`;
  document.getElementById('screenerTableBody').innerHTML = list.map(st => {
    const m = MARKET_BY_CODE[st.marketCode];
    const watched = state.watchlist.includes(st.id);
    return `
      <tr>
        <td>
          <button type="button" data-open-stock="${st.id}" class="stock-row-btn">
            <strong>${st.t}</strong> ${statusBadgeHtml(st.liveStatus, st.sourceSymbol || '')}
            <div class="muted" style="font-size:12px;">${st.n}</div>
          </button>
        </td>
        <td>${m.flag} ${countryName(m)}<div class="muted" style="font-size:11.5px;">${m.indexName} · ${m.currency}</div></td>
        <td>${st.s}</td>
        <td class="num tabular"><strong>${fmtPrice(st.p, st.currency)}</strong></td>
        <td class="num tabular ${pctClass(st.c)}"><strong>${fmtPct(st.c)}</strong></td>
        <td class="num tabular">${fmtNum(st.pe, 1)}</td>
        <td class="num tabular ${st.pb < 1.0 ? 'pos' : ''}"><strong>${fmtNum(st.pb, 2)}×</strong></td>
        <td class="num tabular">${fmtNum(st.d, 1)}%</td>
        <td class="num tabular">${fmtMcapBn(st.m)}</td>
        <td class="num">
          <button type="button" data-toggle-watch="${st.id}" class="btn" style="padding:4px 7px;color:${watched ? 'var(--warning)' : 'var(--muted)'};">${watched ? '★' : '☆'}</button>
          <button type="button" data-open-stock="${st.id}" class="btn btn-subtle" style="padding:4px 8px;">Handeln</button>
        </td>
      </tr>`;
  }).join('') || `<tr><td colspan="10" class="muted" style="text-align:center;padding:18px;">Kein Leitindex-Treffer für „${state.screenerSearch}“ — siehe Live-EU-Suche oben.</td></tr>`;

  document.querySelectorAll('#screenerTableBody [data-open-stock]').forEach(b => b.onclick = () => openStockModal(b.dataset.openStock));
  document.querySelectorAll('#screenerTableBody [data-toggle-watch]').forEach(b => b.onclick = () => toggleWatchlist(b.dataset.toggleWatch));
  renderScreenerRemoteBox();
}

function renderCompareView() {
  const palette = getChartPalette();
  document.querySelectorAll('.ctf-btn').forEach(b => b.classList.toggle('active', b.dataset.ctf === state.compareTf));
  document.getElementById('compareChips').innerHTML = state.compareCodes.map((code, idx) => {
    const m = MARKET_BY_CODE[code];
    const raw = m.history[state.compareTf] || m.history['YTD'];
    const chg = ((raw[raw.length - 1] - raw[0]) / raw[0]) * 100;
    return `
      <span class="btn" style="cursor:default;">
        <span style="width:9px;height:9px;border-radius:50%;background:${palette[idx % palette.length]};display:inline-block;"></span>
        <strong>${m.flag} ${m.indexName}</strong>
        <span class="tabular ${pctClass(chg)}">${fmtPct(chg)}</span>
        <button type="button" data-rm-compare="${code}" style="border:none;background:none;color:var(--muted);cursor:pointer;padding:0 2px;">✕</button>
      </span>`;
  }).join('');

  document.getElementById('comparePicker').innerHTML = MARKETS.map(m => `
    <button type="button" data-pick-compare="${m.code}" class="btn ${state.compareCodes.includes(m.code) ? 'btn-primary' : ''}">
      ${m.flag} ${m.code} (${m.indexName})
    </button>
  `).join('');

  document.querySelectorAll('[data-rm-compare]').forEach(b => b.onclick = () => {
    if (state.compareCodes.length > 1) {
      state.compareCodes = state.compareCodes.filter(c => c !== b.dataset.rmCompare);
      renderCompareView();
    }
  });
  document.querySelectorAll('[data-pick-compare]').forEach(b => b.onclick = () => {
    const code = b.dataset.pickCompare;
    if (state.compareCodes.includes(code)) {
      if (state.compareCodes.length > 1) state.compareCodes = state.compareCodes.filter(c => c !== code);
    } else {
      if (state.compareCodes.length >= 6) state.compareCodes.shift();
      state.compareCodes.push(code);
    }
    renderCompareView();
  });

  state.compareCodes.forEach(code => fetchMarketChartIfLive(code, state.compareTf));
  requestAnimationFrame(drawCompareChart);
}

function renderFxConverter() {
  const amtEl = document.getElementById('fxAmount');
  const fromEl = document.getElementById('fxFrom');
  const toEl = document.getElementById('fxTo');
  const resEl = document.getElementById('fxResult');
  const dateEl = document.getElementById('fxConvDate');
  if (!amtEl || !resEl) return;

  const amt = Math.max(0, Number(amtEl.value) || 0);
  const from = fromEl.value;
  const to = toEl.value;
  const eurVal = amt / (liveFx[from] || 1);
  const converted = eurVal * (liveFx[to] || 1);
  const rate = (liveFx[to] || 1) / (liveFx[from] || 1);

  resEl.textContent = `${fmtNum(amt, 2)} ${from} = ${fmtNum(converted, 2)} ${to}  (1 ${from} = ${fmtNum(rate, 4)} ${to})`;
  if (dateEl) dateEl.textContent = state.liveFxDate ? `EZB ${state.liveFxDate}` : 'EZB-Kurs';
}

function exportPortfolioCsv() {
  const header = ['Ticker', 'Name', 'Land', 'Währung', 'Stück', 'Kurs_Lokal', 'Wert_EUR', 'Dividende_Pct', 'Jahresdividende_EUR'];
  const lines = [header.join(';')];
  state.portfolio.forEach(pos => {
    const st = STOCK_BY_ID[pos.id];
    if (!st) return;
    const m = MARKET_BY_CODE[st.marketCode];
    const valEur = toEur(st.p * pos.qty, st.currency);
    const annualDiv = valEur * (st.d / 100);
    lines.push([st.t, `"${st.n}"`, m.nameDE, st.currency, pos.qty, st.p.toFixed(3), valEur.toFixed(2), st.d.toFixed(1), annualDiv.toFixed(2)].join(';'));
  });
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `euroboerse27-depot-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderPortfolioAndWatchlist() {
  let totalEur = 0, totalCostEur = 0, totalDivEur = 0;
  const byCountry = {};
  const palette = getChartPalette();

  document.getElementById('portfolioBody').innerHTML = state.portfolio.map(pos => {
    const st = STOCK_BY_ID[pos.id];
    if (!st) return '';
    const m = MARKET_BY_CODE[st.marketCode];
    const valEur = toEur(st.p * pos.qty, st.currency);
    const costEur = toEur(pos.avgPriceLocal * pos.qty, st.currency);
    const pnlEur = valEur - costEur;
    const pnlPct = costEur > 0 ? (pnlEur / costEur) * 100 : 0;
    totalEur += valEur;
    totalCostEur += costEur;
    totalDivEur += valEur * (st.d / 100);
    byCountry[m.code] = (byCountry[m.code] || 0) + valEur;
    return `
      <tr>
        <td><button type="button" data-open-stock="${st.id}" class="stock-row-btn"><strong>${m.flag} ${st.t}</strong><div class="muted" style="font-size:12px;">${st.n}</div></button></td>
        <td class="num tabular">${pos.qty}</td>
        <td class="num tabular">${fmtPrice(st.p, st.currency)}</td>
        <td class="num tabular"><strong>€${fmtNum(valEur, 2)}</strong></td>
        <td class="num tabular ${pctClass(pnlEur)}">${pnlEur >= 0 ? '+' : ''}€${fmtNum(pnlEur, 0)} (${fmtPct(pnlPct)})</td>
        <td class="num"><button type="button" data-sell-pos="${st.id}" class="btn" style="padding:3px 7px;">✕</button></td>
      </tr>`;
  }).join('') || `<tr><td colspan="6" class="muted" style="text-align:center;padding:24px;">Noch keine Positionen im Depot.</td></tr>`;

  const pnlTotal = totalEur - totalCostEur;
  const pnlPct = totalCostEur > 0 ? (pnlTotal / totalCostEur) * 100 : 0;
  document.getElementById('portTotalEur').textContent = `€${fmtNum(totalEur, 2)}`;
  const pnlEl = document.getElementById('portPnlEur');
  pnlEl.textContent = `${pnlTotal >= 0 ? '+' : ''}€${fmtNum(pnlTotal, 2)} (${fmtPct(pnlPct)})`;
  pnlEl.className = `tabular ${pctClass(pnlTotal)}`;

  const divEl = document.getElementById('portDivEur');
  if (divEl) {
    const weightedYield = totalEur > 0 ? (totalDivEur / totalEur) * 100 : 0;
    divEl.textContent = `€${fmtNum(totalDivEur, 0)}/J (${fmtNum(weightedYield, 1)}%)`;
  }

  const riskBox = document.getElementById('portfolioRiskBox');
  if (riskBox) {
    if (totalEur > 0) {
      let wPe = 0, wPb = 0, nonEurVal = 0, maxPosPct = 0, maxPosTicker = '';
      state.portfolio.forEach(pos => {
        const st = STOCK_BY_ID[pos.id];
        if (!st) return;
        const valEur = toEur(st.p * pos.qty, st.currency);
        const w = valEur / totalEur;
        wPe += (st.pe || 12) * w;
        wPb += (st.pb || 1.4) * w;
        if (st.currency !== 'EUR') nonEurVal += valEur;
        if (w * 100 > maxPosPct) { maxPosPct = w * 100; maxPosTicker = st.t; }
      });
      const fxPct = (nonEurVal / totalEur) * 100;
      const riskWarn = maxPosPct > 35
        ? `<span class="neg">⚠ Klumpenrisiko: ${maxPosTicker} (${fmtNum(maxPosPct, 0)}%)</span>`
        : `<span class="pos">✓ Gut diversifiziert (Max: ${maxPosTicker} ${fmtNum(maxPosPct, 0)}%)</span>`;
      riskBox.innerHTML = `
        <span>Depot Ø KGV <strong>${fmtNum(wPe, 1)}</strong> · Ø KBV <strong class="${wPb <= 1.5 ? 'pos' : ''}">${fmtNum(wPb, 2)}×</strong></span>
        <span>Nicht-EUR FX: <strong>${fmtNum(fxPct, 0)}%</strong></span>
        ${riskWarn}`;
    } else {
      riskBox.innerHTML = `<span class="muted">Kaufe Aktien ins Demodepot für Risiko- &amp; Bewertungsanalyse.</span>`;
    }
  }

  const entries = Object.entries(byCountry).sort((a, b) => b[1] - a[1]);
  document.getElementById('portCountryCount').textContent = `${entries.length} / 27`;
  document.getElementById('portAllocBar').innerHTML = entries.map(([code, val], idx) =>
    `<div style="width:${totalEur > 0 ? (val / totalEur) * 100 : 0}%;background:${palette[idx % palette.length]};"></div>`
  ).join('');
  document.getElementById('portAllocLegend').innerHTML = entries.map(([code, val], idx) => {
    const m = MARKET_BY_CODE[code];
    return `<span class="tabular"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${palette[idx % palette.length]};margin-right:4px;"></span>${m.flag} ${countryName(m)} (${m.currency}) ${fmtNum(totalEur > 0 ? (val / totalEur) * 100 : 0, 1)}%</span>`;
  }).join('');

  const alertsCountEl = document.getElementById('alertsSubCount');
  const alertsListEl = document.getElementById('alertsListContainer');
  if (alertsCountEl && alertsListEl) {
    alertsCountEl.textContent = `${state.alerts.length} Alarme`;
    alertsListEl.innerHTML = state.alerts.map((a, idx) => {
      const st = STOCK_BY_ID[a.stockId];
      if (!st) return '';
      const m = MARKET_BY_CODE[st.marketCode];
      return `
        <div class="stock-row" style="border:1px solid ${a.triggered ? 'var(--warning)' : 'var(--border-subtle)'};border-radius:var(--radius-sm);">
          <div style="font-size:12.5px;">
            <strong>${m.flag} ${st.t}</strong> ${a.dir === 'above' ? '≥' : '≤'} <span class="tabular">${fmtNum(a.target, 2)} ${st.currency}</span>
            ${a.triggered ? `<span class="tag" style="color:var(--warning);">Ausgelöst!</span>` : ''}
          </div>
          <button type="button" data-del-alert="${idx}" class="btn" style="padding:3px 7px;">✕</button>
        </div>`;
    }).join('') || `<div class="muted" style="font-size:12px;">Noch keine Kursalarme — klicke auf eine Aktie, um einen Zielkurs festzulegen.</div>`;
    alertsListEl.querySelectorAll('[data-del-alert]').forEach(b => {
      b.onclick = () => {
        state.alerts.splice(Number(b.dataset.delAlert), 1);
        persist();
        checkAlerts();
        renderPortfolioAndWatchlist();
      };
    });
  }

  renderFxConverter();

  document.getElementById('watchlistSubCount').textContent = `${state.watchlist.length} Einträge`;
  document.getElementById('watchlistContainer').innerHTML = state.watchlist.map(id => {
    const st = STOCK_BY_ID[id];
    if (!st) return '';
    const m = MARKET_BY_CODE[st.marketCode];
    return `
      <div class="stock-row" style="border:1px solid var(--border-subtle);border-radius:var(--radius-sm);">
        <button type="button" data-open-stock="${st.id}" class="stock-row-btn">
          <strong>${m.flag} ${st.t} · ${st.n}</strong>
          <div class="muted" style="font-size:12px;">${m.exchange} (${m.currency})</div>
        </button>
        <div style="text-align:right;" class="tabular">
          <strong>${fmtPrice(st.p, st.currency)}</strong>
          <div style="font-size:12px;" class="${pctClass(st.c)}">${fmtPct(st.c)}</div>
        </div>
        <button type="button" data-toggle-watch="${st.id}" class="btn btn-subtle" style="padding:4px 7px;color:var(--warning);">★</button>
      </div>`;
  }).join('') || `<div class="muted" style="text-align:center;padding:20px;">Watchlist ist leer.</div>`;

  document.querySelectorAll('#view-portfolio [data-open-stock]').forEach(b => b.onclick = () => openStockModal(b.dataset.openStock));
  document.querySelectorAll('#view-portfolio [data-toggle-watch]').forEach(b => b.onclick = () => toggleWatchlist(b.dataset.toggleWatch));
  document.querySelectorAll('[data-sell-pos]').forEach(b => b.onclick = () => {
    state.portfolio = state.portfolio.filter(p => p.id !== b.dataset.sellPos);
    persist();
    renderPortfolioAndWatchlist();
  });
}

// =========================================================================
// STOCK MODAL + 15m CANDLES, TIMEFRAMES, SMA-180 & BOLLINGER BANDS
// =========================================================================
function renderModalChart() {
  const st = STOCK_BY_ID[state.modalStockId];
  if (!st) return;
  document.querySelectorAll('.mtf-btn').forEach(b => b.classList.toggle('active', b.dataset.mtf === state.modalTf));
  document.querySelectorAll('.mtype-btn').forEach(b => b.classList.toggle('active', b.dataset.mtype === state.modalChartType));
  const smaBtn = document.getElementById('btnModalSma180');
  if (smaBtn) {
    smaBtn.classList.add('sma180-pill');
    smaBtn.classList.toggle('active', state.showSma180);
  }
  const bbBtn = document.getElementById('btnModalBb');
  if (bbBtn) {
    bbBtn.classList.add('bb-pill');
    bbBtn.classList.toggle('active', state.showBb);
  }

  const { candles, closeVals: closes, sma180 } = getChartDataWithSma180(st, state.modalTf, true);
  const sma = calcSma(closes, 5);
  const sma180Series = state.showSma180 ? sma180 : null;
  const bbCalc = calcBollinger(closes, 20, 2);
  const bbData = state.showBb ? bbCalc : null;
  const lastClose = closes[closes.length - 1] || st.p;
  const lastSma180 = sma180[sma180.length - 1] || lastClose;
  const diffPct = lastSma180 > 0 ? ((lastClose - lastSma180) / lastSma180) * 100 : 0;
  const rsi = calcRsi(closes, 14);
  const infoEl = document.getElementById('modalSmaInfo');
  if (infoEl) {
    const smaClr = state.theme === 'dark' ? '#60a5fa' : '#2563eb';
    const bbClr = state.theme === 'dark' ? '#2dd4bf' : '#0d9488';
    infoEl.innerHTML = `
      <span>SMA-180: <strong style="color:${smaClr};">${fmtPrice(lastSma180, st.currency)}</strong> (<span class="${pctClass(diffPct)}">${fmtPct(diffPct)}</span>)</span>
      ${bbCalc ? `<span>BB: <strong style="color:${bbClr};">${bbCalc.posLabel} (${fmtNum(bbCalc.pctB, 0)}%)</strong></span>` : ''}
      <span>RSI-14: <strong>${fmtNum(rsi, 0)}</strong></span>`;
  }

  const canvas = document.getElementById('modalChartCanvas');
  const tip = document.getElementById('modalChartTooltip');

  requestAnimationFrame(() => {
    if (state.modalChartType === 'candle') {
      drawCandleChart(canvas, candles, tip, st.t, state.modalTf, sma, sma180Series, bbData);
    } else {
      const chg = closes.length >= 2 ? closes[closes.length - 1] - closes[0] : st.c;
      drawDetailChart(canvas, closes, chg >= 0, tip, st.t, sma, sma180Series, bbData);
    }
  });
}

function openStockModal(stockId) {
  const st = STOCK_BY_ID[stockId];
  if (!st) return;
  const m = MARKET_BY_CODE[st.marketCode];
  state.modalStockId = stockId;
  document.getElementById('modalStockBadge').textContent = `${m.flag} ${countryName(m)} · ${m.exchange} (${m.indexName}) · ${st.s}${st.sourceSymbol ? ` · Live: ${st.sourceSymbol}` : ''}`;
  document.getElementById('modalStockTitle').textContent = `${st.t} — ${st.n}`;
  document.getElementById('modalPrice').textContent = `${fmtPrice(st.p, st.currency)} (${fmtPct(st.c)})`;
  document.getElementById('modalMetrics').innerHTML = `${fmtNum(st.pe, 1)} / <span class="${st.pb < 1.0 ? 'pos' : ''}">${fmtNum(st.pb, 2)}×</span>`;
  document.getElementById('modalMcap').textContent = `${fmtNum(st.d, 1)}% · ${fmtMcapBn(st.m)}`;

  const gBadge = document.getElementById('modalGrahamBadge');
  if (gBadge) {
    const g = calcGraham(st.pe, st.pb);
    gBadge.innerHTML = `
      <span>Graham-Faktor (KGV×KBV): <strong>${fmtNum(g.product, 1)}</strong></span>
      <strong class="${g.cls}">${g.label} (${fmtPct(g.upsidePct)})</strong>`;
  }

  const qtyInput = document.getElementById('modalQty');
  qtyInput.value = st.p > 1000 ? 1 : 10;
  const updatePreview = () => {
    const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
    document.getElementById('modalOrderEur').textContent = `€${fmtNum(toEur(st.p * qty, st.currency), 2)}`;
  };
  qtyInput.oninput = updatePreview;
  updatePreview();

  const alertInput = document.getElementById('modalAlertTarget');
  if (alertInput) alertInput.value = (st.p * 1.05).toFixed(st.p < 2 ? 3 : 2);

  document.getElementById('btnModalWatch').textContent = state.watchlist.includes(st.id) ? '★ Auf Watchlist' : '☆ Watchlist';
  document.getElementById('tradeModal').classList.remove('hidden');

  renderModalChart();
  fetchStockChartIfLive(stockId, state.modalTf);
}

function closeStockModal() {
  state.modalStockId = null;
  document.getElementById('tradeModal').classList.add('hidden');
}

function toggleWatchlist(stockId) {
  state.watchlist = state.watchlist.includes(stockId)
    ? state.watchlist.filter(id => id !== stockId)
    : [stockId, ...state.watchlist];
  persist();
  renderSummary();
  if (state.activeTab === 'markets') renderMarketDetail();
  if (state.activeTab === 'screener') renderScreener();
  if (state.activeTab === 'portfolio') renderPortfolioAndWatchlist();
  if (state.modalStockId === stockId) {
    document.getElementById('btnModalWatch').textContent = state.watchlist.includes(stockId) ? '★ Auf Watchlist' : '☆ Watchlist';
  }
}

function switchTab(tab, fromSwipe = false) {
  state.activeTab = tab;
  TAB_ORDER.forEach(id => {
    document.getElementById(`view-${id}`).classList.toggle('hidden', id !== tab);
  });
  document.querySelectorAll('.nav-tab').forEach(b => {
    const active = b.dataset.tab === tab;
    b.classList.toggle('active', active);
    if (active) b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  });
  renderSwipeDots();
  if (fromSwipe) showSwipeToast(TAB_TITLES[state.lang][tab] || tab);

  if (tab === 'markets') { renderMarketsList(); renderMarketDetail(); }
  if (tab === 'heatmap') renderHeatmap();
  if (tab === 'screener') {
    renderScreener();
    loadAllScreenerMarketsLive(false);
  }
  if (tab === 'compare') renderCompareView();
  if (tab === 'portfolio') renderPortfolioAndWatchlist();
}

function refreshAll() {
  applyThemeAndControls();
  renderSummary();
  switchTab(state.activeTab);
}

// =========================================================================
// GLOBAL HORIZONTAL SWIPE NAVIGATION (Wischfunktion)
// =========================================================================
(function initSwipeNavigation() {
  let startX = 0, startY = 0, tracking = false;

  document.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || state.modalStockId) { tracking = false; return; }
    const target = e.target;
    // Don't hijack swipes inside charts, scrollable tables, horizontal strips, or form inputs
    if (target.closest('canvas, .table-wrap, .tf-strip, .nav-tabs, input, select, textarea, #detailSwipeHeader')) {
      tracking = false;
      return;
    }
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    tracking = true;
  }, { passive: true });

  document.addEventListener('touchend', (e) => {
    if (!tracking || !e.changedTouches.length) return;
    tracking = false;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) < 58 || Math.abs(dx) < Math.abs(dy) * 1.45) return;

    const curIdx = TAB_ORDER.indexOf(state.activeTab);
    if (dx < 0 && curIdx < TAB_ORDER.length - 1) {
      switchTab(TAB_ORDER[curIdx + 1], true);
    } else if (dx > 0 && curIdx > 0) {
      switchTab(TAB_ORDER[curIdx - 1], true);
    }
  }, { passive: true });
})();

// =========================================================================
// EVENT BINDINGS
// =========================================================================
document.querySelectorAll('.nav-tab').forEach(b => b.onclick = () => switchTab(b.dataset.tab));
document.getElementById('btnLiveRefresh').onclick = () => fetchLiveData(true);
document.getElementById('btnCurrEUR').onclick = () => { state.currencyMode = 'EUR'; persist(); refreshAll(); };
document.getElementById('btnCurrLocal').onclick = () => { state.currencyMode = 'LOCAL'; persist(); refreshAll(); };
document.getElementById('btnLangDE').onclick = () => { state.lang = 'de'; persist(); refreshAll(); };
document.getElementById('btnLangEN').onclick = () => { state.lang = 'en'; persist(); refreshAll(); };
document.getElementById('btnThemeToggle').onclick = () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  persist();
  refreshAll();
};

document.getElementById('marketSearch').oninput = (e) => { state.marketSearch = e.target.value; renderMarketsList(); };
document.getElementById('marketSort').onchange = (e) => { state.marketSort = e.target.value; renderMarketsList(); };
document.getElementById('btnViewCards').onclick = () => { state.marketViewMode = 'cards'; renderMarketsList(); };
document.getElementById('btnViewTable').onclick = () => { state.marketViewMode = 'table'; renderMarketsList(); };
document.querySelectorAll('.region-pill').forEach(b => b.onclick = () => { state.regionFilter = b.dataset.region; renderMarketsList(); });
document.querySelectorAll('.tier-pill').forEach(b => b.onclick = () => { state.tierFilter = b.dataset.tier; renderMarketsList(); });
document.querySelectorAll('.curr-pill').forEach(b => b.onclick = () => { state.currFilter = b.dataset.currfilter; renderMarketsList(); });
document.getElementById('btnOnlyOpen').onclick = () => { state.onlyOpenFilter = !state.onlyOpenFilter; renderMarketsList(); };
document.querySelectorAll('.hm-mode-btn').forEach(b => b.onclick = () => { state.heatmapMode = b.dataset.hmmode; renderHeatmap(); });
document.querySelectorAll('.hm-metric-btn').forEach(b => b.onclick = () => { state.heatmapMetric = b.dataset.hm; renderHeatmap(); });

document.getElementById('stockSearch').oninput = (e) => {
  state.screenerSearch = e.target.value;
  renderScreener();
  triggerRemoteEuSearch(state.screenerSearch);
};
document.getElementById('btnScreenerLoadAllLive').onclick = () => loadAllScreenerMarketsLive(true);
document.getElementById('screenerCountry').onchange = (e) => {
  state.screenerCountry = e.target.value;
  renderScreener();
  if (state.screenerCountry !== 'all') fetchMarketConstituentsIfLive(state.screenerCountry);
};
document.getElementById('screenerSector').onchange = (e) => { state.screenerSector = e.target.value; renderScreener(); };
document.getElementById('screenerSort').onchange = (e) => { state.screenerSort = e.target.value; renderScreener(); };
document.querySelectorAll('.stier-btn').forEach(b => b.onclick = () => { state.screenerTier = b.dataset.stier; renderScreener(); });

document.querySelectorAll('.ctf-btn').forEach(b => b.onclick = () => { state.compareTf = b.dataset.ctf; renderCompareView(); });
document.querySelectorAll('.preset-btn').forEach(b => b.onclick = () => {
  const presets = {
    cee_vs_dax: ['DE', 'HU', 'RO', 'PL', 'SI'],
    baltic: ['EE', 'LT', 'LV', 'SE', 'FI'],
    small_eu: ['BG', 'HR', 'SK', 'CY', 'MT'],
    core_eu: ['DE', 'FR', 'NL', 'IT', 'ES']
  };
  state.compareCodes = presets[b.dataset.preset] || ['DE', 'HU', 'RO'];
  renderCompareView();
});

document.querySelectorAll('.mtf-btn').forEach(b => b.onclick = () => {
  state.modalTf = b.dataset.mtf;
  if (state.modalTf === '15m') state.modalChartType = 'candle';
  renderModalChart();
  if (state.modalStockId) fetchStockChartIfLive(state.modalStockId, state.modalTf);
});
document.querySelectorAll('.mtype-btn').forEach(b => b.onclick = () => {
  state.modalChartType = b.dataset.mtype;
  renderModalChart();
});
document.getElementById('btnModalSma180').onclick = () => {
  state.showSma180 = !state.showSma180;
  renderModalChart();
};
document.getElementById('btnModalBb').onclick = () => {
  state.showBb = !state.showBb;
  renderModalChart();
};

document.getElementById('btnDismissAlerts').onclick = () => {
  state.alerts.forEach(a => { if (a.triggered) a.dismissed = true; });
  persist();
  checkAlerts();
};

document.getElementById('fxAmount').oninput = renderFxConverter;
document.getElementById('fxFrom').onchange = renderFxConverter;
document.getElementById('fxTo').onchange = renderFxConverter;
document.getElementById('btnExportCsv').onclick = exportPortfolioCsv;

document.getElementById('btnCloseModal').onclick = closeStockModal;
document.getElementById('tradeModal').onclick = (e) => { if (e.target.id === 'tradeModal') closeStockModal(); };
document.getElementById('btnModalWatch').onclick = () => { if (state.modalStockId) toggleWatchlist(state.modalStockId); };
document.getElementById('btnAddAlert').onclick = () => {
  const st = STOCK_BY_ID[state.modalStockId];
  if (!st) return;
  const target = Number(document.getElementById('modalAlertTarget').value);
  const dir = document.getElementById('modalAlertDir').value;
  if (!Number.isFinite(target) || target <= 0) return;
  state.alerts.unshift({ stockId: st.id, dir, target, triggered: false, dismissed: false });
  persist();
  checkAlerts();
  closeStockModal();
  switchTab('portfolio');
};
document.getElementById('btnModalBuy').onclick = () => {
  const st = STOCK_BY_ID[state.modalStockId];
  if (!st) return;
  const qty = Math.max(1, parseInt(document.getElementById('modalQty').value, 10) || 1);
  const existing = state.portfolio.find(p => p.id === st.id);
  if (existing) {
    existing.avgPriceLocal = ((existing.avgPriceLocal * existing.qty) + (st.p * qty)) / (existing.qty + qty);
    existing.qty += qty;
  } else {
    state.portfolio.push({ id: st.id, qty, avgPriceLocal: st.p });
  }
  persist();
  closeStockModal();
  switchTab('portfolio');
};
document.getElementById('btnResetPortfolio').onclick = () => {
  state.portfolio = [
    { id: 'DE:SAP', qty: 12, avgPriceLocal: 185.00 },
    { id: 'HU:OTP', qty: 80, avgPriceLocal: 38500.00 },
    { id: 'RO:H2O', qty: 120, avgPriceLocal: 184.00 },
    { id: 'SI:KRKG', qty: 20, avgPriceLocal: 238.00 },
    { id: 'BG:SLYG', qty: 40, avgPriceLocal: 61.50 }
  ];
  persist();
  renderPortfolioAndWatchlist();
};

window.addEventListener('resize', () => {
  if (state.activeTab === 'markets') renderMarketDetail();
  if (state.activeTab === 'compare') drawCompareChart();
  if (state.modalStockId) renderModalChart();
});

window.__euroboerseHandleBack = () => {
  if (state.modalStockId) {
    closeStockModal();
    return true;
  }
  if (state.activeTab !== 'markets') {
    switchTab('markets');
    return true;
  }
  return false;
};

initScreenerDropdowns();
checkAlerts();
refreshAll();
fetchLiveData(false);
setInterval(() => fetchLiveData(false), 60_000);
