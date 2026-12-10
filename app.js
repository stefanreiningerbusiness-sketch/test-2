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
  detailChartType: 'candle', // 'line' | 'candle' | 'ha'
  detailStockFilter: '',
  detailSectorFilter: 'all',
  showSma: true,
  showEma50: true,
  showSma180: true,
  showBb: true,
  showPivots: true,
  showFib: false,
  showVwap: false,
  showMacd: true,
  showRsi: false,
  drawMode: false,
  stressScenario: 'crash15',
  rebalanceMode: 'equal',
  divTaxMode: saved?.divTaxMode || 'gross', // 'gross' | 'net'
  allocMode: saved?.allocMode || 'country', // 'country' | 'sector'
  portTf: '1M', // '1M' | '3M' | '1Y'
  portBench: 'DE', // 'DE' | 'EU27' | 'HU' | 'NONE'
  watchlistSort: saved?.watchlistSort || 'default',
  showScatter: false,
  scatterMode: 'graham', // 'graham' | 'quality'
  modalTf: '1M',
  modalChartType: 'candle',
  heatmapMode: 'countries',
  heatmapMetric: 'day',
  screenerSearch: '',
  screenerCountry: 'all',
  screenerSector: 'all',
  screenerSort: 'mcap_desc',
  screenerTier: 'all',
  screenerSignal: 'all',
  detailZoom: { count: 0, offset: 0 },
  modalZoom: { count: 0, offset: 0 },
  compareMode: 'indices', // 'indices' | 'stocks'
  compareCodes: ['DE', 'HU', 'RO', 'PL', 'SI'],
  compareStockIds: ['AT:EBS', 'HU:OTP', 'PL:PKO', 'RO:TLV'],
  compareTf: 'YTD',
  watchlist: saved?.watchlist || ['DE:SAP', 'HU:OTP', 'RO:H2O', 'SI:KRKG', 'BG:SLYG', 'HR:HT'],
  alerts: saved?.alerts || [],
  orders: Array.isArray(saved?.orders) ? saved.orders : [],
  monthlyDivGoalEur: Number.isFinite(saved?.monthlyDivGoalEur) && saved.monthlyDivGoalEur > 0 ? saved.monthlyDivGoalEur : 100,
  notes: saved?.notes || {},
  priceLevels: saved?.priceLevels || {},
  tradeLog: saved?.tradeLog || [],
  customStocks: Array.isArray(saved?.customStocks) ? saved.customStocks : [],
  autoDiscoverStocks: saved?.autoDiscoverStocks !== undefined ? Boolean(saved.autoDiscoverStocks) : true,
  discoverCursor: Number.isFinite(saved?.discoverCursor) ? saved.discoverCursor : 0,
  portfolio: saved?.portfolio || [
    { id: 'DE:SAP', qty: 12, avgPriceLocal: 185.00 },
    { id: 'HU:OTP', qty: 80, avgPriceLocal: 38500.00 },
    { id: 'RO:H2O', qty: 120, avgPriceLocal: 184.00 },
    { id: 'SI:KRKG', qty: 20, avgPriceLocal: 238.00 },
    { id: 'BG:SLYG', qty: 40, avgPriceLocal: 61.50 }
  ],
  modalStockId: null
};

// Statutory EU-27 dividend withholding tax rates (%) for gross/net calculation
const EU_WHT_RATE = {
  DE: 26.375, AT: 27.5, FR: 25.0, NL: 15.0, IT: 26.0, ES: 19.0,
  SE: 30.0, DK: 27.0, BE: 30.0, FI: 30.0, IE: 25.0, PL: 19.0,
  PT: 25.0, GR: 5.0, CZ: 15.0, HU: 15.0, RO: 10.0, LU: 15.0,
  HR: 12.0, SI: 25.0, BG: 5.0, EE: 0.0, LT: 15.0, LV: 0.0,
  CY: 0.0, MT: 0.0, SK: 10.0
};

function getWhtRate(countryCode) {
  return EU_WHT_RATE[countryCode] ?? 15.0;
}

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
      divTaxMode: state.divTaxMode,
      allocMode: state.allocMode,
      watchlistSort: state.watchlistSort,
      autoDiscoverStocks: state.autoDiscoverStocks,
      discoverCursor: state.discoverCursor,
      customStocks: (state.customStocks || []).slice(-250),
      watchlist: state.watchlist,
      alerts: state.alerts,
      orders: state.orders,
      monthlyDivGoalEur: state.monthlyDivGoalEur,
      notes: state.notes,
      priceLevels: state.priceLevels,
      tradeLog: state.tradeLog,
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

function fmtVolume(v) {
  if (!v || v <= 0) return '—';
  if (v >= 1e9) return `${fmtNum(v / 1e9, 2)}B`;
  if (v >= 1e6) return `${fmtNum(v / 1e6, 2)}M`;
  if (v >= 1e3) return `${fmtNum(v / 1e3, 1)}K`;
  return String(Math.round(v));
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
    const relMove = Math.abs(c - o) / Math.max(0.01, c);
    const v = Math.round(120_000 + relMove * 9_500_000 + ((i * 7919) % 85_000));
    return { t, o, h: bodyMax + wickPad, l: Math.max(0.01, bodyMin - wickPad), c, v };
  });
}

// Live CET/CEST Exchange Open/Closed + Countdown Calculator
function getExchangeStatus(hoursStr) {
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
    const h = Number(parts.find(p => p.type === 'hour')?.value || 0);
    const min = Number(parts.find(p => p.type === 'minute')?.value || 0);
    const curMins = h * 60 + min;

    const match = hoursStr.match(/(\d{2}):(\d{2})[–-](\d{2}):(\d{2})/);
    if (!match) return { open: false, minsLeft: 0, minsUntilOpen: 0 };
    const startMins = Number(match[1]) * 60 + Number(match[2]);
    const endMins = Number(match[3]) * 60 + Number(match[4]);

    const fmtDur = (m) => {
      const hh = Math.floor(m / 60);
      const mm = m % 60;
      return hh > 0 ? `${hh}h ${mm}m` : `${mm}m`;
    };

    if (weekday !== 'Sat' && weekday !== 'Sun' && curMins >= startMins && curMins <= endMins) {
      const minsLeft = endMins - curMins;
      return { open: true, minsLeft, label: fmtDur(minsLeft) };
    }

    let daysAhead = 0;
    if (weekday === 'Sat') daysAhead = 2;
    else if (weekday === 'Sun') daysAhead = 1;
    else if (curMins > endMins) daysAhead = weekday === 'Fri' ? 3 : 1;

    const minsUntilOpen = daysAhead * 1440 + (startMins - curMins);
    return { open: false, minsUntilOpen, label: fmtDur(Math.max(1, minsUntilOpen)) };
  } catch {
    return { open: false, minsUntilOpen: 0, label: '' };
  }
}

function isExchangeOpen(hoursStr) {
  return getExchangeStatus(hoursStr).open;
}

function openBadgeHtml(hoursStr, detailed = false) {
  const st = getExchangeStatus(hoursStr);
  if (st.open) {
    const suffix = detailed && st.label ? ` · ${st.label}` : '';
    const tip = `${hoursStr} (${state.lang === 'de' ? 'schließt in' : 'closes in'} ${st.label})`;
    return `<span class="tag" style="color:var(--success);" title="${tip}">${state.lang === 'de' ? '● Offen' : '● Open'}${suffix}</span>`;
  }
  const suffix = detailed && st.label ? ` · in ${st.label}` : '';
  const tip = `${hoursStr}${st.label ? ` (${state.lang === 'de' ? 'öffnet in' : 'opens in'} ${st.label})` : ''}`;
  return `<span class="tag" title="${tip}">${state.lang === 'de' ? '○ Zu' : '○ Closed'}${suffix}</span>`;
}

// Technical Indicators (SMA, EMA, RSI-14, Bollinger Bands, MACD, TradingView Gauge)
function calcSma(series, period = 5) {
  return series.map((_, i) => {
    const start = Math.max(0, i - period + 1);
    const slice = series.slice(start, i + 1);
    return slice.reduce((a, b) => a + b, 0) / slice.length;
  });
}

function calcEma(series, period = 50) {
  if (!Array.isArray(series) || !series.length) return [];
  const k = 2 / (period + 1);
  const out = [series[0]];
  for (let i = 1; i < series.length; i++) {
    out.push(series[i] * k + out[i - 1] * (1 - k));
  }
  return out;
}

function calcMacd(series, fast = 12, slow = 26, sig = 9) {
  if (!Array.isArray(series) || !series.length) return null;
  const emaFast = calcEma(series, fast);
  const emaSlow = calcEma(series, slow);
  const macd = emaFast.map((v, i) => v - emaSlow[i]);
  const signal = calcEma(macd, sig);
  const hist = macd.map((v, i) => v - signal[i]);
  return { macd, signal, hist };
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

function calcTechnicalRating(closes, sma180, ema50) {
  const last = closes[closes.length - 1] || 1;
  const rsi = calcRsi(closes, 14);
  const sma5 = calcSma(closes, 5);
  const macdObj = calcMacd(closes);
  const lastSma5 = sma5[sma5.length - 1] || last;
  const lastSma180 = (sma180 && sma180[sma180.length - 1]) || last;
  const lastEma50 = (ema50 && ema50[ema50.length - 1]) || last;
  const lastHist = macdObj ? macdObj.hist[macdObj.hist.length - 1] : 0;

  // 5 independent TradingView-style signals: +1 Buy, 0 Neutral, -1 Sell
  const signals = [
    rsi <= 35 ? 1 : rsi >= 68 ? -1 : 0,
    last > lastSma5 * 1.002 ? 1 : last < lastSma5 * 0.998 ? -1 : 0,
    last > lastSma180 * 1.005 ? 1 : last < lastSma180 * 0.995 ? -1 : 0,
    lastEma50 > lastSma180 * 1.003 ? 1 : lastEma50 < lastSma180 * 0.997 ? -1 : 0,
    lastHist > 0 ? 1 : lastHist < 0 ? -1 : 0
  ];
  const buy = signals.filter(s => s > 0).length;
  const sell = signals.filter(s => s < 0).length;
  const neutral = signals.length - buy - sell;
  const score = (buy - sell) / signals.length; // -1 .. +1
  const crossLabel = lastEma50 >= lastSma180 ? 'Golden Cross (EMA50 ≥ SMA180)' : 'Death Cross (EMA50 < SMA180)';

  let label = 'Neutral', cls = 'muted';
  if (score >= 0.55) { label = 'Stark Kaufen'; cls = 'pos'; }
  else if (score >= 0.18) { label = 'Kaufen'; cls = 'pos'; }
  else if (score <= -0.55) { label = 'Stark Verkaufen'; cls = 'neg'; }
  else if (score <= -0.18) { label = 'Verkaufen'; cls = 'neg'; }

  return { score, buy, neutral, sell, label, cls, crossLabel, macdObj };
}

function renderTechGaugeHtml(rating) {
  // Semicircle gauge: score -1 (left, -80deg) to +1 (right, +80deg)
  const angleDeg = Math.max(-78, Math.min(78, rating.score * 78));
  const rad = (angleDeg - 90) * (Math.PI / 180);
  const nx = 40 + Math.cos(rad) * 26;
  const ny = 38 + Math.sin(rad) * 26;
  const needleClr = rating.cls === 'pos' ? 'var(--success)' : rating.cls === 'neg' ? 'var(--error)' : 'var(--warning)';
  return `
    <div class="tv-gauge-row">
      <svg class="tv-gauge-svg" viewBox="0 0 80 44" aria-hidden="true">
        <path d="M 8 38 A 32 32 0 0 1 25 10" fill="none" stroke="var(--error)" stroke-width="5.5" stroke-linecap="round" opacity="0.82"/>
        <path d="M 27 9 A 32 32 0 0 1 53 9" fill="none" stroke="var(--warning)" stroke-width="5.5" opacity="0.78"/>
        <path d="M 55 10 A 32 32 0 0 1 72 38" fill="none" stroke="var(--success)" stroke-width="5.5" stroke-linecap="round" opacity="0.82"/>
        <line x1="40" y1="38" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="${needleClr}" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="40" cy="38" r="3.4" fill="${needleClr}"/>
      </svg>
      <div style="flex:1;min-width:0;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px;">
          <span class="muted" style="font-size:11px;">TradingView-Technik</span>
          <strong class="${rating.cls}" style="font-size:12.5px;">${rating.label}</strong>
        </div>
        <div class="tabular muted" style="font-size:11px;margin-top:2px;">
          <span class="pos">${rating.buy} Kauf</span> · ${rating.neutral} Neutral · <span class="neg">${rating.sell} Verkauf</span>
        </div>
        <div class="muted" style="font-size:10.5px;margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${rating.crossLabel}</div>
      </div>
    </div>`;
}

function render52wRangeHtml(series260, currentVal, fmtFn) {
  const arr = Array.isArray(series260) && series260.length >= 4 ? [...series260, currentVal] : [currentVal * 0.85, currentVal * 1.15, currentVal];
  const low52 = Math.min(...arr);
  const high52 = Math.max(...arr);
  const pos = high52 > low52 ? Math.max(0, Math.min(100, ((currentVal - low52) / (high52 - low52)) * 100)) : 50;
  return `
    <div style="display:flex;justify-content:space-between;font-size:11px;" class="tabular muted">
      <span>52W-Tief: <strong style="color:var(--fg);">${fmtFn(low52)}</strong></span>
      <span>52W-Spanne (${fmtNum(pos, 0)}%)</span>
      <span>52W-Hoch: <strong style="color:var(--fg);">${fmtFn(high52)}</strong></span>
    </div>
    <div class="range-track"><div class="range-dot" style="left:${pos.toFixed(1)}%;"></div></div>`;
}

// Classical Floor Pivot Points (P, R1, S1) from recent OHLCV range
function calcPivotLevels(candles) {
  if (!Array.isArray(candles) || candles.length < 4) return null;
  const lookback = candles.slice(-Math.min(candles.length, 20));
  const H = Math.max(...lookback.map(c => c.h));
  const L = Math.min(...lookback.map(c => c.l));
  const C = lookback[lookback.length - 1].c;
  const P = (H + L + C) / 3;
  const R1 = 2 * P - L;
  const S1 = 2 * P - H;
  return { p: P, r1: R1, s1: S1 };
}

// ATR-14 (%), Max-Drawdown (%) and Annualized Volatility (%) from OHLCV candles
function calcRiskMetrics(candles) {
  if (!Array.isArray(candles) || candles.length < 4) {
    return { atrAbs: 0, atrPct: 0, maxDdPct: 0, annVolPct: 0 };
  }
  const trs = [];
  const rets = [];
  let peak = candles[0].h;
  let maxDd = 0;
  for (let i = 0; i < candles.length; i++) {
    const cd = candles[i];
    if (cd.h > peak) peak = cd.h;
    if (peak > 0) {
      const dd = ((cd.l - peak) / peak) * 100;
      if (dd < maxDd) maxDd = dd;
    }
    if (i > 0) {
      const prevC = candles[i - 1].c;
      const tr = Math.max(cd.h - cd.l, Math.abs(cd.h - prevC), Math.abs(cd.l - prevC));
      trs.push(tr);
      if (prevC > 0) rets.push((cd.c - prevC) / prevC);
    }
  }
  const atrSlice = trs.slice(-14);
  const atrAbs = atrSlice.length ? atrSlice.reduce((a, b) => a + b, 0) / atrSlice.length : 0;
  const lastC = candles[candles.length - 1].c || 1;
  const atrPct = (atrAbs / lastC) * 100;
  const meanR = rets.length ? rets.reduce((a, b) => a + b, 0) / rets.length : 0;
  const varR = rets.length > 1 ? rets.reduce((a, b) => a + (b - meanR) ** 2, 0) / (rets.length - 1) : 0;
  const annVolPct = Math.sqrt(varR) * Math.sqrt(252) * 100;
  return { atrAbs, atrPct, maxDdPct: maxDd, annVolPct };
}

function renderRiskStripHtml(risk, pivots, fmtFn) {
  const atrTxt = `ATR-14: <strong>${fmtNum(risk.atrPct, 2)}%</strong>`;
  const ddTxt = `Max-DD: <strong class="${risk.maxDdPct < -8 ? 'neg' : ''}">${fmtNum(risk.maxDdPct, 1)}%</strong>`;
  const volTxt = `Vola (ann.): <strong>${fmtNum(risk.annVolPct, 1)}%</strong>`;
  const pivTxt = pivots
    ? `<span>S1 <strong class="pos">${fmtFn(pivots.s1)}</strong> · P <strong>${fmtFn(pivots.p)}</strong> · R1 <strong class="neg">${fmtFn(pivots.r1)}</strong></span>`
    : '';
  return `<span>${atrTxt} · ${ddTxt} · ${volTxt}</span>${pivTxt}`;
}

function calcPearsonCorr(arrA, arrB) {
  if (!Array.isArray(arrA) || !Array.isArray(arrB)) return null;
  const n = Math.min(arrA.length, arrB.length);
  if (n < 4) return null;
  const rA = [], rB = [];
  for (let i = 1; i < n; i++) {
    const ia = Math.round((i / (n - 1)) * (arrA.length - 1));
    const iaPrev = Math.round(((i - 1) / (n - 1)) * (arrA.length - 1));
    const ib = Math.round((i / (n - 1)) * (arrB.length - 1));
    const ibPrev = Math.round(((i - 1) / (n - 1)) * (arrB.length - 1));
    if (arrA[iaPrev] > 0 && arrB[ibPrev] > 0) {
      rA.push((arrA[ia] - arrA[iaPrev]) / arrA[iaPrev]);
      rB.push((arrB[ib] - arrB[ibPrev]) / arrB[ibPrev]);
    }
  }
  if (rA.length < 3) return null;
  const mA = rA.reduce((s, v) => s + v, 0) / rA.length;
  const mB = rB.reduce((s, v) => s + v, 0) / rB.length;
  let num = 0, dA = 0, dB = 0;
  for (let i = 0; i < rA.length; i++) {
    const xa = rA[i] - mA, xb = rB[i] - mB;
    num += xa * xb;
    dA += xa * xa;
    dB += xb * xb;
  }
  const denom = Math.sqrt(dA * dB);
  return denom > 0 ? Math.max(-1, Math.min(1, num / denom)) : 0;
}

// Fibonacci Retracement Levels (23.6%, 38.2%, 50%, 61.8%, 78.6%)
function calcFibLevels(candles) {
  if (!Array.isArray(candles) || candles.length < 4) return null;
  const high = Math.max(...candles.map(c => c.h));
  const low = Math.min(...candles.map(c => c.l));
  const span = high - low;
  if (span <= 0) return null;
  const ratios = [
    { r: 0.236, label: '23,6%' },
    { r: 0.382, label: '38,2%' },
    { r: 0.500, label: '50,0%' },
    { r: 0.618, label: '61,8% ★' },
    { r: 0.786, label: '78,6%' }
  ];
  return {
    high,
    low,
    levels: ratios.map(item => ({
      ratio: item.r,
      label: item.label,
      price: high - span * item.r
    }))
  };
}

// Automated Japanese Candlestick Pattern Scanner
function detectCandlePattern(candles) {
  if (!Array.isArray(candles) || candles.length < 3) return null;
  const c0 = candles[candles.length - 1];
  const c1 = candles[candles.length - 2];
  const c2 = candles[candles.length - 3];

  const body = (c) => Math.abs(c.c - c.o);
  const range = (c) => Math.max(0.00001, c.h - c.l);
  const isUp = (c) => c.c > c.o;
  const isDn = (c) => c.c < c.o;

  // 3 White Soldiers / 3 Black Crows
  if (isUp(c2) && isUp(c1) && isUp(c0) && c1.c > c2.c && c0.c > c1.c && body(c0) > range(c0) * 0.45 && body(c1) > range(c1) * 0.45) {
    return { name: '3 White Soldiers', bias: 'pos', icon: '▲', desc: 'Starker bullischer Aufwärtsschub' };
  }
  if (isDn(c2) && isDn(c1) && isDn(c0) && c1.c < c2.c && c0.c < c1.c && body(c0) > range(c0) * 0.45 && body(c1) > range(c1) * 0.45) {
    return { name: '3 Black Crows', bias: 'neg', icon: '▼', desc: 'Anhaltender bärischer Verkaufsdruck' };
  }

  // Bullish / Bearish Engulfing
  if (isDn(c1) && isUp(c0) && c0.o <= c1.c && c0.c >= c1.o && body(c0) > body(c1) * 1.05) {
    return { name: 'Bullish Engulfing', bias: 'pos', icon: '▲', desc: 'Bullische Trendwende-Kerze' };
  }
  if (isUp(c1) && isDn(c0) && c0.o >= c1.c && c0.c <= c1.o && body(c0) > body(c1) * 1.05) {
    return { name: 'Bearish Engulfing', bias: 'neg', icon: '▼', desc: 'Bärisches Umkehrsignal' };
  }

  // Morning Star / Evening Star
  if (isDn(c2) && body(c1) < range(c1) * 0.35 && isUp(c0) && c0.c > (c2.o + c2.c) / 2) {
    return { name: 'Morning Star', bias: 'pos', icon: '▲', desc: '3-Kerzen Bodenbildung (bullisch)' };
  }
  if (isUp(c2) && body(c1) < range(c1) * 0.35 && isDn(c0) && c0.c < (c2.o + c2.c) / 2) {
    return { name: 'Evening Star', bias: 'neg', icon: '▼', desc: '3-Kerzen Topbildung (bärisch)' };
  }

  // Hammer / Shooting Star / Doji on latest candle
  const b0 = body(c0);
  const r0 = range(c0);
  const upperWick = c0.h - Math.max(c0.o, c0.c);
  const lowerWick = Math.min(c0.o, c0.c) - c0.l;
  if (b0 <= r0 * 0.12) {
    return { name: 'Doji', bias: 'muted', icon: '◆', desc: 'Unentschlossenheit / möglicher Wendepunkt' };
  }
  if (lowerWick >= b0 * 2.0 && upperWick <= b0 * 0.6) {
    return { name: 'Hammer', bias: 'pos', icon: '▲', desc: 'Käufer verteidigen Tiefs (bullisch)' };
  }
  if (upperWick >= b0 * 2.0 && lowerWick <= b0 * 0.6) {
    return { name: 'Shooting Star', bias: 'neg', icon: '▼', desc: 'Abweisung am Hoch (bärisch)' };
  }
  return null;
}

function renderPatternBadgeHtml(pattern) {
  if (!pattern) return '';
  return `<span class="pattern-badge ${pattern.bias}" title="${pattern.desc}">${pattern.icon} Muster: ${pattern.name}</span>`;
}

// TradingView / stock3 Chart PNG Screenshot Export
function exportChartPng(mainCanvas, macdCanvas, title, subtitle) {
  if (!mainCanvas || !mainCanvas.width || !mainCanvas.height) return;
  const includeMacd = !!(state.showMacd && macdCanvas && macdCanvas.width && macdCanvas.height);
  const headerH = 44;
  const footerH = 22;
  const pad = 14;
  const dpr = window.devicePixelRatio || 1;
  const contentW = mainCanvas.width;
  const mainH = mainCanvas.height;
  const macdH = includeMacd ? macdCanvas.height : 0;

  const out = document.createElement('canvas');
  out.width = contentW + pad * 2 * dpr;
  out.height = Math.round((headerH + footerH + pad * 2) * dpr + mainH + (includeMacd ? macdH + 8 * dpr : 0));
  const ctx = out.getContext('2d');

  ctx.fillStyle = cssVar('--surface') || (state.theme === 'dark' ? '#0f172a' : '#ffffff');
  ctx.fillRect(0, 0, out.width, out.height);

  ctx.fillStyle = cssVar('--fg') || (state.theme === 'dark' ? '#f8fafc' : '#0f172a');
  ctx.font = `bold ${Math.round(14 * dpr)}px sans-serif`;
  ctx.fillText(title, pad * dpr, (pad + 15) * dpr);

  ctx.fillStyle = cssVar('--muted') || '#64748b';
  ctx.font = `${Math.round(11 * dpr)}px sans-serif`;
  ctx.fillText(subtitle, pad * dpr, (pad + 33) * dpr);

  const chartY = Math.round((pad + headerH) * dpr);
  ctx.drawImage(mainCanvas, pad * dpr, chartY);

  if (includeMacd) {
    ctx.drawImage(macdCanvas, pad * dpr, chartY + mainH + 8 * dpr);
  }

  ctx.fillStyle = cssVar('--muted') || '#64748b';
  ctx.font = `${Math.round(10 * dpr)}px sans-serif`;
  ctx.fillText(`EuroBörse 27 v2.2 · ${new Date().toLocaleString('de-DE')}`, pad * dpr, out.height - 8 * dpr);

  const a = document.createElement('a');
  const slug = title.replace(/[^a-zA-Z0-9_-]+/g, '-').toLowerCase().slice(0, 36);
  a.href = out.toDataURL('image/png');
  a.download = `euroboerse27-${slug}-${new Date().toISOString().slice(0, 10)}.png`;
  a.click();
  showSwipeToast('Chart als PNG gespeichert ✓');
}

// Volume-Weighted Average Price (VWAP)
function calcVwap(candles) {
  if (!Array.isArray(candles) || !candles.length) return [];
  let cumPV = 0;
  let cumV = 0;
  return candles.map(cd => {
    const tp = (cd.h + cd.l + cd.c) / 3;
    const vol = cd.v && cd.v > 0 ? cd.v : 1;
    cumPV += tp * vol;
    cumV += vol;
    return cumPV / cumV;
  });
}

// 4-Pillar EU Fundamental & Quality Score (0–100)
function calcQualityScore(st) {
  if (!st) return { score: 50, cls: 'muted', label: 'Solid' };
  // 1) KGV valuation (0–25)
  const peScore = st.pe <= 0 ? 10 : st.pe <= 9 ? 25 : st.pe <= 14 ? 21 : st.pe <= 20 ? 15 : st.pe <= 30 ? 9 : 4;
  // 2) KBV / P-B value (0–25)
  const pbScore = st.pb <= 0 ? 10 : st.pb <= 0.9 ? 25 : st.pb <= 1.4 ? 21 : st.pb <= 2.2 ? 15 : st.pb <= 3.5 ? 9 : 4;
  // 3) Dividend yield (0–25)
  const divScore = st.d >= 6.5 ? 25 : st.d >= 4.5 ? 21 : st.d >= 3.0 ? 16 : st.d >= 1.5 ? 11 : st.d > 0 ? 6 : 2;
  // 4) Graham safety & positive momentum (0–25)
  const graham = (st.pe > 0 && st.pb > 0) ? st.pe * st.pb : 50;
  const gScore = graham <= 15 ? 18 : graham <= 22.5 ? 14 : graham <= 35 ? 9 : 4;
  const momScore = st.c >= 1.0 ? 7 : st.c >= 0 ? 5 : st.c >= -1.5 ? 3 : 1;
  const score = Math.max(5, Math.min(99, Math.round(peScore + pbScore + divScore + gScore + momScore)));
  const cls = score >= 75 ? 'pos' : score >= 52 ? '' : 'neg';
  const label = score >= 80 ? 'Top-Qualität' : score >= 68 ? 'Attraktiv' : score >= 50 ? 'Solide' : 'Teuer / Zyklisch';
  return { score, cls, label };
}

function addUserPriceLevel(key, price) {
  if (!key || !Number.isFinite(price) || price <= 0) return;
  if (!state.priceLevels) state.priceLevels = {};
  const arr = Array.isArray(state.priceLevels[key]) ? state.priceLevels[key] : [];
  arr.push(Number(price.toFixed(price < 2 ? 3 : 2)));
  if (arr.length > 6) arr.shift();
  state.priceLevels[key] = arr;
  persist();
  showSwipeToast(`Linie bei ${fmtNum(price, price < 2 ? 3 : 2)} gesetzt ✓`);
}

function clearUserPriceLevels(key) {
  if (state.priceLevels && state.priceLevels[key]) {
    delete state.priceLevels[key];
    persist();
    showSwipeToast('Eigene Linien gelöscht');
  }
}

function logTrade(type, st, qty, priceLocal, realizedPnlEur = null) {
  if (!st) return;
  if (!Array.isArray(state.tradeLog)) state.tradeLog = [];
  const m = MARKET_BY_CODE[st.marketCode];
  state.tradeLog.unshift({
    ts: new Date().toISOString(),
    type,
    id: st.id,
    flag: m ? m.flag : '🇪🇺',
    ticker: st.t,
    qty,
    priceLocal,
    currency: st.currency,
    eurValue: toEur(priceLocal * qty, st.currency),
    realizedPnlEur
  });
  if (state.tradeLog.length > 40) state.tradeLog.length = 40;
  persist();
}

// Heikin-Ashi Smoothed Trend Candles
function calcHeikinAshi(candles) {
  if (!Array.isArray(candles) || !candles.length) return [];
  const ha = [];
  for (let i = 0; i < candles.length; i++) {
    const cd = candles[i];
    const c = (cd.o + cd.h + cd.l + cd.c) / 4;
    const o = i === 0 ? (cd.o + cd.c) / 2 : (ha[i - 1].o + ha[i - 1].c) / 2;
    const h = Math.max(cd.h, o, c);
    const l = Math.min(cd.l, o, c);
    ha.push({ t: cd.t, o, h, l, c, v: cd.v || 0 });
  }
  return ha;
}

// Full RSI-14 time series for TradingView-style Oscillator Sub-Pane
function calcRsiSeries(closes, period = 14) {
  if (!Array.isArray(closes) || closes.length < 3) return [];
  const out = [50];
  let avgGain = 0, avgLoss = 0;
  for (let i = 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    if (i <= period) {
      avgGain = ((avgGain * (i - 1)) + gain) / i;
      avgLoss = ((avgLoss * (i - 1)) + loss) / i;
    } else {
      avgGain = (avgGain * (period - 1) + gain) / period;
      avgLoss = (avgLoss * (period - 1) + loss) / period;
    }
    const rsi = avgLoss === 0 ? 100 : 100 - (100 / (1 + avgGain / avgLoss));
    out.push(Math.max(0, Math.min(100, rsi)));
  }
  return out;
}

function drawRsiChart(canvas, rsiSeries, labelEl = null) {
  if (!canvas || !Array.isArray(rsiSeries) || rsiSeries.length < 2) return;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const w = rect.width, h = rect.height;
  const padL = 8, padR = 58, padT = 4, padB = 4;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const yOf = (v) => padT + plotH - (v / 100) * plotH;

  ctx.clearRect(0, 0, w, h);

  // Shaded 70-100 Overbought & 0-30 Oversold bands
  const y70 = yOf(70), y30 = yOf(30), y50 = yOf(50);
  ctx.fillStyle = cssVar('--error') || '#dc2626';
  ctx.globalAlpha = 0.08;
  ctx.fillRect(padL, padT, plotW, y70 - padT);
  ctx.fillStyle = cssVar('--success') || '#16a34a';
  ctx.fillRect(padL, y30, plotW, padT + plotH - y30);
  ctx.globalAlpha = 1;

  const muted = cssVar('--muted') || '#64748b';
  ctx.font = '9.5px sans-serif';
  ctx.fillStyle = muted;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  [[70, y70], [50, y50], [30, y30]].forEach(([val, y]) => {
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.strokeStyle = cssVar('--border') || '#cbd5e1';
    ctx.lineWidth = val === 50 ? 0.6 : 0.85;
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillText(String(val), padL + plotW + 6, y);
  });

  const lineClr = state.theme === 'dark' ? '#a78bfa' : '#7c3aed';
  ctx.beginPath();
  rsiSeries.forEach((v, i) => {
    const x = padL + (i / Math.max(1, rsiSeries.length - 1)) * plotW;
    i === 0 ? ctx.moveTo(x, yOf(v)) : ctx.lineTo(x, yOf(v));
  });
  ctx.strokeStyle = lineClr;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  if (labelEl) {
    const last = rsiSeries[rsiSeries.length - 1];
    const zone = last >= 70 ? 'Überkauft' : last <= 30 ? 'Überverkauft' : 'Neutral';
    const zCls = last >= 70 ? 'neg' : last <= 30 ? 'pos' : 'muted';
    labelEl.innerHTML = `RSI (14): <strong style="color:${lineClr};">${fmtNum(last, 1)}</strong> · <strong class="${zCls}">${zone}</strong> (30 / 70 Zonen)`;
  }
}

function calcMedian(arr) {
  const clean = arr.filter(n => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
  if (!clean.length) return 0;
  const mid = Math.floor(clean.length / 2);
  return clean.length % 2 ? clean[mid] : (clean[mid - 1] + clean[mid]) / 2;
}

function getStockPeers(st, limit = 4) {
  if (!st) return [];
  return ALL_STOCKS
    .filter(x => x.id !== st.id && x.s === st.s)
    .sort((a, b) => {
      // Prefer stocks with similar scale & high EU-Score
      const da = Math.abs(Math.log10((a.m || 1) + 0.1) - Math.log10((st.m || 1) + 0.1));
      const db = Math.abs(Math.log10((b.m || 1) + 0.1) - Math.log10((st.m || 1) + 0.1));
      return da - db;
    })
    .slice(0, limit);
}

let lastDepotTotalEur = 10000;
let lastDepotYieldPct = 4.2;

function drawDripChart(canvas, yearly) {
  if (!canvas || !yearly.length) return;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const w = rect.width, h = rect.height;
  const padL = 8, padR = 8, padT = 10, padB = 18;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const maxVal = Math.max(1, yearly[yearly.length - 1].total);
  const step = plotW / yearly.length;
  const barW = Math.max(3, Math.min(18, step * 0.68));
  const invClr = state.theme === 'dark' ? '#3b82f6' : '#2563eb';
  const gainClr = cssVar('--success') || '#16a34a';
  const muted = cssVar('--muted') || '#64748b';

  ctx.clearRect(0, 0, w, h);
  yearly.forEach((pt, i) => {
    const cx = padL + (i + 0.5) * step;
    const totalH = (pt.total / maxVal) * plotH;
    const invH = (pt.invested / maxVal) * plotH;
    const gainH = Math.max(0, totalH - invH);
    ctx.fillStyle = invClr;
    ctx.globalAlpha = 0.78;
    ctx.fillRect(cx - barW / 2, padT + plotH - invH, barW, invH);
    ctx.fillStyle = gainClr;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(cx - barW / 2, padT + plotH - invH - gainH, barW, gainH);
  });
  ctx.globalAlpha = 1;
  ctx.font = '10px sans-serif';
  ctx.fillStyle = muted;
  ctx.textAlign = 'left';
  ctx.fillText('J1', padL, h - 5);
  ctx.textAlign = 'right';
  ctx.fillText(`J${yearly.length} (€${fmtNum(maxVal, 0)})`, w - padR, h - 5);
}

function renderDripCalculator() {
  const startEl = document.getElementById('dripStart');
  const monEl = document.getElementById('dripMonthly');
  const yrsEl = document.getElementById('dripYears');
  const rateEl = document.getElementById('dripRate');
  const sumEl = document.getElementById('dripSummary');
  const canvas = document.getElementById('dripCanvas');
  if (!startEl || !monEl || !yrsEl || !rateEl || !sumEl) return;

  const start = Math.max(0, Number(startEl.value) || 0);
  const monthly = Math.max(0, Number(monEl.value) || 0);
  const years = Math.max(1, Math.min(40, Math.round(Number(yrsEl.value) || 15)));
  const rate = Math.max(0, Math.min(30, Number(rateEl.value) || 7.5)) / 100;
  const mRate = rate / 12;

  let bal = start;
  let inv = start;
  const yearly = [];
  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      bal = bal * (1 + mRate) + monthly;
      inv += monthly;
    }
    yearly.push({ year: y, invested: inv, total: bal });
  }
  const gain = Math.max(0, bal - inv);
  const yieldPct = lastDepotYieldPct > 0.5 ? lastDepotYieldPct : 4.0;
  const monthlyDivEnd = (bal * (yieldPct / 100)) / 12;

  sumEl.innerHTML = `
    <span>Endkapital (${years}J): <strong class="pos">€${fmtNum(bal, 0)}</strong> (Einzahlung €${fmtNum(inv, 0)})</span>
    <span>Zinseszins: <strong class="pos">+€${fmtNum(gain, 0)}</strong> · Est. Div/M: <strong>€${fmtNum(monthlyDivEnd, 0)}</strong></span>`;
  requestAnimationFrame(() => drawDripChart(canvas, yearly));
}

// Price Alerts & Auto-Order Notification Banner
let lastOrderExecutionMsg = '';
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
    const parts = [];
    if (lastOrderExecutionMsg) parts.push(lastOrderExecutionMsg);
    if (triggered.length) parts.push(`🔔 Kursalarm ausgelöst: ${triggered.join(' · ')}`);
    if (parts.length) {
      document.getElementById('alertBannerText').textContent = parts.join('  |  ');
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }
}

// =========================================================================
// 1. LIVE SIGNAL & BREAKOUT RADAR (660+ EU Stocks)
// =========================================================================
function detectStockSignals(st) {
  if (!st) return [];
  const cacheKey = `${st.p}:${st.c}:${st.pe}:${st.pb}:${st.d}:${st.liveUpdatedAt || ''}`;
  if (st._sigCache && st._sigCache.key === cacheKey) return st._sigCache.signals;

  const base = Array.isArray(st.dailyBaseline260) && st.dailyBaseline260.length >= 30
    ? st.dailyBaseline260
    : (Array.isArray(st.history) ? st.history : [st.p]);
  const series = base.slice();
  if (series.length && st.p > 0) series[series.length - 1] = st.p;

  const signals = [];
  const len = series.length;
  const last = series[len - 1] || st.p;
  if (len >= 20 && last > 0) {
    const sma180Arr = calcSma(series, 180);
    const ema50Arr = calcEma(series, 50);
    const sma180 = sma180Arr[len - 1] || last;
    const ema50 = ema50Arr[len - 1] || last;
    const prevPrice = series[len - 2] || last;
    const prevSma180 = sma180Arr[len - 2] || sma180;
    const rsi = calcRsi(series, 14);

    if (ema50 > sma180 && last > sma180) {
      signals.push({ key: 'golden_cross', label: 'Golden Cross', cls: 'sig-bull', title: 'EMA-50 über SMA-180 & Kurs darüber' });
    }
    const nearBreak = (last >= sma180 && (prevPrice < prevSma180 || ((last - sma180) / sma180) <= 0.038 && st.c > 0));
    if (nearBreak) {
      signals.push({ key: 'sma180_break', label: 'SMA-180 Break', cls: 'sig-bull', title: 'Ausbruch über / direkt am SMA-180' });
    }
    if (rsi <= 32) {
      signals.push({ key: 'rsi_oversold', label: `RSI ${Math.round(rsi)}`, cls: 'sig-rebound', title: `Überverkauft (RSI-14 = ${fmtNum(rsi, 0)})` });
    } else if (rsi >= 72) {
      signals.push({ key: 'rsi_overbought', label: `RSI ${Math.round(rsi)}`, cls: 'sig-warn', title: `Überkauft (RSI-14 = ${fmtNum(rsi, 0)})` });
    }
    const min52 = Math.min(...series);
    const max52 = Math.max(...series);
    const rangePos = max52 > min52 ? (last - min52) / (max52 - min52) : 0.5;
    if (rangePos >= 0.94) {
      signals.push({ key: 'breakout_52w', label: '52W-Hoch', cls: 'sig-hot', title: `Nahe 52W-Hoch (${Math.round(rangePos * 100)}%)` });
    }
  }
  const graham = st.pe > 0 && st.pb > 0 ? st.pe * st.pb : 99;
  if (graham <= 22.5 && st.pb > 0 && st.pb < 1.2 && st.d >= 4.0) {
    signals.push({ key: 'deep_value_div', label: 'Value+Div', cls: 'sig-value', title: `Graham ${fmtNum(graham, 1)} · KBV ${fmtNum(st.pb, 2)}× · Div ${fmtNum(st.d, 1)}%` });
  }

  st._sigCache = { key: cacheKey, signals };
  return signals;
}

function renderSignalPillsHtml(signals, limit = 3) {
  if (!Array.isArray(signals) || !signals.length) return '';
  return signals.slice(0, limit).map(s => `<span class="sig-pill ${s.cls}" title="${s.title}">${s.label}</span>`).join('');
}

// =========================================================================
// 2. INTERACTIVE CHART ZOOM & RANGE PANNING
// =========================================================================
function resetZoomState(zoomObj) {
  if (!zoomObj) return;
  zoomObj.count = 0;
  zoomObj.offset = 0;
}

function getZoomWindow(totalLen, zoomObj) {
  if (!totalLen || totalLen <= 12) return { start: 0, end: totalLen, count: totalLen, maxOffset: 0, offset: 0, isZoomed: false };
  const minCount = Math.min(12, totalLen);
  let count = zoomObj && zoomObj.count > 0 ? Math.max(minCount, Math.min(totalLen, zoomObj.count)) : totalLen;
  const maxOffset = Math.max(0, totalLen - count);
  let offset = zoomObj ? Math.max(0, Math.min(maxOffset, zoomObj.offset || 0)) : 0;
  if (zoomObj) {
    zoomObj.count = count >= totalLen ? 0 : count;
    zoomObj.offset = offset;
  }
  const end = totalLen - offset;
  const start = Math.max(0, end - count);
  return { start, end, count, maxOffset, offset, isZoomed: count < totalLen };
}

function sliceMacdWindow(macdObj, start, end) {
  if (!macdObj) return null;
  return {
    macd: macdObj.macd.slice(start, end),
    signal: macdObj.signal.slice(start, end),
    hist: macdObj.hist.slice(start, end)
  };
}

function sliceBbWindow(bbCalc, start, end) {
  if (!bbCalc) return null;
  return {
    ...bbCalc,
    upper: bbCalc.upper.slice(start, end),
    mid: bbCalc.mid.slice(start, end),
    lower: bbCalc.lower.slice(start, end)
  };
}

function syncZoomControls(sliderEl, infoEl, totalLen, zoomObj, onRedraw) {
  const win = getZoomWindow(totalLen, zoomObj);
  if (sliderEl) {
    sliderEl.min = '0';
    sliderEl.max = String(win.maxOffset);
    // Slider left = older history (maxOffset), right = latest candles (0)
    sliderEl.value = String(win.maxOffset - win.offset);
    sliderEl.disabled = win.maxOffset === 0;
    sliderEl.oninput = (e) => {
      const val = Number(e.target.value) || 0;
      zoomObj.offset = Math.max(0, Math.min(win.maxOffset, win.maxOffset - val));
      onRedraw();
    };
  }
  if (infoEl) {
    infoEl.textContent = win.isZoomed
      ? `${win.count}/${totalLen} Kerzen${win.offset > 0 ? ` (−${win.offset})` : ''}`
      : `${totalLen}/${totalLen} (100%)`;
  }
}

function stepZoom(zoomObj, totalLen, factor, onRedraw) {
  if (!totalLen || totalLen <= 12) return;
  const curCount = zoomObj.count > 0 ? Math.min(totalLen, zoomObj.count) : totalLen;
  const minCount = Math.min(12, totalLen);
  const nextCount = Math.round(curCount * factor);
  if (nextCount >= totalLen) {
    zoomObj.count = 0;
    zoomObj.offset = 0;
  } else {
    zoomObj.count = Math.max(minCount, nextCount);
    zoomObj.offset = Math.min(zoomObj.offset || 0, Math.max(0, totalLen - zoomObj.count));
  }
  onRedraw();
}

// =========================================================================
// 3. CONDITIONAL LIMIT / STOP-LOSS / TAKE-PROFIT PAPER-TRADING ENGINE
// =========================================================================
function placePaperOrder(stockId, type, qty, targetPrice) {
  const st = STOCK_BY_ID[stockId];
  if (!st) return false;
  const cleanQty = Math.max(1, parseInt(qty, 10) || 1);
  const cleanPrice = Number(targetPrice);
  if (!Number.isFinite(cleanPrice) || cleanPrice <= 0) {
    showSwipeToast('Bitte gültigen Limitkurs eingeben');
    return false;
  }
  if ((type === 'STOP_LOSS' || type === 'TAKE_PROFIT') && !state.portfolio.some(p => p.id === stockId)) {
    showSwipeToast('SL/TP-Orders nur für Titel im Demodepot');
    return false;
  }
  if (!Array.isArray(state.orders)) state.orders = [];
  state.orders.unshift({
    id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    stockId,
    type,
    qty: cleanQty,
    targetPrice: cleanPrice,
    createdAt: new Date().toISOString()
  });
  if (state.orders.length > 50) state.orders.length = 50;
  persist();
  checkPendingOrders(false);
  return true;
}

function checkPendingOrders(showEmptyFeedback = false) {
  if (!Array.isArray(state.orders) || !state.orders.length) {
    if (showEmptyFeedback) showSwipeToast('Keine offenen Orders vorhanden');
    return 0;
  }
  const remaining = [];
  const executedMsgs = [];

  for (const ord of state.orders) {
    const st = STOCK_BY_ID[ord.stockId];
    if (!st || !st.p || st.p <= 0) {
      remaining.push(ord);
      continue;
    }
    const m = MARKET_BY_CODE[st.marketCode];
    const flag = m ? m.flag : '🇪🇺';
    let triggered = false;

    if (ord.type === 'LIMIT_BUY' && st.p <= ord.targetPrice) {
      triggered = true;
      const existing = state.portfolio.find(p => p.id === st.id);
      if (existing) {
        existing.avgPriceLocal = ((existing.avgPriceLocal * existing.qty) + (st.p * ord.qty)) / (existing.qty + ord.qty);
        existing.qty += ord.qty;
      } else {
        state.portfolio.push({ id: st.id, qty: ord.qty, avgPriceLocal: st.p });
      }
      logTrade('BUY', st, ord.qty, st.p, null);
      executedMsgs.push(`Limit-Kauf ${flag} ${st.t} (${ord.qty}× @ ${fmtPrice(st.p, st.currency)})`);
    } else if (ord.type === 'TAKE_PROFIT' && st.p >= ord.targetPrice) {
      const pos = state.portfolio.find(p => p.id === st.id);
      if (pos) {
        triggered = true;
        const sellQty = Math.min(pos.qty, ord.qty);
        const realizedEur = toEur((st.p - pos.avgPriceLocal) * sellQty, st.currency);
        logTrade('SELL', st, sellQty, st.p, realizedEur);
        pos.qty -= sellQty;
        if (pos.qty <= 0) state.portfolio = state.portfolio.filter(p => p.id !== st.id);
        executedMsgs.push(`Take-Profit ${flag} ${st.t} (${sellQty}× @ ${fmtPrice(st.p, st.currency)})`);
      }
    } else if (ord.type === 'STOP_LOSS' && st.p <= ord.targetPrice) {
      const pos = state.portfolio.find(p => p.id === st.id);
      if (pos) {
        triggered = true;
        const sellQty = Math.min(pos.qty, ord.qty);
        const realizedEur = toEur((st.p - pos.avgPriceLocal) * sellQty, st.currency);
        logTrade('SELL', st, sellQty, st.p, realizedEur);
        pos.qty -= sellQty;
        if (pos.qty <= 0) state.portfolio = state.portfolio.filter(p => p.id !== st.id);
        executedMsgs.push(`Stop-Loss ${flag} ${st.t} (${sellQty}× @ ${fmtPrice(st.p, st.currency)})`);
      }
    }

    if (!triggered) remaining.push(ord);
  }

  if (executedMsgs.length) {
    state.orders = remaining;
    persist();
    lastOrderExecutionMsg = `⚡ Auto-Order ausgeführt: ${executedMsgs.join(' · ')}`;
    checkAlerts();
    showSwipeToast(`${executedMsgs.length} Order(s) ausgeführt ✓`);
    if (state.activeTab === 'portfolio') renderPortfolioAndWatchlist();
  } else if (showEmptyFeedback) {
    showSwipeToast('Keine Limit/SL/TP-Trigger erreicht');
  }
  return executedMsgs.length;
}

// =========================================================================
// 4. 12-MONTH EU DIVIDEND PLANNER & GAP-FILLER HELPER
// =========================================================================
const EU_MONTH_LABELS = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
const SEMI_ANNUAL_EU = new Set(['FR', 'ES', 'IT', 'NL', 'BE', 'IE', 'PT']);
const NORDIC_EU = new Set(['SE', 'DK', 'FI']);

function getMonthlyDivWeights(countryCode) {
  if (SEMI_ANNUAL_EU.has(countryCode)) {
    return [0.06, 0.03, 0.05, 0.14, 0.24, 0.14, 0.06, 0.02, 0.05, 0.07, 0.09, 0.05];
  }
  if (NORDIC_EU.has(countryCode)) {
    return [0.01, 0.03, 0.24, 0.34, 0.12, 0.03, 0.01, 0.02, 0.03, 0.10, 0.05, 0.02];
  }
  return [0.02, 0.02, 0.05, 0.16, 0.38, 0.20, 0.06, 0.03, 0.03, 0.02, 0.02, 0.01];
}

function suggestDividendGapStocks(weakMonthIndices, limit = 3) {
  const heldIds = new Set(state.portfolio.map(p => p.id));
  const preferSemi = weakMonthIndices.some(idx => [0, 6, 9, 10, 11].includes(idx));
  const preferNordic = weakMonthIndices.some(idx => [2, 3, 9].includes(idx));
  return ALL_STOCKS
    .filter(st => !heldIds.has(st.id) && st.d >= 3.8 && calcQualityScore(st).score >= 65)
    .map(st => {
      const w = getMonthlyDivWeights(st.marketCode);
      const weakBoost = weakMonthIndices.reduce((s, idx) => s + w[idx], 0);
      const styleBonus = (preferSemi && SEMI_ANNUAL_EU.has(st.marketCode)) ? 0.15
        : (preferNordic && NORDIC_EU.has(st.marketCode)) ? 0.12 : 0;
      const wht = getWhtRate(st.marketCode);
      const netYield = st.d * (1 - wht / 100);
      return { st, netYield, rank: netYield * (1 + weakBoost * 4 + styleBonus) };
    })
    .sort((a, b) => b.rank - a.rank)
    .slice(0, limit);
}

// =========================================================================
// 5. PORTFOLIO DIVERSIFICATION & CORRELATION ASSISTANT
// =========================================================================
function computePortfolioDiversification() {
  const items = state.portfolio
    .map(pos => ({ pos, st: STOCK_BY_ID[pos.id] }))
    .filter(x => x.st && x.pos.qty > 0);
  if (!items.length) return null;

  let totalEur = 0;
  const enriched = items.map(({ pos, st }) => {
    const valEur = toEur(st.p * pos.qty, st.currency);
    totalEur += valEur;
    const series = (Array.isArray(st.dailyBaseline260) && st.dailyBaseline260.length >= 20)
      ? st.dailyBaseline260
      : (st.history || [st.p, st.p]);
    return { st, valEur, series };
  });
  if (totalEur <= 0) return null;

  let hhi = 0;
  const countries = new Set();
  const sectors = new Set();
  const currencies = new Set();
  enriched.forEach(x => {
    const w = x.valEur / totalEur;
    hhi += w * w;
    countries.add(x.st.marketCode);
    sectors.add(x.st.s);
    currencies.add(x.st.currency);
  });

  const pairs = [];
  for (let i = 0; i < enriched.length; i++) {
    for (let j = i + 1; j < enriched.length; j++) {
      const r = calcPearsonCorr(enriched[i].series, enriched[j].series);
      if (r !== null) {
        pairs.push({ a: enriched[i].st, b: enriched[j].st, r });
      }
    }
  }
  pairs.sort((x, y) => y.r - x.r);
  const avgCorr = pairs.length ? pairs.reduce((s, p) => s + p.r, 0) / pairs.length : 0;

  // Score components (0–100)
  const effectiveN = hhi > 0 ? 1 / hhi : 1;
  const concScore = Math.min(40, (effectiveN / Math.max(5, enriched.length)) * 40);
  const spreadScore = Math.min(30, countries.size * 4.5 + sectors.size * 3.5 + currencies.size * 2.5);
  const corrScore = Math.max(0, Math.min(30, (1 - Math.max(0, avgCorr)) * 30));
  const score = Math.max(8, Math.min(99, Math.round(concScore + spreadScore + corrScore)));
  const label = score >= 78 ? 'Exzellent' : score >= 58 ? 'Ausgewogen' : score >= 38 ? 'Konzentriert' : 'Klumpenrisiko';
  const cls = score >= 75 ? 'pos' : score >= 50 ? '' : 'neg';

  // Find top 3 low-correlation EU-27 diversifier candidates
  const heldIds = new Set(enriched.map(x => x.st.id));
  const candidates = ALL_STOCKS
    .filter(st => !heldIds.has(st.id) && calcQualityScore(st).score >= 68 && Array.isArray(st.dailyBaseline260) && st.dailyBaseline260.length >= 30)
    .slice(0, 120);

  const diversifiers = candidates.map(cand => {
    let sumR = 0, cnt = 0;
    for (const h of enriched) {
      const r = calcPearsonCorr(cand.dailyBaseline260, h.series);
      if (r !== null) { sumR += r; cnt++; }
    }
    const meanR = cnt > 0 ? sumR / cnt : 0.4;
    const newCountryBonus = countries.has(cand.marketCode) ? 0 : 0.14;
    const newSectorBonus = sectors.has(cand.s) ? 0 : 0.14;
    const qs = calcQualityScore(cand).score;
    const rankScore = (1 - meanR) * 50 + (qs / 100) * 30 + (newCountryBonus + newSectorBonus) * 40;
    return { st: cand, meanR, qs, rankScore };
  }).sort((a, b) => b.rankScore - a.rankScore).slice(0, 3);

  return {
    score, label, cls,
    effectiveN,
    countriesCount: countries.size,
    sectorsCount: sectors.size,
    avgCorr,
    topPair: pairs[0] || null,
    diversifiers
  };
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

    checkPendingOrders(false);
    checkAlerts();
    refreshAll();
    fetchMarketChartIfLive(state.selectedMarketCode, state.detailTf);
    fetchMarketConstituentsIfLive(state.selectedMarketCode, forceRefresh);
    syncPortfolioAndWatchlistLive(forceRefresh);
  } catch {
    state.liveConnected = false;
    if (dot) dot.classList.add('paused');
    if (label) label.textContent = state.lang === 'de' ? 'Offline-Snapshot' : 'Offline Snapshot';
  }
}

async function syncPortfolioAndWatchlistLive(force = false) {
  if (!state.liveConnected) return;
  const codes = new Set();
  state.portfolio.forEach(p => {
    const st = STOCK_BY_ID[p.id];
    if (st) codes.add(st.marketCode);
  });
  state.watchlist.forEach(id => {
    const st = STOCK_BY_ID[id];
    if (st) codes.add(st.marketCode);
  });
  (state.orders || []).forEach(ord => {
    const st = STOCK_BY_ID[ord.stockId];
    if (st) codes.add(st.marketCode);
  });
  const pending = [...codes].filter(c => force || !loadedMarketConstituents.has(c));
  for (let i = 0; i < pending.length; i += 2) {
    await Promise.all(pending.slice(i, i + 2).map(c => fetchMarketConstituentsIfLive(c, force)));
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
    checkPendingOrders(false);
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
    if (state.activeTab === 'portfolio') renderPortfolioAndWatchlist();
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
          t: cd.t, o: cd.o * scale, h: cd.h * scale, l: cd.l * scale, c: cd.c * scale, v: cd.v || 0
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
      if (state.activeTab === 'compare' && state.compareMode === 'indices' && state.compareCodes.includes(code) && state.compareTf === tf) {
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
          t: cd.t, o: cd.o * scale, h: cd.h * scale, l: cd.l * scale, c: cd.c * scale, v: cd.v || 0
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
      if (state.activeTab === 'compare' && state.compareMode === 'stocks' && state.compareStockIds.includes(stockId) && state.compareTf === tf) {
        renderCompareView();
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

function drawPriceTag(ctx, x, y, text, bgColor) {
  ctx.font = 'bold 10.5px sans-serif';
  const tw = ctx.measureText(text).width;
  const bw = Math.max(46, tw + 8);
  const bh = 16;
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x + 2, y - bh / 2, bw, bh, 3) : ctx.rect(x + 2, y - bh / 2, bw, bh);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 6, y);
}

function drawPivotLines(ctx, pivots, padL, plotW, padT, plotH, yOf) {
  if (!pivots) return;
  const levels = [
    { key: 'R1', val: pivots.r1, color: cssVar('--error') || '#dc2626' },
    { key: 'P', val: pivots.p, color: cssVar('--warning') || '#d97706' },
    { key: 'S1', val: pivots.s1, color: cssVar('--success') || '#16a34a' }
  ];
  ctx.save();
  ctx.font = 'bold 9.5px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  levels.forEach(lv => {
    const y = yOf(lv.val);
    if (y < padT - 2 || y > padT + plotH + 2) return;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.strokeStyle = lv.color;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = lv.color;
    ctx.fillText(lv.key, padL + 3, y - 6);
  });
  ctx.restore();
}

function drawFibLines(ctx, fib, padL, plotW, padT, plotH, yOf) {
  if (!fib || !Array.isArray(fib.levels)) return;
  const goldClr = state.theme === 'dark' ? '#facc15' : '#ca8a04';
  const softClr = state.theme === 'dark' ? '#eab308' : '#a16207';
  ctx.save();
  ctx.font = '9.5px sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  // Subtle golden pocket band between 50% and 61.8%
  const lv50 = fib.levels.find(l => l.ratio === 0.5);
  const lv618 = fib.levels.find(l => l.ratio === 0.618);
  if (lv50 && lv618) {
    const y50 = yOf(lv50.price), y618 = yOf(lv618.price);
    ctx.fillStyle = goldClr;
    ctx.globalAlpha = 0.08;
    ctx.fillRect(padL, Math.min(y50, y618), plotW, Math.abs(y618 - y50));
  }
  fib.levels.forEach(lv => {
    const y = yOf(lv.price);
    if (y < padT - 2 || y > padT + plotH + 2) return;
    const isGolden = lv.ratio === 0.618;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.strokeStyle = isGolden ? goldClr : softClr;
    ctx.globalAlpha = isGolden ? 0.68 : 0.35;
    ctx.lineWidth = isGolden ? 1.2 : 0.85;
    ctx.setLineDash([2, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = isGolden ? 0.92 : 0.7;
    ctx.fillStyle = isGolden ? goldClr : softClr;
    ctx.fillText(`Fib ${lv.label}`, padL + plotW - 4, y - 5);
  });
  ctx.restore();
}

function drawUserPriceLevels(ctx, levels, padL, plotW, padT, plotH, yOf) {
  if (!Array.isArray(levels) || !levels.length) return;
  const clr = '#ea580c';
  ctx.save();
  levels.forEach(price => {
    const y = yOf(price);
    if (y < padT - 2 || y > padT + plotH + 2) return;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(padL + plotW, y);
    ctx.strokeStyle = clr;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
    drawPriceTag(ctx, padL + plotW, y, fmtNum(price, price >= 1000 ? 0 : price < 2 ? 3 : 2), clr);
  });
  ctx.restore();
}

function attachDrawLevelClick(canvas, padT, pricePlotH, min, span, levelKey, onLevelAdded) {
  canvas.style.cursor = state.drawMode && levelKey ? 'crosshair' : 'default';
  canvas.onclick = (e) => {
    if (!state.drawMode || !levelKey) return;
    const r = canvas.getBoundingClientRect();
    const relY = e.clientY - r.top - padT;
    if (relY < 0 || relY > pricePlotH) return;
    const price = min + (1 - relY / pricePlotH) * span;
    addUserPriceLevel(levelKey, price);
    if (typeof onLevelAdded === 'function') onLevelAdded();
  };
}

function drawDetailChart(canvas, data, positive, tooltipEl, label, smaSeries = null, sma180Series = null, bb = null, ema50Series = null, pivots = null, fib = null, opts = {}) {
  const { vwapSeries = null, levelKey = null, onLevelAdded = null } = opts || {};
  const userLevels = levelKey && state.priceLevels ? (state.priceLevels[levelKey] || []) : [];
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height || !data.length) return;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const w = rect.width, h = rect.height;
  const padL = 8, padR = 58, padT = 10, padB = 18;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const allVals = [...data];
  if (Array.isArray(sma180Series) && sma180Series.length === data.length) allVals.push(...sma180Series);
  if (Array.isArray(ema50Series) && ema50Series.length === data.length) allVals.push(...ema50Series);
  if (Array.isArray(vwapSeries) && vwapSeries.length === data.length) allVals.push(...vwapSeries);
  if (bb && bb.upper.length === data.length) allVals.push(...bb.upper, ...bb.lower);
  const min = Math.min(...allVals), max = Math.max(...allVals), span = max - min || 1;
  const lineColor = positive ? cssVar('--success') : cssVar('--error');
  const smaColor = cssVar('--warning') || '#d97706';
  const vwapColor = state.theme === 'dark' ? '#f472b6' : '#db2777';
  const sma180Color = state.theme === 'dark' ? '#60a5fa' : '#2563eb';
  const ema50Color = state.theme === 'dark' ? '#c084fc' : '#9333ea';
  const bbColor = state.theme === 'dark' ? '#2dd4bf' : '#0d9488';
  const borderColor = cssVar('--border');
  const mutedColor = cssVar('--muted');
  const yOf = (v) => padT + plotH - ((v - min) / span) * plotH;

  function render(hoverIdx = -1) {
    ctx.clearRect(0, 0, w, h);
    ctx.font = '11px sans-serif';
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

    drawFibLines(ctx, fib, padL, plotW, padT, plotH, yOf);
    drawPivotLines(ctx, pivots, padL, plotW, padT, plotH, yOf);

    if (bb && bb.upper.length === data.length) {
      ctx.beginPath();
      bb.upper.forEach((v, i) => {
        const x = padL + (i / Math.max(1, data.length - 1)) * plotW;
        i === 0 ? ctx.moveTo(x, yOf(v)) : ctx.lineTo(x, yOf(v));
      });
      for (let i = data.length - 1; i >= 0; i--) {
        const x = padL + (i / Math.max(1, data.length - 1)) * plotW;
        ctx.lineTo(x, yOf(bb.lower[i]));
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
          i === 0 ? ctx.moveTo(x, yOf(v)) : ctx.lineTo(x, yOf(v));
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
      i === 0 ? ctx.moveTo(x, yOf(v)) : ctx.lineTo(x, yOf(v));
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
      i === 0 ? ctx.moveTo(x, yOf(v)) : ctx.lineTo(x, yOf(v));
    });
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    const drawOverlay = (arr, color, width, dash = []) => {
      if (!Array.isArray(arr) || arr.length !== data.length) return;
      ctx.beginPath();
      arr.forEach((v, i) => {
        const x = padL + (i / Math.max(1, arr.length - 1)) * plotW;
        i === 0 ? ctx.moveTo(x, yOf(v)) : ctx.lineTo(x, yOf(v));
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.stroke();
      ctx.setLineDash([]);
    };

    drawOverlay(sma180Series, sma180Color, 1.85);
    drawOverlay(ema50Series, ema50Color, 1.5);
    drawOverlay(vwapSeries, vwapColor, 1.6, [5, 2]);
    drawOverlay(smaSeries, smaColor, 1.3, [4, 3]);
    drawUserPriceLevels(ctx, userLevels, padL, plotW, padT, plotH, yOf);

    // TradingView Last-Price horizontal line & right-axis tag
    const lastV = data[data.length - 1];
    const lastY = yOf(lastV);
    ctx.beginPath();
    ctx.moveTo(padL, lastY);
    ctx.lineTo(padL + plotW, lastY);
    ctx.strokeStyle = lineColor;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    drawPriceTag(ctx, padL + plotW, lastY, fmtNum(lastV, lastV >= 1000 ? 0 : lastV < 2 ? 3 : 1), lineColor);

    if (hoverIdx >= 0 && hoverIdx < data.length) {
      const x = padL + (hoverIdx / Math.max(1, data.length - 1)) * plotW;
      const y = yOf(data[hoverIdx]);
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.strokeStyle = mutedColor;
      ctx.lineWidth = 0.9;
      ctx.setLineDash([2, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = lineColor;
      ctx.fill();
      drawPriceTag(ctx, padL + plotW, y, fmtNum(data[hoverIdx], data[hoverIdx] >= 1000 ? 0 : data[hoverIdx] < 2 ? 3 : 1), '#334155');
    }
  }

  render();
  attachDrawLevelClick(canvas, padT, plotH, min, span, levelKey, onLevelAdded);
  attachPointerScrub(
    canvas, padL, plotW, data.length,
    (idx) => {
      render(idx);
      if (tooltipEl) {
        const chg = ((data[idx] - data[0]) / data[0]) * 100;
        const vwapTxt = vwapSeries ? ` · VWAP ${fmtIndex(vwapSeries[idx])}` : '';
        const emaTxt = ema50Series ? ` · EMA50 ${fmtIndex(ema50Series[idx])}` : '';
        const sma180Txt = sma180Series ? ` · SMA180 ${fmtIndex(sma180Series[idx])}` : '';
        tooltipEl.textContent = `${label}: ${fmtIndex(data[idx])} (${fmtPct(chg)})${vwapTxt}${emaTxt}${sma180Txt}`;
        tooltipEl.classList.remove('hidden');
      }
    },
    () => {
      render(-1);
      if (tooltipEl) tooltipEl.classList.add('hidden');
    }
  );
}

// TradingView-Style Japanese Candlestick Chart + Volume Histogram + VWAP + EMA-50 + SMA-180 + Bollinger Bands + Pivots + Fibonacci + 2D Crosshair
function drawCandleChart(canvas, candles, tooltipEl, label, tf, smaSeries = null, sma180Series = null, bb = null, ema50Series = null, pivots = null, fib = null, opts = {}) {
  const { vwapSeries = null, levelKey = null, onLevelAdded = null } = opts || {};
  const userLevels = levelKey && state.priceLevels ? (state.priceLevels[levelKey] || []) : [];
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height || !candles.length) return;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const w = rect.width, h = rect.height;
  const padL = 8, padR = 58, padT = 10, padB = 18;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const volZoneH = plotH * 0.22;

  const lows = candles.map(c => c.l);
  const highs = candles.map(c => c.h);
  if (Array.isArray(sma180Series) && sma180Series.length === candles.length) {
    lows.push(...sma180Series);
    highs.push(...sma180Series);
  }
  if (Array.isArray(ema50Series) && ema50Series.length === candles.length) {
    lows.push(...ema50Series);
    highs.push(...ema50Series);
  }
  if (Array.isArray(vwapSeries) && vwapSeries.length === candles.length) {
    lows.push(...vwapSeries);
    highs.push(...vwapSeries);
  }
  if (bb && bb.upper.length === candles.length) {
    lows.push(...bb.lower);
    highs.push(...bb.upper);
  }
  const min = Math.min(...lows);
  const max = Math.max(...highs);
  const span = max - min || 1;
  const maxVol = Math.max(1, ...candles.map(c => c.v || 0));

  const upColor = cssVar('--success') || '#16a34a';
  const downColor = cssVar('--error') || '#dc2626';
  const smaColor = cssVar('--warning') || '#d97706';
  const vwapColor = state.theme === 'dark' ? '#f472b6' : '#db2777';
  const sma180Color = state.theme === 'dark' ? '#60a5fa' : '#2563eb';
  const ema50Color = state.theme === 'dark' ? '#c084fc' : '#9333ea';
  const bbColor = state.theme === 'dark' ? '#2dd4bf' : '#0d9488';
  const borderColor = cssVar('--border');
  const mutedColor = cssVar('--muted');

  const step = plotW / Math.max(1, candles.length);
  const bodyW = Math.max(2.5, Math.min(10, step * 0.64));
  const yOf = (val) => padT + (plotH - volZoneH * 0.35) - ((val - min) / span) * (plotH - volZoneH * 0.35);

  function render(hoverIdx = -1) {
    ctx.clearRect(0, 0, w, h);
    ctx.font = '11px sans-serif';
    ctx.fillStyle = mutedColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    for (let g = 0; g <= 2; g++) {
      const y = padT + (g / 2) * (plotH - volZoneH * 0.35);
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

    drawFibLines(ctx, fib, padL, plotW, padT, plotH - volZoneH * 0.35, yOf);
    drawPivotLines(ctx, pivots, padL, plotW, padT, plotH - volZoneH * 0.35, yOf);

    // TradingView Volume Histogram (bottom 22% translucent bars)
    if (maxVol > 1) {
      candles.forEach((cd, i) => {
        const vol = cd.v || 0;
        if (vol <= 0) return;
        const cx = padL + (i + 0.5) * step;
        const vh = Math.max(1.5, (vol / maxVol) * volZoneH);
        ctx.fillStyle = cd.c >= cd.o ? upColor : downColor;
        ctx.globalAlpha = 0.20;
        ctx.fillRect(cx - bodyW / 2, padT + plotH - vh, bodyW, vh);
      });
      ctx.globalAlpha = 1;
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

      ctx.beginPath();
      ctx.moveTo(cx, yOf(cd.h));
      ctx.lineTo(cx, yOf(cd.l));
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      const topY = yOf(Math.max(cd.o, cd.c));
      const botY = yOf(Math.min(cd.o, cd.c));
      const bh = Math.max(1.6, botY - topY);
      ctx.fillStyle = color;
      ctx.fillRect(cx - bodyW / 2, topY, bodyW, bh);
    });

    const drawOverlay = (arr, color, width, dash = []) => {
      if (!Array.isArray(arr) || arr.length !== candles.length) return;
      ctx.beginPath();
      arr.forEach((v, i) => {
        const cx = padL + (i + 0.5) * step;
        i === 0 ? ctx.moveTo(cx, yOf(v)) : ctx.lineTo(cx, yOf(v));
      });
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.stroke();
      ctx.setLineDash([]);
    };

    drawOverlay(sma180Series, sma180Color, 1.85);
    drawOverlay(ema50Series, ema50Color, 1.5);
    drawOverlay(vwapSeries, vwapColor, 1.6, [5, 2]);
    drawOverlay(smaSeries, smaColor, 1.3, [4, 3]);
    drawUserPriceLevels(ctx, userLevels, padL, plotW, padT, plotH - volZoneH * 0.35, yOf);

    // TradingView Last-Price Horizontal Line & Right-Axis Badge
    const lastCd = candles[candles.length - 1];
    const lastClr = lastCd.c >= lastCd.o ? upColor : downColor;
    const lastY = yOf(lastCd.c);
    ctx.beginPath();
    ctx.moveTo(padL, lastY);
    ctx.lineTo(padL + plotW, lastY);
    ctx.strokeStyle = lastClr;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    drawPriceTag(ctx, padL + plotW, lastY, fmtNum(lastCd.c, lastCd.c >= 1000 ? 0 : lastCd.c < 2 ? 3 : 1), lastClr);

    if (hoverIdx >= 0 && hoverIdx < candles.length) {
      const cx = padL + (hoverIdx + 0.5) * step;
      const cy = yOf(candles[hoverIdx].c);
      ctx.beginPath();
      ctx.moveTo(cx, padT);
      ctx.lineTo(cx, padT + plotH);
      ctx.moveTo(padL, cy);
      ctx.lineTo(padL + plotW, cy);
      ctx.strokeStyle = mutedColor;
      ctx.lineWidth = 0.9;
      ctx.setLineDash([2, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
      const hv = candles[hoverIdx].c;
      drawPriceTag(ctx, padL + plotW, cy, fmtNum(hv, hv >= 1000 ? 0 : hv < 2 ? 3 : 1), '#334155');
    }
  }

  render();
  attachDrawLevelClick(canvas, padT, plotH - volZoneH * 0.35, min, span, levelKey, onLevelAdded);
  attachPointerScrub(
    canvas, padL, plotW, candles.length,
    (idx) => {
      render(idx);
      if (tooltipEl) {
        const cd = candles[idx];
        const tsTxt = fmtCandleTime(cd.t, tf);
        const dec = cd.c >= 1000 ? 0 : cd.c < 2 ? 3 : 2;
        const volTxt = cd.v > 0 ? ` · Vol:${fmtVolume(cd.v)}` : '';
        const vwapTxt = vwapSeries ? ` · VWAP:${fmtNum(vwapSeries[idx], dec)}` : '';
        const sma180Txt = sma180Series ? ` · SMA180:${fmtNum(sma180Series[idx], dec)}` : '';
        tooltipEl.textContent = `${tsTxt ? tsTxt + ' · ' : ''}O:${fmtNum(cd.o, dec)} H:${fmtNum(cd.h, dec)} L:${fmtNum(cd.l, dec)} C:${fmtNum(cd.c, dec)}${volTxt}${vwapTxt}${sma180Txt}`;
        tooltipEl.classList.remove('hidden');
      }
    },
    () => {
      render(-1);
      if (tooltipEl) tooltipEl.classList.add('hidden');
    }
  );
}

// TradingView MACD (12, 26, 9) Oscillator Sub-Pane
function drawMacdChart(canvas, macdObj, labelEl = null) {
  if (!canvas || !macdObj || !macdObj.macd.length) return;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const w = rect.width, h = rect.height;
  const padL = 8, padR = 58, padT = 4, padB = 4;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const all = [...macdObj.macd, ...macdObj.signal, ...macdObj.hist];
  const maxAbs = Math.max(0.0001, ...all.map(Math.abs));
  const yOf = (v) => padT + plotH / 2 - (v / maxAbs) * (plotH / 2 - 2);
  const zeroY = yOf(0);
  const step = plotW / Math.max(1, macdObj.hist.length);
  const barW = Math.max(2, Math.min(7, step * 0.6));
  const upColor = cssVar('--success') || '#16a34a';
  const downColor = cssVar('--error') || '#dc2626';
  const borderColor = cssVar('--border');

  ctx.clearRect(0, 0, w, h);
  ctx.beginPath();
  ctx.moveTo(padL, zeroY);
  ctx.lineTo(padL + plotW, zeroY);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 0.8;
  ctx.stroke();

  macdObj.hist.forEach((v, i) => {
    const cx = padL + (i + 0.5) * step;
    const y = yOf(v);
    ctx.fillStyle = v >= 0 ? upColor : downColor;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(cx - barW / 2, Math.min(zeroY, y), barW, Math.max(1, Math.abs(y - zeroY)));
  });
  ctx.globalAlpha = 1;

  const drawLine = (arr, clr) => {
    ctx.beginPath();
    arr.forEach((v, i) => {
      const cx = padL + (i + 0.5) * step;
      i === 0 ? ctx.moveTo(cx, yOf(v)) : ctx.lineTo(cx, yOf(v));
    });
    ctx.strokeStyle = clr;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  };
  drawLine(macdObj.macd, state.theme === 'dark' ? '#38bdf8' : '#0284c7');
  drawLine(macdObj.signal, cssVar('--warning') || '#d97706');

  if (labelEl) {
    const lastM = macdObj.macd[macdObj.macd.length - 1];
    const lastS = macdObj.signal[macdObj.signal.length - 1];
    const lastH = macdObj.hist[macdObj.hist.length - 1];
    labelEl.innerHTML = `MACD (12,26,9): <strong style="color:${state.theme === 'dark' ? '#38bdf8' : '#0284c7'};">${fmtNum(lastM, 2)}</strong> · Sig: <strong>${fmtNum(lastS, 2)}</strong> · Hist: <strong class="${pctClass(lastH)}">${fmtNum(lastH, 2)}</strong>`;
  }
}

function getStockCompareSeries(st, tf) {
  const liveCandles = st.candles && st.candles[tf];
  if (Array.isArray(liveCandles) && liveCandles.length >= 3) {
    return liveCandles.map(c => c.c);
  }
  const byTf = st.historyByTf && st.historyByTf[tf];
  if (Array.isArray(byTf) && byTf.length >= 3) return byTf;
  if (tf === 'YTD' || tf === '1Y') return st.dailyBaseline260 || st.history || [st.p, st.p];
  if (tf === '5Y') return st.dailyBaseline260 || st.history || [st.p, st.p];
  return st.history || [st.p, st.p];
}

let lastCompareSeries = [];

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
  const padL = 10, padR = 56, padT = 14, padB = 20;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const palette = getChartPalette();
  const borderColor = cssVar('--border');
  const mutedColor = cssVar('--muted');

  const isStocks = state.compareMode === 'stocks';
  const seriesList = isStocks
    ? state.compareStockIds.map((id, idx) => {
        const st = STOCK_BY_ID[id];
        if (!st) return null;
        const m = MARKET_BY_CODE[st.marketCode];
        const raw = getStockCompareSeries(st, state.compareTf);
        const base = raw[0] || 1;
        return {
          label: `${m ? m.flag : '🇪🇺'} ${st.t}`,
          norm: raw.map(v => (v / base) * 100),
          color: palette[idx % palette.length]
        };
      }).filter(Boolean)
    : state.compareCodes.map((code, idx) => {
        const m = MARKET_BY_CODE[code];
        if (!m) return null;
        const liveCandles = m.candles && m.candles[state.compareTf];
        const raw = (Array.isArray(liveCandles) && liveCandles.length >= 3)
          ? liveCandles.map(c => c.c)
          : (m.history[state.compareTf] || m.history['YTD']);
        const base = raw[0] || 1;
        return {
          label: `${m.flag} ${m.indexName}`,
          norm: raw.map(v => (v / base) * 100),
          color: palette[idx % palette.length]
        };
      }).filter(Boolean);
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
          <span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${s.color};margin-right:5px;"></span>${s.label}</span>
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

  lastCompareSeries = seriesList;
  const statsBar = document.getElementById('compareStatsBar');
  if (statsBar) {
    const perf = seriesList.map(s => ({ label: s.label, ret: (s.norm[s.norm.length - 1] || 100) - 100 }));
    const sorted = [...perf].sort((a, b) => b.ret - a.ret);
    const best = sorted[0];
    const worst = sorted[sorted.length - 1];
    const spread = best.ret - worst.ret;
    let corrHtml = `<span class="muted">Wähle ≥ 2 Titel für Korrelation</span>`;
    if (seriesList.length >= 2) {
      const r = calcPearsonCorr(seriesList[0].norm, seriesList[1].norm);
      if (r !== null) {
        const divLbl = Math.abs(r) < 0.35 ? 'Hoch (gut gestreut)' : Math.abs(r) < 0.7 ? 'Mittel' : 'Niedrig (Gleichlauf)';
        const divCls = Math.abs(r) < 0.35 ? 'pos' : Math.abs(r) > 0.75 ? 'neg' : 'muted';
        corrHtml = `<span>Korrelation (${seriesList[0].label} vs. ${seriesList[1].label}): <strong>r = ${r >= 0 ? '+' : ''}${fmtNum(r, 2)}</strong> · Diversifikation: <strong class="${divCls}">${divLbl}</strong></span>`;
      }
    }
    statsBar.innerHTML = `
      <span>Top: <strong class="pos">${best.label} (${fmtPct(best.ret)})</strong> · Schlusslicht: <strong class="${pctClass(worst.ret)}">${worst.label} (${fmtPct(worst.ret)})</strong> · Spread: <strong>${fmtNum(spread, 1)} Pp.</strong></span>
      ${corrHtml}`;
  }

  // Risk & Return Breakdown Table
  const riskWrap = document.getElementById('compareRiskTableWrap');
  if (riskWrap) {
    const riskRows = seriesList.map(s => {
      const arr = s.norm;
      const ret = (arr[arr.length - 1] || 100) - 100;
      const rets = [];
      let peak = arr[0] || 100, maxDd = 0;
      for (let i = 0; i < arr.length; i++) {
        if (arr[i] > peak) peak = arr[i];
        const dd = peak > 0 ? ((arr[i] - peak) / peak) * 100 : 0;
        if (dd < maxDd) maxDd = dd;
        if (i > 0 && arr[i - 1] > 0) rets.push((arr[i] - arr[i - 1]) / arr[i - 1]);
      }
      const meanR = rets.length ? rets.reduce((a, b) => a + b, 0) / rets.length : 0;
      const varR = rets.length > 1 ? rets.reduce((a, b) => a + (b - meanR) ** 2, 0) / (rets.length - 1) : 0;
      const periodsPerYr = state.compareTf === '15m' ? 252 * 32 : state.compareTf === '1W' ? 252 * 8 : state.compareTf === '5Y' ? 52 : 252;
      const annVola = Math.sqrt(varR) * Math.sqrt(periodsPerYr) * 100;
      const rrRatio = annVola > 0.2 ? ret / annVola : 0;
      return { label: s.label, color: s.color, ret, annVola, maxDd, rrRatio };
    }).sort((a, b) => b.ret - a.ret);

    riskWrap.innerHTML = `
      <table class="tabular">
        <thead>
          <tr>
            <th>Vergleichs-Titel (${state.compareTf})</th>
            <th class="num">Rendite %</th>
            <th class="num">Ann. Vola %</th>
            <th class="num">Max-Drawdown</th>
            <th class="num">Rendite / Vola</th>
          </tr>
        </thead>
        <tbody>
          ${riskRows.map(r => `
            <tr>
              <td><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${r.color};margin-right:6px;"></span><strong>${r.label}</strong></td>
              <td class="num ${pctClass(r.ret)}"><strong>${fmtPct(r.ret)}</strong></td>
              <td class="num">${fmtNum(r.annVola, 1)}%</td>
              <td class="num ${r.maxDd < -10 ? 'neg' : ''}">${fmtNum(r.maxDd, 1)}%</td>
              <td class="num ${r.rrRatio >= 1 ? 'pos' : r.rrRatio < 0 ? 'neg' : 'muted'}"><strong>${fmtNum(r.rrRatio, 2)}</strong></td>
            </tr>`).join('')}
        </tbody>
      </table>`;
  }

  // N x N Pearson Correlation Heatmap Matrix
  const corrWrap = document.getElementById('compareCorrMatrixWrap');
  if (corrWrap) {
    if (seriesList.length < 2) {
      corrWrap.innerHTML = '';
    } else {
      const headerCols = seriesList.map(s => `<th>${s.label.split(' ').slice(0, 2).join(' ')}</th>`).join('');
      const bodyRows = seriesList.map((rowS, i) => {
        const cells = seriesList.map((colS, j) => {
          if (i === j) return `<td style="background:var(--surface-subtle);font-weight:700;">1,00</td>`;
          const r = calcPearsonCorr(rowS.norm, colS.norm);
          if (r === null) return `<td class="muted">—</td>`;
          const absR = Math.abs(r);
          const clr = r < 0.2 ? 'var(--success)' : r > 0.72 ? 'var(--error)' : 'var(--warning)';
          const mix = Math.min(34, Math.max(8, Math.round(absR * 32)));
          return `<td style="background:color-mix(in srgb, ${clr} ${mix}%, var(--bg));font-weight:600;" title="${rowS.label} vs ${colS.label}: r=${fmtNum(r, 2)}">${r >= 0 ? '+' : ''}${fmtNum(r, 2)}</td>`;
        }).join('');
        return `<tr><td><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${rowS.color};margin-right:5px;"></span>${rowS.label}</td>${cells}</tr>`;
      }).join('');
      corrWrap.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;flex-wrap:wrap;gap:6px;">
          <strong>📐 N×N Korrelations-Matrix (Diversifikation)</strong>
          <span class="muted" style="font-size:11px;">Niedrig/Negativ (<span class="pos">grün</span>) = hohe Streuung · Hoch (<span class="neg">rot</span>) = Gleichlauf</span>
        </div>
        <div class="table-wrap">
          <table class="corr-table tabular">
            <thead><tr><th>Titel</th>${headerCols}</tr></thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>`;
    }
  }
}

function exportCompareCsv() {
  if (!lastCompareSeries.length) return;
  const maxLen = Math.max(...lastCompareSeries.map(s => s.norm.length));
  const headers = ['Punkt', ...lastCompareSeries.map(s => `"${s.label}"`)];
  const lines = [headers.join(';')];
  for (let i = 0; i < maxLen; i++) {
    const row = [String(i + 1)];
    lastCompareSeries.forEach(s => {
      const idx = Math.round((i / Math.max(1, maxLen - 1)) * (s.norm.length - 1));
      row.push((s.norm[idx] ?? 100).toFixed(2));
    });
    lines.push(row.join(';'));
  }
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `euroboerse27-vergleich-${state.compareTf}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showSwipeToast('Vergleichsdaten als CSV exportiert ✓');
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
  state.detailSectorFilter = 'all';
  resetZoomState(state.detailZoom);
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
  const filtered = m.stocks.filter(st => {
    if (state.detailSectorFilter !== 'all' && st.s !== state.detailSectorFilter) return false;
    if (q && !`${st.t} ${st.n} ${st.s}`.toLowerCase().includes(q)) return false;
    return true;
  });

  listEl.innerHTML = filtered.map(st => {
    const watched = state.watchlist.includes(st.id);
    const hasNote = !!(state.notes && state.notes[st.id] && state.notes[st.id].trim());
    const pbCls = st.pb < 1.0 ? 'pos' : '';
    const qs = calcQualityScore(st);
    return `
      <div class="stock-row">
        <button type="button" data-open-stock="${st.id}" class="stock-row-btn">
          <div style="font-size:13px;"><strong>${st.t}</strong> <span class="score-badge ${qs.cls}" style="font-size:10px;">${qs.score}</span> <span class="muted">${st.n}</span> ${hasNote ? '<span title="Eigene Handelsnotiz vorhanden">📝</span> ' : ''}${statusBadgeHtml(st.liveStatus, st.sourceSymbol || '')}</div>
          <div class="muted tabular" style="font-size:11.5px;">${st.s} · KGV ${fmtNum(st.pe, 1)} · <span class="${pbCls}">KBV ${fmtNum(st.pb, 2)}×</span> · Div ${fmtNum(st.d, 1)}%</div>
        </button>
        <div style="text-align:right;" class="tabular">
          <div style="font-weight:600;font-size:13px;">${fmtPrice(st.p, st.currency)}</div>
          <div style="font-size:12px;" class="${pctClass(st.c)}">${fmtPct(st.c)}</div>
        </div>
        <button type="button" data-toggle-watch="${st.id}" class="btn btn-subtle" style="padding:4px 7px;color:${watched ? 'var(--warning)' : 'var(--muted)'};">${watched ? '★' : '☆'}</button>
      </div>`;
  }).join('') || `<div class="muted" style="padding:14px;text-align:center;font-size:12px;">Keine Aktie im ${m.indexName} für diesen Filter gefunden.</div>`;

  listEl.querySelectorAll('[data-open-stock]').forEach(b => b.onclick = () => openStockModal(b.dataset.openStock));
  listEl.querySelectorAll('[data-toggle-watch]').forEach(b => b.onclick = () => toggleWatchlist(b.dataset.toggleWatch));
}

function renderMarketDetail() {
  const m = MARKET_BY_CODE[state.selectedMarketCode] || MARKETS[0];
  const pane = document.getElementById('marketDetailPane');
  const { candles: fullCandles, closeVals: fullCloses, sma180: fullSma180 } = getChartDataWithSma180(m, state.detailTf, false);
  const zWin = getZoomWindow(fullCandles.length, state.detailZoom);
  const candles = fullCandles.slice(zWin.start, zWin.end);
  const closeVals = fullCloses.slice(zWin.start, zWin.end);
  const sma180 = fullSma180.slice(zWin.start, zWin.end);
  const periodPct = closeVals.length >= 2 ? ((closeVals[closeVals.length - 1] - closeVals[0]) / closeVals[0]) * 100 : m.changePct;
  const fxNote = m.currency === 'EUR' ? 'Eurozone (EUR)' : `1 EUR = ${fmtNum(liveFx[m.currency], 2)} ${m.currency}`;

  const rsi = calcRsi(fullCloses.slice(0, zWin.end), 14);
  const rsiLabel = rsi >= 70 ? 'Überkauft' : rsi <= 30 ? 'Überverkauft' : 'Neutral';
  const rsiCls = rsi >= 70 ? 'neg' : rsi <= 30 ? 'pos' : 'muted';
  const highVal = Math.max(...candles.map(c => c.h));
  const lowVal = Math.min(...candles.map(c => c.l));
  const smaAll = state.showSma ? calcSma(fullCloses, 5) : null;
  const smaSeries = smaAll ? smaAll.slice(zWin.start, zWin.end) : null;
  const ema50All = calcEma(fullCloses, 50);
  const ema50Series = state.showEma50 ? ema50All.slice(zWin.start, zWin.end) : null;
  const sma180Series = state.showSma180 ? sma180 : null;
  const bbCalcFull = calcBollinger(fullCloses, 20, 2);
  const bbCalc = sliceBbWindow(bbCalcFull, zWin.start, zWin.end);
  const bbData = state.showBb ? bbCalc : null;
  const pivotsCalc = calcPivotLevels(candles);
  const pivotsData = state.showPivots ? pivotsCalc : null;
  const fibData = state.showFib ? calcFibLevels(candles) : null;
  const vwapFull = calcVwap(fullCandles);
  const vwapAll = vwapFull.slice(zWin.start, zWin.end);
  const vwapSeries = state.showVwap ? vwapAll : null;
  const levelKey = `M:${m.code}`;
  const customLevels = (state.priceLevels && state.priceLevels[levelKey]) || [];
  const pattern = detectCandlePattern(candles);
  const risk = calcRiskMetrics(candles);
  const rating = calcTechnicalRating(fullCloses, fullSma180, ema50All);
  const zoomedMacd = sliceMacdWindow(rating.macdObj, zWin.start, zWin.end);
  const zoomedRsiSeries = calcRsiSeries(fullCloses, 14).slice(zWin.start, zWin.end);
  const lastClose = closeVals[closeVals.length - 1] || m.indexValue;
  const lastSma180 = sma180[sma180.length - 1] || lastClose;
  const lastVwap = vwapAll[vwapAll.length - 1] || lastClose;
  const sma180DiffPct = lastSma180 > 0 ? ((lastClose - lastSma180) / lastSma180) * 100 : 0;
  const vwapDiffPct = lastVwap > 0 ? ((lastClose - lastVwap) / lastVwap) * 100 : 0;

  const sectorCounts = {};
  m.stocks.forEach(s => { sectorCounts[s.s] = (sectorCounts[s.s] || 0) + 1; });
  const sectorChips = Object.entries(sectorCounts).sort((a, b) => b[1] - a[1]);
  if (state.detailSectorFilter !== 'all' && !sectorCounts[state.detailSectorFilter]) {
    state.detailSectorFilter = 'all';
  }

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
          ${openBadgeHtml(m.hours, true)}
          ${statusBadgeHtml(m.liveStatus, m.sourceSymbol || '')}
        </div>
        <div class="muted" style="font-size:12px;margin-top:2px;">${m.exchange} · ${m.city}${m.sourceSymbol ? ` · Feed: ${m.sourceSymbol}` : ''}</div>
      </div>
      <div style="display:flex;gap:4px;flex-shrink:0;">
        <button id="btnPrevMarket" type="button" class="btn" title="Vorheriger Markt">‹</button>
        <button id="btnNextMarket" type="button" class="btn" title="Nächster Markt">›</button>
        <button id="btnAddToCompare" type="button" class="btn" title="In Vergleichschart">+</button>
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
      <div style="display:flex;align-items:center;gap:5px;">
        <button id="btnExportDetailPng" type="button" class="btn" style="padding:4px 7px;font-size:11.5px;" title="Chart als PNG-Bild speichern">📷 PNG</button>
        <div class="segmented">
          <button data-dtype="line" class="dtype-btn ${state.detailChartType === 'line' ? 'active' : ''}">Linie</button>
          <button data-dtype="candle" class="dtype-btn ${state.detailChartType === 'candle' ? 'active' : ''}">Kerzen</button>
          <button data-dtype="ha" class="dtype-btn ${state.detailChartType === 'ha' ? 'active' : ''}" title="Heikin-Ashi Trend-Kerzen">HA</button>
        </div>
      </div>
    </div>

    <div class="metric-box" style="padding:8px 10px;">
      ${renderTechGaugeHtml(rating)}
    </div>

    <div class="metric-box" style="padding:7px 10px;">
      ${render52wRangeHtml(m.dailyBaseline260, m.indexValue, fmtIndex)}
    </div>

    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">
      <div class="segmented tf-strip">
        ${DETAIL_TFS.map(tf => `<button data-dtf="${tf.id}" class="dtf-btn ${state.detailTf === tf.id ? 'active' : ''}">${tf.label}</button>`).join('')}
      </div>
      <div style="display:flex;gap:4px;flex-wrap:wrap;">
        <button id="btnToggleSma" type="button" class="pill ${state.showSma ? 'active' : ''}" style="padding:3px 6px;">SMA-5</button>
        <button id="btnToggleEma50" type="button" class="pill ema50-pill ${state.showEma50 ? 'active' : ''}" style="padding:3px 6px;">EMA-50</button>
        <button id="btnToggleSma180" type="button" class="pill sma180-pill ${state.showSma180 ? 'active' : ''}" style="padding:3px 6px;">SMA-180</button>
        <button id="btnToggleBb" type="button" class="pill bb-pill ${state.showBb ? 'active' : ''}" style="padding:3px 6px;">BB(20)</button>
        <button id="btnTogglePivots" type="button" class="pill pivots-pill ${state.showPivots ? 'active' : ''}" style="padding:3px 6px;">Pivots</button>
        <button id="btnToggleFib" type="button" class="pill fib-pill ${state.showFib ? 'active' : ''}" style="padding:3px 6px;">Fib</button>
        <button id="btnToggleVwap" type="button" class="pill vwap-pill ${state.showVwap ? 'active' : ''}" style="padding:3px 6px;">VWAP</button>
        <button id="btnToggleMacd" type="button" class="pill macd-pill ${state.showMacd ? 'active' : ''}" style="padding:3px 6px;">MACD</button>
        <button id="btnToggleRsi" type="button" class="pill rsi-pill ${state.showRsi ? 'active' : ''}" style="padding:3px 6px;">RSI</button>
        <button id="btnToggleDrawLevel" type="button" class="pill draw-pill ${state.drawMode ? 'active' : ''}" style="padding:3px 6px;" title="Klick in Chart setzt eigene Preislinie">✏️ Linie</button>
        ${customLevels.length ? `<button id="btnClearDetailLevels" type="button" class="btn" style="padding:2px 6px;font-size:11px;" title="Eigene Linien löschen">🗑 (${customLevels.length})</button>` : ''}
      </div>
    </div>

    <div class="tabular muted" style="font-size:11.5px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">
      <span>SMA-180: <strong style="color:${state.theme === 'dark' ? '#60a5fa' : '#2563eb'};">${fmtIndex(lastSma180)}</strong> (<span class="${pctClass(sma180DiffPct)}">${fmtPct(sma180DiffPct)}</span>)</span>
      ${state.showVwap ? `<span>VWAP: <strong style="color:${state.theme === 'dark' ? '#f472b6' : '#db2777'};">${fmtIndex(lastVwap)}</strong> (<span class="${pctClass(vwapDiffPct)}">${fmtPct(vwapDiffPct)}</span>)</span>` : ''}
      ${bbCalc ? `<span>BB: <strong style="color:${state.theme === 'dark' ? '#2dd4bf' : '#0d9488'};">${bbCalc.posLabel} (${fmtNum(bbCalc.pctB, 0)}%)</strong></span>` : ''}
      <span>RSI-14: <strong class="${rsiCls}">${fmtNum(rsi, 0)} (${rsiLabel})</strong></span>
      <span>H ${fmtIndex(highVal)} / T ${fmtIndex(lowVal)} (${fmtPct(periodPct)})</span>
      ${renderPatternBadgeHtml(pattern)}
    </div>

    <div class="chart-box" style="height:220px;">
      <canvas id="detailChartCanvas"></canvas>
      <div id="detailChartTooltip" class="chart-tooltip hidden tabular"></div>
    </div>

    <div id="detailZoomBar" class="chart-zoom-bar">
      <div style="display:flex;align-items:center;gap:4px;">
        <button id="btnDetailZoomIn" type="button" class="btn btn-xs" title="Chart hineinzoomen">🔍+</button>
        <button id="btnDetailZoomOut" type="button" class="btn btn-xs" title="Chart herauszoomen">🔍−</button>
        <button id="btnDetailZoomReset" type="button" class="btn btn-xs" title="Vollansicht zurücksetzen">100%</button>
      </div>
      <input id="detailPanSlider" type="range" min="0" max="0" value="0" class="zoom-pan-slider" aria-label="Markt-Chart verschieben" />
      <span id="detailZoomInfo" class="muted tabular" style="font-size:10.5px;"></span>
    </div>

    ${state.showMacd ? `
    <div id="detailMacdWrap" class="macd-box">
      <div id="detailMacdLabel" class="muted tabular" style="font-size:10.5px;padding:2px 6px;">MACD (12, 26, 9)</div>
      <canvas id="detailMacdCanvas"></canvas>
    </div>` : ''}

    ${state.showRsi ? `
    <div id="detailRsiWrap" class="rsi-box">
      <div id="detailRsiLabel" class="muted tabular" style="font-size:10.5px;padding:2px 6px;">RSI (14)</div>
      <canvas id="detailRsiCanvas"></canvas>
    </div>` : ''}

    <div class="risk-strip tabular">
      ${renderRiskStripHtml(risk, pivotsCalc, fmtIndex)}
    </div>

    <div class="detail-metrics">
      <div class="metric-box"><div class="kpi-label">Marktkapitalisierung</div><div class="tabular" style="font-weight:600;">${fmtMcapBn(m.mcapEurBn)}</div></div>
      <div class="metric-box"><div class="kpi-label">Ø KGV / KBV / Div.</div><div class="tabular" style="font-weight:600;">${fmtNum(m.pe, 1)} · <span class="${m.pb <= 1.2 ? 'pos' : ''}">${fmtNum(m.pb, 2)}×</span> · ${fmtNum(m.divYield, 1)}%</div></div>
      <div class="metric-box"><div class="kpi-label">Währung · Quellensteuer</div><div style="font-weight:600;">${fxNote} · QSt ${fmtNum(getWhtRate(m.code), 1)}%</div></div>
      <div class="metric-box"><div class="kpi-label">Handelszeit</div><div class="tabular" style="font-weight:600;">${m.hours}</div></div>
    </div>

    <p class="muted" style="margin:0;font-size:12.5px;">${state.lang === 'de' ? m.summaryDE : m.summaryEN}</p>

    <div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:12px;margin-bottom:6px;flex-wrap:wrap;">
        <strong>Alle ${m.stocks.length} Index-Aktien (${m.indexName})</strong>
        <span class="muted">${state.currencyMode === 'EUR' ? 'Kurse in EUR' : `Kurse in ${m.currency}`}${liveBadgeNote}</span>
      </div>
      <div id="detailSectorChips" class="tf-strip" style="gap:5px;margin-bottom:6px;">
        <button type="button" data-dsec="all" class="pill ${state.detailSectorFilter === 'all' ? 'active' : ''}" style="padding:3px 8px;font-size:11px;flex-shrink:0;">Alle (${m.stocks.length})</button>
        ${sectorChips.map(([sec, cnt]) => `<button type="button" data-dsec="${sec}" class="pill ${state.detailSectorFilter === sec ? 'active' : ''}" style="padding:3px 8px;font-size:11px;flex-shrink:0;">${sec} (${cnt})</button>`).join('')}
      </div>
      ${m.stocks.length > 8 ? `<input id="detailStockSearch" type="search" class="input" style="width:100%;margin-bottom:6px;padding:6px 9px;font-size:12.5px;" placeholder="Im ${m.indexName} filtern (Ticker, Name, Sektor)..." value="${state.detailStockFilter.replace(/"/g, '&quot;')}" />` : ''}
      <div id="detailStockList" class="stock-list"></div>
    </div>
  `;

  renderDetailStockRows(m);

  const secWrap = document.getElementById('detailSectorChips');
  if (secWrap) {
    secWrap.querySelectorAll('[data-dsec]').forEach(b => {
      b.onclick = () => {
        state.detailSectorFilter = b.dataset.dsec;
        secWrap.querySelectorAll('[data-dsec]').forEach(x => x.classList.toggle('active', x.dataset.dsec === state.detailSectorFilter));
        renderDetailStockRows(m);
      };
    });
  }

  const dSearch = document.getElementById('detailStockSearch');
  if (dSearch) {
    dSearch.oninput = (e) => {
      state.detailStockFilter = e.target.value;
      renderDetailStockRows(m);
    };
  }

  document.getElementById('btnPrevMarket').onclick = () => stepSelectedMarket(-1);
  document.getElementById('btnNextMarket').onclick = () => stepSelectedMarket(1);
  document.getElementById('btnExportDetailPng').onclick = () => {
    exportChartPng(
      document.getElementById('detailChartCanvas'),
      document.getElementById('detailMacdCanvas'),
      `${countryName(m)} · ${m.indexName} (${state.detailTf})`,
      `${fmtIndex(m.indexValue)} (${fmtPct(m.changePct)}) · SMA-180: ${fmtIndex(lastSma180)} · RSI-14: ${fmtNum(rsi, 0)}`
    );
  };
  document.getElementById('btnAddToCompare').onclick = () => {
    state.compareMode = 'indices';
    if (!state.compareCodes.includes(m.code)) {
      if (state.compareCodes.length >= 6) state.compareCodes.shift();
      state.compareCodes.push(m.code);
    }
    switchTab('compare');
  };
  document.getElementById('btnToggleSma').onclick = () => { state.showSma = !state.showSma; renderMarketDetail(); };
  document.getElementById('btnToggleEma50').onclick = () => { state.showEma50 = !state.showEma50; renderMarketDetail(); };
  document.getElementById('btnToggleSma180').onclick = () => { state.showSma180 = !state.showSma180; renderMarketDetail(); };
  document.getElementById('btnToggleBb').onclick = () => { state.showBb = !state.showBb; renderMarketDetail(); };
  document.getElementById('btnTogglePivots').onclick = () => { state.showPivots = !state.showPivots; renderMarketDetail(); };
  document.getElementById('btnToggleFib').onclick = () => { state.showFib = !state.showFib; renderMarketDetail(); };
  document.getElementById('btnToggleVwap').onclick = () => { state.showVwap = !state.showVwap; renderMarketDetail(); };
  document.getElementById('btnToggleMacd').onclick = () => { state.showMacd = !state.showMacd; renderMarketDetail(); };
  document.getElementById('btnToggleRsi').onclick = () => { state.showRsi = !state.showRsi; renderMarketDetail(); };
  document.getElementById('btnToggleDrawLevel').onclick = () => {
    state.drawMode = !state.drawMode;
    if (state.drawMode) showSwipeToast('Zeichenmodus aktiv: Auf Chart klicken für Preislinie');
    renderMarketDetail();
  };
  const clrDetailBtn = document.getElementById('btnClearDetailLevels');
  if (clrDetailBtn) {
    clrDetailBtn.onclick = () => {
      clearUserPriceLevels(levelKey);
      renderMarketDetail();
    };
  }
  pane.querySelectorAll('.dtype-btn').forEach(b => b.onclick = () => {
    state.detailChartType = b.dataset.dtype;
    renderMarketDetail();
  });
  pane.querySelectorAll('.dtf-btn').forEach(b => b.onclick = () => {
    state.detailTf = b.dataset.dtf;
    resetZoomState(state.detailZoom);
    if (state.detailTf === '15m' && state.detailChartType === 'line') state.detailChartType = 'candle';
    renderMarketDetail();
    fetchMarketChartIfLive(m.code, state.detailTf);
  });

  syncZoomControls(
    document.getElementById('detailPanSlider'),
    document.getElementById('detailZoomInfo'),
    fullCandles.length,
    state.detailZoom,
    renderMarketDetail
  );
  const btnDzi = document.getElementById('btnDetailZoomIn');
  const btnDzo = document.getElementById('btnDetailZoomOut');
  const btnDzr = document.getElementById('btnDetailZoomReset');
  if (btnDzi) btnDzi.onclick = () => stepZoom(state.detailZoom, fullCandles.length, 0.62, renderMarketDetail);
  if (btnDzo) btnDzo.onclick = () => stepZoom(state.detailZoom, fullCandles.length, 1.55, renderMarketDetail);
  if (btnDzr) btnDzr.onclick = () => { resetZoomState(state.detailZoom); renderMarketDetail(); };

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
    const chartOpts = { vwapSeries, levelKey, onLevelAdded: renderMarketDetail };
    if (state.detailChartType === 'candle' || state.detailChartType === 'ha') {
      const plotCandles = state.detailChartType === 'ha' ? calcHeikinAshi(candles) : candles;
      drawCandleChart(canvas, plotCandles, tip, m.indexName, state.detailTf, smaSeries, sma180Series, bbData, ema50Series, pivotsData, fibData, chartOpts);
    } else {
      drawDetailChart(canvas, closeVals, periodPct >= 0, tip, m.indexName, smaSeries, sma180Series, bbData, ema50Series, pivotsData, fibData, chartOpts);
    }
    if (state.showMacd && zoomedMacd) {
      drawMacdChart(document.getElementById('detailMacdCanvas'), zoomedMacd, document.getElementById('detailMacdLabel'));
    }
    if (state.showRsi) {
      drawRsiChart(document.getElementById('detailRsiCanvas'), zoomedRsiSeries, document.getElementById('detailRsiLabel'));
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

// Rotating EU-27 mid-/small-cap live discovery queries (continuously expands app stock universe)
const EU_AUTO_DISCOVERY_QUERIES = [
  'Krones', 'Rational AG', 'Jungheinrich', 'Wacker Chemie', 'Nordex', 'Sixt',
  'TAG Immobilien', 'Siltronic', 'Suedzucker', 'K+S AG', 'flatexDEGIRO', 'Hypoport',
  'Redcare Pharmacy', 'Vossloh', 'Jenoptik', 'Duerr', 'Verbio', 'TUI AG',
  'Rosenbauer', 'Polytec', 'UBM Development', 'Kapsch TrafficCom', 'S IMMO',
  'Trigano', 'Wendel', 'Eurazeo', 'Bollore', 'JCDecaux', 'SEB SA', 'Soitec', 'Rubis', 'Vicat',
  'Fugro', 'PostNL', 'Corbion', 'Eurocommercial', 'Wereldhave',
  'Marr', 'Tamburi', 'Intercos', 'D Amico', 'Brembo', 'Brunello Cucinelli',
  'PharmaMar', 'Solaria', 'Gestamp', 'Atresmedia', 'Tubacex',
  'Axfood', 'Indutrade', 'Addtech', 'Lifco', 'Lagercrantz', 'Loomis', 'Munters', 'Mycronic',
  'Ringkjobing Landbobank', 'Spar Nord', 'Matas', 'Per Aarsleff',
  'Budimex', 'Inter Cars', 'Benefit Systems', 'Develia', 'Cyfrowy Polsat',
  'KBC Ancora', 'Econocom', 'Mithra', 'Ontex',
  'Konecranes', 'Tokmanni', 'Uponor', 'Cargotec',
  'Fourlis', 'Intralot', 'Mota-Engil', 'Greenvolt', 'MedLife', 'Purcari'
];

let discoverRunning = false;

function normalizeSectorName(sec) {
  const s = String(sec || '').toLowerCase();
  if (s.includes('tech') || s.includes('soft') || s.includes('semi')) return 'Technologie';
  if (s.includes('finan') || s.includes('bank') || s.includes('insur')) return 'Finanzen';
  if (s.includes('health') || s.includes('pharma') || s.includes('bio') || s.includes('med')) return 'Gesundheit';
  if (s.includes('energ') || s.includes('oil') || s.includes('gas')) return 'Energie';
  if (s.includes('util') || s.includes('versorg')) return 'Versorger';
  if (s.includes('real') || s.includes('immob') || s.includes('prop')) return 'Immobilien';
  if (s.includes('comm') || s.includes('tele')) return 'Telekom';
  if (s.includes('basic') || s.includes('mat') || s.includes('chem') || s.includes('rohst')) return 'Rohstoffe';
  if (s.includes('cons') || s.includes('retail') || s.includes('auto') || s.includes('food')) return 'Konsum';
  if (s.includes('ind') || s.includes('aero') || s.includes('mach')) return 'Industrie';
  return sec || 'EU-Aktie';
}

function registerRemoteStock(item, shouldPersist = true) {
  if (!item || !item.ticker || !item.symbol || !(Number(item.p) > 0)) return null;
  const m = MARKET_BY_CODE[item.countryCode] || MARKET_BY_CODE['DE'];
  const id = `${m.code}:${item.ticker}`;
  const symUpper = String(item.symbol).toUpperCase();
  const bySym = ALL_STOCKS.find(s => (s.y || '').toUpperCase() === symUpper);
  const existing = STOCK_BY_ID[id] || bySym;
  if (existing) {
    existing.p = Number(item.p);
    existing.c = Number(item.c) || 0;
    existing.liveStatus = 'live';
    existing.sourceSymbol = item.symbol;
    if (Array.isArray(item.series1M) && item.series1M.length >= 4) {
      existing.history = item.series1M;
      existing.historyByTf['1M'] = item.series1M;
    }
    return existing;
  }

  const price = Number(item.p);
  const chg = Number(item.c) || 0;
  const baseSeries = Array.isArray(item.series1M) && item.series1M.length >= 4
    ? item.series1M
    : Array.from({ length: 24 }, () => price);
  const st = {
    id,
    t: item.ticker,
    y: item.symbol,
    n: item.name || item.ticker,
    s: normalizeSectorName(item.sector),
    p: price,
    c: chg,
    m: Number(item.m) > 0 ? Number(item.m) : 1.2,
    pe: Number(item.pe) > 0 ? Number(item.pe) : 14.5,
    pb: Number(item.pb) > 0 ? Number(item.pb) : 1.55,
    d: Number(item.d) >= 0 ? Number(item.d) : 2.1,
    marketCode: m.code,
    currency: item.currency || m.currency,
    liveStatus: item.liveStatus || 'live',
    sourceSymbol: item.symbol,
    liveUpdatedAt: new Date().toISOString(),
    basePrice: price / (1 + chg / 100),
    dailyBaseline260: baseSeries,
    history: baseSeries,
    historyByTf: { '15m': baseSeries, '1D': baseSeries, '1W': baseSeries, '1M': baseSeries, '3M': baseSeries, '1Y': baseSeries },
    candles: {},
    sma180: {},
    isDiscovered: true
  };
  STOCK_BY_ID[id] = st;
  ALL_STOCKS.push(st);
  if (m && !m.stocks.some(x => x.id === id)) {
    m.stocks.push(st);
  }

  if (shouldPersist) {
    if (!Array.isArray(state.customStocks)) state.customStocks = [];
    if (!state.customStocks.some(c => (c.symbol || '').toUpperCase() === symUpper)) {
      state.customStocks.push({
        symbol: item.symbol,
        ticker: item.ticker,
        name: st.n,
        sector: st.s,
        countryCode: m.code,
        currency: st.currency,
        p: st.p,
        c: st.c
      });
      if (state.customStocks.length > 250) state.customStocks.shift();
      persist();
    }
  }

  const stockBadge = document.getElementById('badgeStockTotal');
  if (stockBadge) stockBadge.textContent = String(ALL_STOCKS.length);
  return st;
}

function restoreCustomStocks() {
  if (!Array.isArray(state.customStocks) || !state.customStocks.length) return;
  state.customStocks.forEach(item => {
    registerRemoteStock({ ...item, liveStatus: 'reference' }, false);
  });
}

function updateAutoDiscoverUi() {
  const btn = document.getElementById('btnAutoDiscoverToggle');
  if (!btn) return;
  const added = Array.isArray(state.customStocks) ? state.customStocks.length : 0;
  btn.classList.toggle('active', !!state.autoDiscoverStocks);
  btn.textContent = state.autoDiscoverStocks
    ? `🔄 Auto-Zuwachs: AN${added ? ` (+${added})` : ''}`
    : `⏸ Auto-Zuwachs: AUS${added ? ` (+${added})` : ''}`;
}

async function discoverNewEuStocksBatch(maxQueries = 2, notify = false) {
  if (discoverRunning || !state.liveConnected) {
    if (notify && !state.liveConnected) showSwipeToast('Offline — Live-Zuwachs wartet auf Verbindung');
    return 0;
  }
  discoverRunning = true;
  const moreBtn = document.getElementById('btnDiscoverMoreStocks');
  if (moreBtn && notify) moreBtn.textContent = '⏳ Suche neue EU-Aktien…';

  let addedCount = 0;
  try {
    const existingSyms = new Set(ALL_STOCKS.map(s => (s.y || '').toUpperCase()).filter(Boolean));
    for (let i = 0; i < maxQueries; i++) {
      const idx = state.discoverCursor % EU_AUTO_DISCOVERY_QUERIES.length;
      state.discoverCursor = (state.discoverCursor + 1) % EU_AUTO_DISCOVERY_QUERIES.length;
      const query = EU_AUTO_DISCOVERY_QUERIES[idx];
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { cache: 'no-store' });
        if (!res.ok) continue;
        const data = await res.json();
        const items = Array.isArray(data.results) ? data.results : [];
        for (const item of items) {
          const sym = (item.symbol || '').toUpperCase();
          if (!sym || existingSyms.has(sym)) continue;
          const st = registerRemoteStock(item, true);
          if (st) {
            existingSyms.add(sym);
            addedCount++;
          }
        }
      } catch {}
    }
    persist();
  } finally {
    discoverRunning = false;
    if (moreBtn) moreBtn.textContent = '➕ Mehr EU-Aktien';
    updateAutoDiscoverUi();
    if (addedCount > 0) {
      initScreenerDropdowns();
      updateScreenerLiveBadge();
      renderSummary();
      if (state.activeTab === 'screener') renderScreener();
      if (state.activeTab === 'markets') { renderMarketsList(); renderMarketDetail(); }
      showSwipeToast(`+${addedCount} neue EU-Aktien live hinzugefügt (${ALL_STOCKS.length} gesamt) ✓`);
    } else if (notify) {
      showSwipeToast('Aktuelle Runde bereits im Katalog — klicke erneut für nächste EU-Werte');
    }
  }
  return addedCount;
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

let lastScreenerList = [];
function exportScreenerCsv() {
  const rows = lastScreenerList.length ? lastScreenerList : ALL_STOCKS;
  const header = ['Ticker', 'Name', 'Land', 'Index', 'Sektor', 'Währung', 'Kurs', 'Tag_%', 'KGV', 'KBV', 'Graham_KGVxKBV', 'EU_Score', 'Div_%', 'Marktkap_MrdEUR'];
  const lines = [header.join(';')];
  rows.forEach(st => {
    const m = MARKET_BY_CODE[st.marketCode];
    const qs = calcQualityScore(st).score;
    lines.push([
      st.t, `"${st.n}"`, m ? m.nameDE : st.marketCode, m ? m.indexName : '', st.s, st.currency,
      st.p.toFixed(3), st.c.toFixed(2), st.pe.toFixed(1), st.pb.toFixed(2), (st.pe * st.pb).toFixed(1), qs, st.d.toFixed(1), st.m.toFixed(2)
    ].join(';'));
  });
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `euroboerse27-screener-${rows.length}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showSwipeToast(`${rows.length} Aktien als CSV exportiert ✓`);
}

function drawScreenerScatterPlot(list) {
  const card = document.getElementById('screenerScatterCard');
  const canvas = document.getElementById('screenerScatterCanvas');
  const tip = document.getElementById('screenerScatterTooltip');
  const hint = document.getElementById('screenerScatterHint');
  if (!card || !canvas) return;
  card.classList.toggle('hidden', !state.showScatter);
  if (!state.showScatter) return;

  document.querySelectorAll('.sc-mode-btn').forEach(b => b.classList.toggle('active', b.dataset.scmode === state.scatterMode));
  if (hint) {
    hint.textContent = state.scatterMode === 'graham'
      ? 'Gestrichelte Kurve: Graham-Limit (KGV × KBV = 22,5)'
      : 'Gestrichelt: Sweet-Spot (EU-Score ≥ 75 & Div ≥ 4%)';
  }

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const w = rect.width, h = rect.height;
  const padL = 38, padR = 16, padT = 12, padB = 26;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const isGraham = state.scatterMode === 'graham';
  const maxX = isGraham ? 40 : 100;
  const maxY = isGraham ? 7.5 : 11;
  const xOf = (v) => padL + (Math.max(0, Math.min(maxX, v)) / maxX) * plotW;
  const yOf = (v) => padT + plotH - (Math.max(0, Math.min(maxY, v)) / maxY) * plotH;

  const borderClr = cssVar('--border') || '#cbd5e1';
  const mutedClr = cssVar('--muted') || '#64748b';
  const successClr = cssVar('--success') || '#16a34a';
  const primaryClr = cssVar('--primary') || '#2563eb';
  const errorClr = cssVar('--error') || '#dc2626';

  const pts = list.slice(0, 300).map(st => {
    const qs = calcQualityScore(st);
    const xVal = isGraham ? Math.min(maxX, Math.max(0.5, st.pe || 12)) : qs.score;
    const yVal = isGraham ? Math.min(maxY, Math.max(0.1, st.pb || 1)) : Math.min(maxY, Math.max(0, st.d || 0));
    return {
      st,
      qs,
      x: xOf(xVal),
      y: yOf(yVal),
      r: Math.max(3.2, Math.min(8.5, 3 + Math.log10(Math.max(0.2, st.m || 1)) * 2)),
      clr: qs.score >= 75 ? successClr : qs.score >= 50 ? primaryClr : errorClr
    };
  });

  function render(hoverPt = null) {
    ctx.clearRect(0, 0, w, h);
    ctx.font = '10.5px sans-serif';
    ctx.fillStyle = mutedClr;
    ctx.strokeStyle = borderClr;
    ctx.lineWidth = 0.7;

    // Grid
    for (let i = 0; i <= 4; i++) {
      const gx = padL + (i / 4) * plotW;
      const gy = padT + (i / 4) * plotH;
      ctx.beginPath();
      ctx.moveTo(gx, padT); ctx.lineTo(gx, padT + plotH);
      ctx.moveTo(padL, gy); ctx.lineTo(padL + plotW, gy);
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText(fmtNum((i / 4) * maxX, 0), gx, padT + plotH + 5);
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(fmtNum(maxY - (i / 4) * maxY, isGraham ? 1 : 0), padL - 5, gy);
    }

    ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
    ctx.fillText(isGraham ? 'KGV →' : 'EU-Score →', padL + plotW, padT + plotH - 4);
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText(isGraham ? 'KBV ↑' : 'Div % ↑', padL + 4, padT + 2);

    // Reference frontier (Graham hyperbola or Quality sweet-spot)
    ctx.save();
    ctx.strokeStyle = successClr;
    ctx.lineWidth = 1.35;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    if (isGraham) {
      let started = false;
      for (let pe = 2.5; pe <= maxX; pe += 0.5) {
        const pb = 22.5 / pe;
        if (pb > maxY) continue;
        const px = xOf(pe), py = yOf(pb);
        if (!started) { ctx.moveTo(px, py); started = true; }
        else ctx.lineTo(px, py);
      }
    } else {
      const x75 = xOf(75), y4 = yOf(4);
      ctx.moveTo(x75, padT); ctx.lineTo(x75, padT + plotH);
      ctx.moveTo(padL, y4); ctx.lineTo(padL + plotW, y4);
    }
    ctx.stroke();
    ctx.restore();

    pts.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.clr;
      ctx.globalAlpha = hoverPt && hoverPt === p ? 1 : 0.72;
      ctx.fill();
      if (hoverPt && hoverPt === p) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = cssVar('--fg') || '#0f172a';
        ctx.stroke();
      }
    });
    ctx.globalAlpha = 1;
  }

  const findNearest = (clientX, clientY) => {
    const r = canvas.getBoundingClientRect();
    const mx = clientX - r.left, my = clientY - r.top;
    let best = null, bestDist = 18 * 18;
    for (const p of pts) {
      const d2 = (p.x - mx) ** 2 + (p.y - my) ** 2;
      if (d2 < bestDist) { bestDist = d2; best = p; }
    }
    return best;
  };

  render();
  canvas.onmousemove = (e) => {
    const hit = findNearest(e.clientX, e.clientY);
    canvas.style.cursor = hit ? 'pointer' : 'default';
    render(hit);
    if (tip) {
      if (hit) {
        const m = MARKET_BY_CODE[hit.st.marketCode];
        tip.innerHTML = `<strong>${m ? m.flag : ''} ${hit.st.t}</strong> (${hit.st.n})<br/>Score <strong>${hit.qs.score}</strong> · KGV ${fmtNum(hit.st.pe, 1)} · KBV ${fmtNum(hit.st.pb, 2)}× · Div ${fmtNum(hit.st.d, 1)}%`;
        tip.classList.remove('hidden');
      } else {
        tip.classList.add('hidden');
      }
    }
  };
  canvas.onmouseleave = () => {
    render(null);
    if (tip) tip.classList.add('hidden');
  };
  canvas.onclick = (e) => {
    const hit = findNearest(e.clientX, e.clientY);
    if (hit) openStockModal(hit.st.id);
  };
}

let screenerSparkObserver = null;
function observeScreenerSparklines() {
  const canvases = document.querySelectorAll('#screenerTableBody canvas[data-sspark]');
  if (!canvases.length) return;
  const drawOne = (c) => {
    if (c.dataset.drawn) return;
    c.dataset.drawn = '1';
    const st = STOCK_BY_ID[c.dataset.sspark];
    if (st) drawSparkline(c, st.history || [st.p, st.p], st.c >= 0);
  };
  if (typeof IntersectionObserver !== 'undefined') {
    if (screenerSparkObserver) screenerSparkObserver.disconnect();
    screenerSparkObserver = new IntersectionObserver((entries) => {
      entries.forEach(ent => {
        if (ent.isIntersecting) {
          drawOne(ent.target);
          screenerSparkObserver.unobserve(ent.target);
        }
      });
    }, { rootMargin: '120px' });
    canvases.forEach(c => screenerSparkObserver.observe(c));
  } else {
    canvases.forEach(drawOne);
  }
}

function renderScreener() {
  renderScreenerIndexChips();
  updateScreenerLiveBadge();
  const q = state.screenerSearch.trim().toLowerCase();
  const baseList = ALL_STOCKS.filter(st => {
    const m = MARKET_BY_CODE[st.marketCode];
    if (state.screenerCountry !== 'all' && st.marketCode !== state.screenerCountry) return false;
    if (state.screenerSector !== 'all' && st.s !== state.screenerSector) return false;
    if (state.screenerTier === 'top_score' && calcQualityScore(st).score < 75) return false;
    if (state.screenerTier === 'graham' && !(st.pe > 0 && st.pb > 0 && st.pe * st.pb <= 22.5)) return false;
    if (state.screenerTier === 'under_book' && !(st.pb > 0 && st.pb < 1.2)) return false;
    if (state.screenerTier === 'high_div' && !(st.d >= 5.0)) return false;
    if (state.screenerTier === 'watchlist' && !state.watchlist.includes(st.id)) return false;
    if (state.screenerTier === 'has_note' && !(state.notes && state.notes[st.id] && state.notes[st.id].trim())) return false;
    if (state.screenerTier === 'small' && m.tier !== 'small') return false;
    if (state.screenerTier === 'cee_baltic' && m.region !== 'cee' && m.region !== 'baltic') return false;
    if (q && !`${st.t} ${st.n} ${st.s} ${m.nameDE} ${m.nameEN} ${m.indexName} ${m.exchange}`.toLowerCase().includes(q)) return false;
    return true;
  });

  // Compute Signal Radar counts on current universe
  const sigCounts = { golden_cross: 0, sma180_break: 0, rsi_oversold: 0, breakout_52w: 0, deep_value_div: 0 };
  let totalWithSignal = 0;
  baseList.forEach(st => {
    const sigs = detectStockSignals(st);
    if (sigs.length) totalWithSignal++;
    sigs.forEach(s => { if (sigCounts[s.key] !== undefined) sigCounts[s.key]++; });
  });

  const sigLabels = {
    all: `Alle`,
    golden_cross: `📈 Golden Cross (${sigCounts.golden_cross})`,
    sma180_break: `🚀 SMA-180 Break (${sigCounts.sma180_break})`,
    rsi_oversold: `🟢 RSI ≤ 32 (${sigCounts.rsi_oversold})`,
    breakout_52w: `🔥 52W-Hoch (${sigCounts.breakout_52w})`,
    deep_value_div: `💎 Value+Div (${sigCounts.deep_value_div})`
  };
  document.querySelectorAll('.sig-filter-btn').forEach(b => {
    const k = b.dataset.signal;
    b.classList.toggle('active', k === state.screenerSignal);
    if (sigLabels[k]) b.textContent = sigLabels[k];
  });
  const sigSumEl = document.getElementById('screenerSignalSummary');
  if (sigSumEl) {
    sigSumEl.textContent = `${totalWithSignal} Titel mit aktivem Setup`;
  }

  const list = state.screenerSignal === 'all'
    ? baseList
    : baseList.filter(st => detectStockSignals(st).some(s => s.key === state.screenerSignal));

  list.sort((a, b) => {
    if (state.screenerSort === 'chg_desc') return b.c - a.c;
    if (state.screenerSort === 'chg_asc') return a.c - b.c;
    if (state.screenerSort === 'pb_asc') return a.pb - b.pb;
    if (state.screenerSort === 'pb_desc') return b.pb - a.pb;
    if (state.screenerSort === 'graham_asc') return (a.pe * a.pb) - (b.pe * b.pb);
    if (state.screenerSort === 'div_desc') return b.d - a.d;
    if (state.screenerSort === 'div_asc') return a.d - b.d;
    if (state.screenerSort === 'score_desc') return calcQualityScore(b).score - calcQualityScore(a).score;
    if (state.screenerSort === 'score_asc') return calcQualityScore(a).score - calcQualityScore(b).score;
    if (state.screenerSort === 'pe_asc') return a.pe - b.pe;
    if (state.screenerSort === 'pe_desc') return b.pe - a.pe;
    if (state.screenerSort === 'mcap_asc') return a.m - b.m;
    return b.m - a.m;
  });
  lastScreenerList = list;

  // Sync sortable column header indicators
  document.querySelectorAll('.th-sort-btn').forEach(btn => {
    const key = btn.dataset.ssort;
    const isAsc = state.screenerSort === `${key}_asc`;
    const isDesc = state.screenerSort === `${key}_desc`;
    btn.classList.toggle('active', isAsc || isDesc);
    const ind = btn.querySelector('.sort-ind');
    if (ind) ind.textContent = isAsc ? '▲' : isDesc ? '▼' : '';
  });

  const scatterBtn = document.getElementById('btnToggleScatter');
  if (scatterBtn) scatterBtn.classList.toggle('btn-primary', state.showScatter);

  // If user searched and matched local stocks aren't live yet, auto-load their markets live
  if (q && state.liveConnected && list.length > 0 && list.length <= 45) {
    const needCodes = [...new Set(list.filter(s => s.y && s.liveStatus !== 'live' && !loadedMarketConstituents.has(s.marketCode)).map(s => s.marketCode))].slice(0, 3);
    needCodes.forEach(c => fetchMarketConstituentsIfLive(c));
  }

  document.querySelectorAll('.stier-btn').forEach(b => b.classList.toggle('active', b.dataset.stier === state.screenerTier));
  document.getElementById('screenerCount').textContent = `${list.length} / ${ALL_STOCKS.length} Index-Aktien`;
  const medEl = document.getElementById('screenerMedianStats');
  if (medEl) {
    const src = list.length ? list : ALL_STOCKS;
    const mPe = calcMedian(src.map(x => x.pe));
    const mPb = calcMedian(src.map(x => x.pb));
    const mDiv = calcMedian(src.map(x => x.d));
    medEl.innerHTML = `Median: KGV <strong>${fmtNum(mPe, 1)}</strong> · KBV <strong>${fmtNum(mPb, 2)}×</strong> · Div <strong>${fmtNum(mDiv, 1)}%</strong>`;
  }
  document.getElementById('screenerTableBody').innerHTML = list.map(st => {
    const m = MARKET_BY_CODE[st.marketCode];
    const watched = state.watchlist.includes(st.id);
    const hasNote = !!(state.notes && state.notes[st.id] && state.notes[st.id].trim());
    const qs = calcQualityScore(st);
    const sigs = detectStockSignals(st);
    const sigHtml = sigs.length ? `<div style="display:flex;flex-wrap:wrap;gap:3px;margin-top:3px;">${renderSignalPillsHtml(sigs, 2)}</div>` : '';
    return `
      <tr>
        <td>
          <button type="button" data-open-stock="${st.id}" class="stock-row-btn">
            <strong>${st.t}</strong> <span class="score-badge ${qs.cls}" title="EU-Score: ${qs.label}">${qs.score}</span> ${hasNote ? '<span title="Eigene Handelsnotiz">📝</span> ' : ''}${statusBadgeHtml(st.liveStatus, st.sourceSymbol || '')}
            <div class="muted" style="font-size:12px;">${st.n}</div>
            ${sigHtml}
          </button>
        </td>
        <td>${m.flag} ${countryName(m)}<div class="muted" style="font-size:11.5px;">${m.indexName} · ${m.currency}</div></td>
        <td>${st.s}</td>
        <td><canvas data-sspark="${st.id}" class="spark-inline"></canvas></td>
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
  }).join('') || `<tr><td colspan="11" class="muted" style="text-align:center;padding:18px;">Kein Leitindex-Treffer für diesen Filter${state.screenerSearch ? ` („${state.screenerSearch}“)` : ''}.</td></tr>`;

  document.querySelectorAll('#screenerTableBody [data-open-stock]').forEach(b => b.onclick = () => openStockModal(b.dataset.openStock));
  document.querySelectorAll('#screenerTableBody [data-toggle-watch]').forEach(b => b.onclick = () => toggleWatchlist(b.dataset.toggleWatch));
  renderScreenerRemoteBox();
  requestAnimationFrame(() => {
    observeScreenerSparklines();
    drawScreenerScatterPlot(list);
  });
}

function renderCompareStockHits() {
  const hitsEl = document.getElementById('compareStockHits');
  const inp = document.getElementById('compareStockSearch');
  if (!hitsEl || !inp) return;
  const q = inp.value.trim().toLowerCase();
  const matches = (q
    ? ALL_STOCKS.filter(st => {
        const m = MARKET_BY_CODE[st.marketCode];
        return `${st.t} ${st.n} ${st.s} ${m ? m.nameDE : ''} ${m ? m.indexName : ''}`.toLowerCase().includes(q);
      })
    : ALL_STOCKS.filter(st => ['AT:EBS', 'DE:SAP', 'NL:ASML', 'HU:OTP', 'RO:H2O', 'PL:PKO', 'DE:RHM', 'FR:MC', 'AT:OMV', 'SI:KRKG', 'DK:NOVO-B', 'IT:UCG'].includes(st.id))
  ).slice(0, 14);

  hitsEl.innerHTML = matches.map(st => {
    const m = MARKET_BY_CODE[st.marketCode];
    const active = state.compareStockIds.includes(st.id);
    return `<button type="button" data-pick-cstock="${st.id}" class="btn ${active ? 'btn-primary' : ''}" style="font-size:11.5px;padding:4px 8px;">${m ? m.flag : ''} ${st.t} · ${st.n.split(' ')[0]}</button>`;
  }).join('') || `<span class="muted" style="font-size:12px;">Keine Aktie für „${inp.value}“ gefunden.</span>`;

  hitsEl.querySelectorAll('[data-pick-cstock]').forEach(b => b.onclick = () => {
    const id = b.dataset.pickCstock;
    if (state.compareStockIds.includes(id)) {
      if (state.compareStockIds.length > 1) state.compareStockIds = state.compareStockIds.filter(x => x !== id);
    } else {
      if (state.compareStockIds.length >= 6) state.compareStockIds.shift();
      state.compareStockIds.push(id);
    }
    renderCompareView();
  });
}

function renderCompareView() {
  const palette = getChartPalette();
  const isStocks = state.compareMode === 'stocks';
  document.querySelectorAll('.cmp-mode-btn').forEach(b => b.classList.toggle('active', b.dataset.cmpmode === state.compareMode));
  document.querySelectorAll('.ctf-btn').forEach(b => b.classList.toggle('active', b.dataset.ctf === state.compareTf));

  const idxPresets = document.getElementById('compareIndexPresets');
  const idxPicker = document.getElementById('comparePicker');
  const stockCtrls = document.getElementById('compareStockControls');
  if (idxPresets) idxPresets.classList.toggle('hidden', isStocks);
  if (idxPicker) idxPicker.classList.toggle('hidden', isStocks);
  if (stockCtrls) stockCtrls.classList.toggle('hidden', !isStocks);

  if (isStocks) {
    document.getElementById('compareChips').innerHTML = state.compareStockIds.map((id, idx) => {
      const st = STOCK_BY_ID[id];
      if (!st) return '';
      const m = MARKET_BY_CODE[st.marketCode];
      const raw = getStockCompareSeries(st, state.compareTf);
      const chg = raw.length >= 2 && raw[0] ? ((raw[raw.length - 1] - raw[0]) / raw[0]) * 100 : st.c;
      return `
        <span class="btn" style="cursor:default;">
          <span style="width:9px;height:9px;border-radius:50%;background:${palette[idx % palette.length]};display:inline-block;"></span>
          <strong>${m ? m.flag : ''} ${st.t}</strong>
          <span class="muted" style="font-size:11.5px;">${st.n.split(' ')[0]}</span>
          <span class="tabular ${pctClass(chg)}">${fmtPct(chg)}</span>
          <button type="button" data-rm-cstock="${id}" style="border:none;background:none;color:var(--muted);cursor:pointer;padding:0 2px;">✕</button>
        </span>`;
    }).join('');

    document.querySelectorAll('[data-rm-cstock]').forEach(b => b.onclick = () => {
      if (state.compareStockIds.length > 1) {
        state.compareStockIds = state.compareStockIds.filter(x => x !== b.dataset.rmCstock);
        renderCompareView();
      }
    });
    renderCompareStockHits();
    state.compareStockIds.forEach(id => fetchStockChartIfLive(id, state.compareTf));
  } else {
    document.getElementById('compareChips').innerHTML = state.compareCodes.map((code, idx) => {
      const m = MARKET_BY_CODE[code];
      const liveCandles = m.candles && m.candles[state.compareTf];
      const raw = (Array.isArray(liveCandles) && liveCandles.length >= 3)
        ? liveCandles.map(c => c.c)
        : (m.history[state.compareTf] || m.history['YTD']);
      const chg = raw.length >= 2 && raw[0] ? ((raw[raw.length - 1] - raw[0]) / raw[0]) * 100 : m.changePct;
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
  }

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

function exportStateJson() {
  const backup = {
    app: 'EuroBoerse27',
    version: '2.3.0',
    exportedAt: new Date().toISOString(),
    portfolio: state.portfolio,
    watchlist: state.watchlist,
    alerts: state.alerts,
    orders: state.orders,
    monthlyDivGoalEur: state.monthlyDivGoalEur,
    notes: state.notes,
    priceLevels: state.priceLevels,
    tradeLog: state.tradeLog,
    customStocks: state.customStocks
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `euroboerse27-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showSwipeToast('Backup gespeichert ✓');
}

function importStateJson(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result || '{}'));
      if (Array.isArray(data.portfolio)) state.portfolio = data.portfolio;
      if (Array.isArray(data.watchlist)) state.watchlist = data.watchlist;
      if (Array.isArray(data.alerts)) state.alerts = data.alerts;
      if (Array.isArray(data.orders)) state.orders = data.orders;
      if (Number.isFinite(data.monthlyDivGoalEur) && data.monthlyDivGoalEur > 0) state.monthlyDivGoalEur = data.monthlyDivGoalEur;
      if (data.notes && typeof data.notes === 'object') state.notes = data.notes;
      if (data.priceLevels && typeof data.priceLevels === 'object') state.priceLevels = data.priceLevels;
      if (Array.isArray(data.tradeLog)) state.tradeLog = data.tradeLog;
      if (Array.isArray(data.customStocks)) {
        state.customStocks = data.customStocks;
        restoreCustomStocks();
        initScreenerDropdowns();
      }
      persist();
      checkPendingOrders(false);
      checkAlerts();
      updateAutoDiscoverUi();
      refreshAll();
      showSwipeToast('Backup importiert ✓');
    } catch {
      showSwipeToast('Ungültige JSON-Datei');
    }
  };
  reader.readAsText(file);
}

let editingPosId = null;

function resampleSeries(arr, targetLen) {
  if (!Array.isArray(arr) || !arr.length) return new Array(targetLen).fill(0);
  if (arr.length === targetLen) return arr;
  const out = [];
  for (let i = 0; i < targetLen; i++) {
    const idx = Math.round((i / Math.max(1, targetLen - 1)) * (arr.length - 1));
    out.push(arr[idx]);
  }
  return out;
}

function renderPortfolioEquityChart(totalEur) {
  const canvas = document.getElementById('portEquityCanvas');
  const tip = document.getElementById('portEquityTooltip');
  const sumEl = document.getElementById('portEquitySummary');
  const benchSel = document.getElementById('portBenchSelect');
  if (!canvas || !sumEl) return;

  document.querySelectorAll('.ptf-btn').forEach(b => b.classList.toggle('active', b.dataset.ptf === state.portTf));
  if (benchSel) benchSel.value = state.portBench;

  const valid = state.portfolio.map(pos => ({ pos, st: STOCK_BY_ID[pos.id] })).filter(x => x.st);
  if (!valid.length || totalEur <= 0) {
    const ctx = canvas.getContext('2d');
    ctx && ctx.clearRect(0, 0, canvas.width, canvas.height);
    sumEl.innerHTML = `<span class="muted">Mindestens 1 Depot-Position für Backtest-Verlauf nötig.</span>`;
    return;
  }

  const tf = state.portTf || '1M';
  const ptsCount = tf === '1Y' ? 120 : tf === '3M' ? 65 : 24;
  const depotSeries = new Array(ptsCount).fill(0);
  valid.forEach(({ pos, st }) => {
    const raw = getStockCompareSeries(st, tf);
    const resampled = resampleSeries(raw, ptsCount);
    const curVal = resampled[resampled.length - 1] || st.p || 1;
    const scaleToNow = curVal > 0 ? st.p / curVal : 1;
    for (let i = 0; i < ptsCount; i++) {
      depotSeries[i] += toEur(resampled[i] * scaleToNow * pos.qty, st.currency);
    }
  });

  // Benchmark series normalized to depot starting EUR value
  let benchSeries = null;
  let benchLabel = '';
  if (state.portBench && state.portBench !== 'NONE') {
    let rawBench = null;
    if (state.portBench === 'EU27') {
      benchLabel = 'EU-27 Ø';
      rawBench = new Array(ptsCount).fill(0);
      MARKETS.forEach(m => {
        const s = resampleSeries((m.candles && m.candles[tf] ? m.candles[tf].map(c => c.c) : null) || m.history[tf] || m.history['1M'], ptsCount);
        const base = s[0] || 1;
        for (let i = 0; i < ptsCount; i++) rawBench[i] += (s[i] / base) * 100 / MARKETS.length;
      });
    } else {
      const bm = MARKET_BY_CODE[state.portBench];
      if (bm) {
        benchLabel = bm.indexName;
        const raw = (bm.candles && bm.candles[tf] ? bm.candles[tf].map(c => c.c) : null) || bm.history[tf] || bm.history['1M'];
        rawBench = resampleSeries(raw, ptsCount);
      }
    }
    if (rawBench && rawBench.length === ptsCount && rawBench[0] > 0 && depotSeries[0] > 0) {
      const ratio = depotSeries[0] / rawBench[0];
      benchSeries = rawBench.map(v => v * ratio);
    }
  }

  const startVal = depotSeries[0] || totalEur;
  const endVal = depotSeries[depotSeries.length - 1] || totalEur;
  const depotRet = startVal > 0 ? ((endVal - startVal) / startVal) * 100 : 0;
  const benchRet = benchSeries && benchSeries[0] > 0 ? ((benchSeries[benchSeries.length - 1] - benchSeries[0]) / benchSeries[0]) * 100 : null;
  const alpha = benchRet !== null ? depotRet - benchRet : null;

  sumEl.innerHTML = `
    <span>Depot (${tf}): <strong class="${pctClass(depotRet)}">${fmtPct(depotRet)}</strong> (€${fmtNum(startVal, 0)} → €${fmtNum(endVal, 0)})</span>
    ${benchRet !== null
      ? `<span>${benchLabel}: <strong class="${pctClass(benchRet)}">${fmtPct(benchRet)}</strong> · Alpha: <strong class="${pctClass(alpha)}">${alpha >= 0 ? '+' : ''}${fmtNum(alpha, 1)} Pp.</strong></span>`
      : `<span class="muted">Benchmark deaktiviert</span>`}`;

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  canvas.width = Math.round(rect.width * dpr);
  canvas.height = Math.round(rect.height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const w = rect.width, h = rect.height;
  const padL = 8, padR = 54, padT = 10, padB = 14;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const all = benchSeries ? [...depotSeries, ...benchSeries] : [...depotSeries];
  const min = Math.min(...all), max = Math.max(...all), span = max - min || 1;
  const yOf = (v) => padT + plotH - ((v - min) / span) * plotH;
  const xOf = (i) => padL + (i / Math.max(1, ptsCount - 1)) * plotW;

  const lineClr = depotRet >= 0 ? (cssVar('--success') || '#16a34a') : (cssVar('--error') || '#dc2626');
  const benchClr = cssVar('--warning') || '#d97706';
  const borderClr = cssVar('--border') || '#cbd5e1';
  const mutedClr = cssVar('--muted') || '#64748b';

  function render(hoverIdx = -1) {
    ctx.clearRect(0, 0, w, h);
    ctx.font = '10.5px sans-serif';
    ctx.fillStyle = mutedClr;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    for (let g = 0; g <= 2; g++) {
      const y = padT + (g / 2) * plotH;
      const val = max - (g / 2) * span;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.strokeStyle = borderClr;
      ctx.lineWidth = 0.7;
      ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillText(`€${fmtNum(val, 0)}`, padL + plotW + 5, y);
    }

    if (benchSeries) {
      ctx.beginPath();
      benchSeries.forEach((v, i) => i === 0 ? ctx.moveTo(xOf(i), yOf(v)) : ctx.lineTo(xOf(i), yOf(v)));
      ctx.strokeStyle = benchClr;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.beginPath();
    depotSeries.forEach((v, i) => i === 0 ? ctx.moveTo(xOf(i), yOf(v)) : ctx.lineTo(xOf(i), yOf(v)));
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.lineTo(padL, padT + plotH);
    ctx.closePath();
    ctx.fillStyle = lineClr;
    ctx.globalAlpha = 0.11;
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.beginPath();
    depotSeries.forEach((v, i) => i === 0 ? ctx.moveTo(xOf(i), yOf(v)) : ctx.lineTo(xOf(i), yOf(v)));
    ctx.strokeStyle = lineClr;
    ctx.lineWidth = 2;
    ctx.stroke();

    if (hoverIdx >= 0 && hoverIdx < ptsCount) {
      const hx = xOf(hoverIdx), hy = yOf(depotSeries[hoverIdx]);
      ctx.beginPath();
      ctx.moveTo(hx, padT);
      ctx.lineTo(hx, padT + plotH);
      ctx.strokeStyle = mutedClr;
      ctx.lineWidth = 0.9;
      ctx.setLineDash([2, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(hx, hy, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = lineClr;
      ctx.fill();
    }
  }

  render();
  attachPointerScrub(
    canvas, padL, plotW, ptsCount,
    (idx) => {
      render(idx);
      if (tip) {
        const dv = depotSeries[idx];
        const dr = startVal > 0 ? ((dv - startVal) / startVal) * 100 : 0;
        let bTxt = '';
        if (benchSeries) {
          const bv = benchSeries[idx];
          const br = benchSeries[0] > 0 ? ((bv - benchSeries[0]) / benchSeries[0]) * 100 : 0;
          bTxt = ` · ${benchLabel}: €${fmtNum(bv, 0)} (${fmtPct(br)})`;
        }
        tip.textContent = `Depot: €${fmtNum(dv, 0)} (${fmtPct(dr)})${bTxt}`;
        tip.classList.remove('hidden');
      }
    },
    () => {
      render(-1);
      if (tip) tip.classList.add('hidden');
    }
  );
}

function renderPortfolioAndWatchlist() {
  let totalEur = 0, totalCostEur = 0, totalDivGrossEur = 0, totalDivNetEur = 0;
  const byCountry = {};
  const bySector = {};
  const mDiv = new Array(12).fill(0); // Jan–Dez estimated EUR dividends
  const palette = getChartPalette();
  const isNetTax = state.divTaxMode === 'net';

  document.querySelectorAll('.divtax-btn').forEach(b => b.classList.toggle('active', b.dataset.divtax === state.divTaxMode));
  document.querySelectorAll('.alloc-mode-btn').forEach(b => b.classList.toggle('active', b.dataset.allocmode === state.allocMode));

  document.getElementById('portfolioBody').innerHTML = state.portfolio.map(pos => {
    const st = STOCK_BY_ID[pos.id];
    if (!st) return '';
    const m = MARKET_BY_CODE[st.marketCode];
    const valEur = toEur(st.p * pos.qty, st.currency);
    const costEur = toEur(pos.avgPriceLocal * pos.qty, st.currency);
    const pnlEur = valEur - costEur;
    const pnlPct = costEur > 0 ? (pnlEur / costEur) * 100 : 0;
    const grossDiv = valEur * (st.d / 100);
    const wht = getWhtRate(m.code);
    const netDiv = grossDiv * (1 - wht / 100);
    const usedDiv = isNetTax ? netDiv : grossDiv;

    totalEur += valEur;
    totalCostEur += costEur;
    totalDivGrossEur += grossDiv;
    totalDivNetEur += netDiv;
    const mWeights = getMonthlyDivWeights(m.code);
    for (let mi = 0; mi < 12; mi++) {
      mDiv[mi] += usedDiv * mWeights[mi];
    }
    byCountry[m.code] = (byCountry[m.code] || 0) + valEur;
    bySector[st.s] = (bySector[st.s] || 0) + valEur;

    if (editingPosId === pos.id) {
      const dec = pos.avgPriceLocal < 2 ? 3 : 2;
      return `
        <tr style="background:var(--surface-subtle);">
          <td><strong>${m.flag} ${st.t}</strong><div class="muted" style="font-size:11px;">Einstand &amp; Stück ändern</div></td>
          <td class="num"><input id="editPosQty" type="number" min="1" step="1" value="${pos.qty}" class="input tabular" style="width:62px;padding:3px 5px;font-size:12px;text-align:right;" /></td>
          <td class="num" colspan="2"><input id="editPosAvg" type="number" min="0.001" step="0.01" value="${pos.avgPriceLocal.toFixed(dec)}" class="input tabular" style="width:94px;padding:3px 5px;font-size:12px;text-align:right;" /> <span class="muted" style="font-size:11px;">${st.currency}</span></td>
          <td class="num" colspan="2">
            <div class="pos-actions">
              <button type="button" data-save-pos="${st.id}" class="btn btn-primary btn-xs">✓</button>
              <button type="button" id="btnCancelEditPos" class="btn btn-xs">✕</button>
            </div>
          </td>
        </tr>`;
    }

    return `
      <tr>
        <td>
          <button type="button" data-open-stock="${st.id}" class="stock-row-btn">
            <strong>${m.flag} ${st.t}</strong> <span class="muted" style="font-size:11px;">Ø ${fmtNum(pos.avgPriceLocal, pos.avgPriceLocal < 2 ? 3 : 2)}</span>
            <div class="muted" style="font-size:12px;">${st.n}</div>
          </button>
        </td>
        <td class="num tabular">${pos.qty}</td>
        <td class="num tabular">${fmtPrice(st.p, st.currency)}</td>
        <td class="num tabular"><strong>€${fmtNum(valEur, 2)}</strong></td>
        <td class="num tabular ${pctClass(pnlEur)}">${pnlEur >= 0 ? '+' : ''}€${fmtNum(pnlEur, 0)} (${fmtPct(pnlPct)})</td>
        <td class="num">
          <div class="pos-actions">
            <button type="button" data-step-pos="${st.id}:-1" class="btn btn-xs" title="1 Stück verkaufen">−</button>
            <button type="button" data-step-pos="${st.id}:1" class="btn btn-xs" title="1 Stück nachkaufen">+</button>
            <button type="button" data-edit-pos="${st.id}" class="btn btn-xs" title="Stück &amp; Einstand bearbeiten">✎</button>
            <button type="button" data-sell-pos="${st.id}" class="btn btn-xs" title="Komplett verkaufen">✕</button>
          </div>
        </td>
      </tr>`;
  }).join('') || `<tr><td colspan="6" class="muted" style="text-align:center;padding:24px;">Noch keine Positionen im Depot.</td></tr>`;

  const pnlTotal = totalEur - totalCostEur;
  const pnlPct = totalCostEur > 0 ? (pnlTotal / totalCostEur) * 100 : 0;
  document.getElementById('portTotalEur').textContent = `€${fmtNum(totalEur, 2)}`;
  const pnlEl = document.getElementById('portPnlEur');
  pnlEl.textContent = `${pnlTotal >= 0 ? '+' : ''}€${fmtNum(pnlTotal, 2)} (${fmtPct(pnlPct)})`;
  pnlEl.className = `tabular ${pctClass(pnlTotal)}`;

  const divEl = document.getElementById('portDivEur');
  const shownDiv = isNetTax ? totalDivNetEur : totalDivGrossEur;
  const weightedYield = totalEur > 0 ? (shownDiv / totalEur) * 100 : 0;
  const effWht = totalDivGrossEur > 0 ? ((totalDivGrossEur - totalDivNetEur) / totalDivGrossEur) * 100 : 0;
  lastDepotTotalEur = totalEur;
  lastDepotYieldPct = weightedYield;
  if (divEl) {
    divEl.textContent = `€${fmtNum(shownDiv, 0)}/J (${fmtNum(weightedYield, 1)}%)`;
    divEl.title = `Brutto: €${fmtNum(totalDivGrossEur, 0)} · Ø EU-QSt: ${fmtNum(effWht, 1)}% · Netto: €${fmtNum(totalDivNetEur, 0)}`;
  }

  const calTitle = document.getElementById('portDivCalTitle');
  if (calTitle) {
    calTitle.textContent = isNetTax
      ? `📅 12M-Dividenden-Planer (Netto n. Ø ${fmtNum(effWht, 1)}% QSt)`
      : '📅 12-Monats-Dividenden-Planer (Brutto · Jan–Dez)';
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
        <span>Nicht-EUR FX: <strong>${fmtNum(fxPct, 0)}%</strong> · Ø QSt: <strong>${fmtNum(effWht, 1)}%</strong></span>
        ${riskWarn}`;
    } else {
      riskBox.innerHTML = `<span class="muted">Kaufe Aktien ins Demodepot für Risiko- &amp; Bewertungsanalyse.</span>`;
    }
  }

  // Diversification & Correlation Assistant
  const divBox = document.getElementById('portfolioDiversificationBox');
  if (divBox) {
    const divInfo = computePortfolioDiversification();
    if (divInfo) {
      const barClr = divInfo.score >= 75 ? 'var(--success)' : divInfo.score >= 50 ? 'var(--primary)' : 'var(--error)';
      const pairHtml = divInfo.topPair
        ? `Höchste Korrelation: <strong>${divInfo.topPair.a.t} ↔ ${divInfo.topPair.b.t}</strong> (<span class="${divInfo.topPair.r >= 0.72 ? 'neg' : 'muted'}">r = ${divInfo.topPair.r >= 0 ? '+' : ''}${fmtNum(divInfo.topPair.r, 2)}</span>)`
        : 'Mind. 2 Titel für Korrelations-Check';
      divBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong>🛡 Diversifikations- &amp; Korrelations-Check</strong>
          <span class="score-badge ${divInfo.cls}">${divInfo.score}/100 · ${divInfo.label}</span>
        </div>
        <div class="div-score-track"><div class="div-score-fill" style="width:${divInfo.score}%;background:${barClr};"></div></div>
        <div class="risk-strip tabular" style="font-size:11px;">
          <span>Eff. Breite: <strong>${fmtNum(divInfo.effectiveN, 1)} Pos.</strong> · ${divInfo.countriesCount} Länder · ${divInfo.sectorsCount} Sektoren</span>
          <span>${pairHtml}</span>
        </div>
        ${divInfo.diversifiers.length ? `
          <div style="display:flex;flex-direction:column;gap:4px;">
            <span class="muted" style="font-size:11px;">💡 Top EU-27 Diversifikations-Ideen (niedrigste Korrelation zum Depot):</span>
            <div class="peer-grid tabular">
              ${divInfo.diversifiers.map(d => {
                const dm = MARKET_BY_CODE[d.st.marketCode];
                return `
                  <button type="button" data-open-stock="${d.st.id}" class="peer-chip">
                    <div style="min-width:0;">
                      <div><strong>${dm ? dm.flag : ''} ${d.st.t}</strong> <span class="score-badge" style="font-size:10px;">${d.qs}</span></div>
                      <div class="muted" style="font-size:10.5px;">${d.st.s} · r=${fmtNum(d.meanR, 2)}</div>
                    </div>
                    <div style="text-align:right;flex-shrink:0;">
                      <div><strong>${fmtPrice(d.st.p, d.st.currency)}</strong></div>
                      <div class="pos" style="font-size:10.5px;">Div ${fmtNum(d.st.d, 1)}%</div>
                    </div>
                  </button>`;
              }).join('')}
            </div>
          </div>` : ''}`;
    } else {
      divBox.innerHTML = `<span class="muted" style="font-size:11.5px;">🛡 Diversifikations-Score wird ab 1 Depotposition berechnet.</span>`;
    }
  }

  const stressBox = document.getElementById('portfolioStressBox');
  if (stressBox) {
    document.querySelectorAll('.stress-btn').forEach(b => b.classList.toggle('active', b.dataset.stress === state.stressScenario));
    if (totalEur > 0) {
      let simEur = 0;
      const scen = state.stressScenario || 'crash15';
      state.portfolio.forEach(pos => {
        const st = STOCK_BY_ID[pos.id];
        if (!st) return;
        const m = MARKET_BY_CODE[st.marketCode];
        const valEur = toEur(st.p * pos.qty, st.currency);
        let shock = 0;
        if (scen === 'crash15') {
          const defensive = ['Pharma', 'Versorger', 'Telekom', 'Konsum', 'Gesundheit'].includes(st.s);
          shock = defensive ? -0.10 : -0.17;
        } else if (scen === 'cee_rally') {
          shock = (m && (m.region === 'cee' || m.region === 'baltic')) ? 0.15 : 0.04;
        } else if (scen === 'fx_eur_up') {
          shock = st.currency !== 'EUR' ? -0.091 : 0.0;
        } else if (scen === 'rate_hike') {
          if (st.s === 'Finanzen') shock = 0.08;
          else if (['Tech', 'Technologie', 'Immobilien', 'Versorger'].includes(st.s)) shock = -0.11;
          else shock = -0.03;
        }
        simEur += valEur * (1 + shock);
      });
      const delta = simEur - totalEur;
      const deltaPct = (delta / totalEur) * 100;
      const labels = {
        crash15: 'EU-Marktkorrektur (Defensiv −10% / Zykliker −17%)',
        cee_rally: 'CEE & Baltikum Rally (+15% CEE/Baltikum, +4% West)',
        fx_eur_up: 'Starker Euro (+10% EUR ggü. HUF/RON/PLN/CZK/SEK/DKK)',
        rate_hike: 'EZB-Zinsschock (+8% Banken, −11% Tech/Immobilien/Versorger)'
      };
      stressBox.innerHTML = `
        <div class="muted" style="font-size:11px;margin-bottom:3px;">${labels[scen] || ''}</div>
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <span>Simulierter Depotwert: <strong>€${fmtNum(simEur, 0)}</strong></span>
          <span class="${pctClass(delta)}"><strong>${delta >= 0 ? '+' : ''}€${fmtNum(delta, 0)} (${fmtPct(deltaPct)})</strong></span>
        </div>`;
    } else {
      stressBox.innerHTML = `<span class="muted">Keine Positionen für Stresstest vorhanden.</span>`;
    }
  }

  const rebalBox = document.getElementById('portfolioRebalanceBox');
  if (rebalBox) {
    document.querySelectorAll('.rebal-mode-btn').forEach(b => b.classList.toggle('active', b.dataset.rebal === state.rebalanceMode));
    const validPos = state.portfolio
      .map(pos => ({ pos, st: STOCK_BY_ID[pos.id] }))
      .filter(x => x.st);
    if (totalEur > 0 && validPos.length >= 2) {
      const mode = state.rebalanceMode || 'equal';
      const rows = validPos.map(({ pos, st }) => {
        const valEur = toEur(st.p * pos.qty, st.currency);
        const curPct = (valEur / totalEur) * 100;
        const unitEur = toEur(st.p, st.currency) || 1;
        let targetEur = totalEur / validPos.length;
        if (mode === 'cap25') {
          targetEur = curPct > 25 ? totalEur * 0.25 : valEur;
        }
        const diffEur = targetEur - valEur;
        const diffQty = Math.round(diffEur / unitEur);
        return { st, curPct, targetPct: (targetEur / totalEur) * 100, diffEur, diffQty };
      }).sort((a, b) => Math.abs(b.diffEur) - Math.abs(a.diffEur));

      const activeRows = mode === 'cap25' ? rows.filter(r => r.diffEur < -10) : rows;
      rebalBox.innerHTML = activeRows.length
        ? activeRows.map(r => {
            const m = MARKET_BY_CODE[r.st.marketCode];
            const action = r.diffQty > 0
              ? `<span class="pos">+${r.diffQty} Stk. kaufen (+€${fmtNum(r.diffEur, 0)})</span>`
              : r.diffQty < 0
                ? `<span class="neg">${r.diffQty} Stk. abbauen (−€${fmtNum(Math.abs(r.diffEur), 0)})</span>`
                : `<span class="muted">Im Zielgewicht ✓</span>`;
            return `<div class="rebal-row"><span><strong>${m ? m.flag : ''} ${r.st.t}</strong> <span class="muted">(${fmtNum(r.curPct, 0)}% → ${fmtNum(r.targetPct, 0)}%)</span></span><span>${action}</span></div>`;
          }).join('')
        : `<div class="pos" style="font-size:11.5px;">✓ Keine Position überschreitet 25% Depotgewicht.</div>`;
    } else {
      rebalBox.innerHTML = `<span class="muted" style="font-size:11.5px;">Mindestens 2 Depot-Positionen für Rebalancing-Vorschläge nötig.</span>`;
    }
  }

  // 12-Month Dividend Planner & Goal Tracker
  const goalInput = document.getElementById('portDivGoalInput');
  if (goalInput && document.activeElement !== goalInput) {
    goalInput.value = String(state.monthlyDivGoalEur || 100);
  }
  const goalEur = Math.max(5, Number(state.monthlyDivGoalEur || 100));
  const avgMonthEur = shownDiv / 12;
  const goalPct = Math.min(999, (avgMonthEur / goalEur) * 100);
  const sortedMonths = mDiv.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const weakIdxSet = new Set(sortedMonths.slice(0, 3).map(x => x.i));
  const bestMonth = sortedMonths[sortedMonths.length - 1];

  const goalStatusEl = document.getElementById('portDivGoalStatus');
  if (goalStatusEl) {
    goalStatusEl.innerHTML = `
      <span>Ø <strong>€${fmtNum(avgMonthEur, 1)}/Monat</strong> (€${fmtNum(shownDiv, 0)}/Jahr)</span>
      <span>Ziel €${fmtNum(goalEur, 0)}/M: <strong class="${goalPct >= 100 ? 'pos' : ''}">${fmtNum(goalPct, 0)}%</strong> · Peak: <strong>${EU_MONTH_LABELS[bestMonth.i]} (€${fmtNum(bestMonth.v, 0)})</strong></span>`;
  }

  const divCalEl = document.getElementById('portDivCalendar');
  if (divCalEl) {
    const maxM = Math.max(goalEur, 1, ...mDiv);
    const goalBottomPct = Math.min(96, (goalEur / maxM) * 100);
    divCalEl.innerHTML = mDiv.map((val, i) => {
      const barH = Math.max(val > 0 ? 4 : 0, (val / maxM) * 100);
      const met = val >= goalEur;
      const isWeak = !met && weakIdxSet.has(i);
      return `
        <div class="div-cal-month ${met ? 'goal-met' : isWeak ? 'weakest' : ''}" title="${EU_MONTH_LABELS[i]}: €${fmtNum(val, 1)} (Ziel €${fmtNum(goalEur, 0)})">
          <span class="muted" style="font-size:10px;">${EU_MONTH_LABELS[i]}</span>
          <div class="div-cal-vbar-wrap">
            <div class="div-cal-vbar" style="height:${barH.toFixed(0)}%;"></div>
            <div class="div-cal-goal-line" style="bottom:${goalBottomPct.toFixed(0)}%;"></div>
          </div>
          <strong style="font-size:10px;" class="${val > 0 ? (met ? 'pos' : '') : 'muted'}">€${fmtNum(val, 0)}</strong>
        </div>`;
    }).join('');
  }

  const gapEl = document.getElementById('portDivGapSuggestions');
  if (gapEl) {
    const weakMonths = sortedMonths.slice(0, 3).map(x => x.i);
    const gapStocks = suggestDividendGapStocks(weakMonths, 3);
    if (gapStocks.length) {
      gapEl.innerHTML = `
        <div class="muted" style="font-size:11px;">🎯 Lückenfüller für schwächste Monate (${weakMonths.map(i => EU_MONTH_LABELS[i]).join(', ')}):</div>
        <div style="display:flex;flex-wrap:wrap;gap:5px;">
          ${gapStocks.map(({ st, netYield }) => {
            const gm = MARKET_BY_CODE[st.marketCode];
            return `<button type="button" data-open-stock="${st.id}" class="mover-chip tabular" style="font-size:11px;padding:3px 7px;">
              <span>${gm ? gm.flag : ''}</span><strong>${st.t}</strong>
              <span class="pos">${fmtNum(isNetTax ? netYield : st.d, 1)}%</span>
            </button>`;
          }).join('')}
        </div>`;
    } else {
      gapEl.innerHTML = '';
    }
  }

  const countryEntries = Object.entries(byCountry).sort((a, b) => b[1] - a[1]);
  const sectorEntries = Object.entries(bySector).sort((a, b) => b[1] - a[1]);
  document.getElementById('portCountryCount').textContent = `${countryEntries.length} / 27`;

  const allocTitle = document.getElementById('portAllocTitle');
  if (allocTitle) {
    allocTitle.textContent = state.allocMode === 'sector'
      ? 'Sektor-Allokation im Depot (EUR-Basis)'
      : 'Länder- & Währungsallokation (EUR-Basis)';
  }
  const activeAlloc = state.allocMode === 'sector' ? sectorEntries : countryEntries;
  document.getElementById('portAllocBar').innerHTML = activeAlloc.map(([key, val], idx) =>
    `<div style="width:${totalEur > 0 ? (val / totalEur) * 100 : 0}%;background:${palette[idx % palette.length]};"></div>`
  ).join('');
  document.getElementById('portAllocLegend').innerHTML = activeAlloc.map(([key, val], idx) => {
    const pct = totalEur > 0 ? (val / totalEur) * 100 : 0;
    if (state.allocMode === 'sector') {
      return `<span class="tabular"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${palette[idx % palette.length]};margin-right:4px;"></span>${key} ${fmtNum(pct, 1)}% (€${fmtNum(val, 0)})</span>`;
    }
    const m = MARKET_BY_CODE[key];
    return `<span class="tabular"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${palette[idx % palette.length]};margin-right:4px;"></span>${m.flag} ${countryName(m)} (${m.currency}) ${fmtNum(pct, 1)}%</span>`;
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

  let watchedStocks = state.watchlist.map(id => STOCK_BY_ID[id]).filter(Boolean);
  const wlSortEl = document.getElementById('watchlistSort');
  if (wlSortEl) wlSortEl.value = state.watchlistSort || 'default';
  if (state.watchlistSort === 'chg_desc') watchedStocks = [...watchedStocks].sort((a, b) => b.c - a.c);
  else if (state.watchlistSort === 'score_desc') watchedStocks = [...watchedStocks].sort((a, b) => calcQualityScore(b).score - calcQualityScore(a).score);
  else if (state.watchlistSort === 'div_desc') watchedStocks = [...watchedStocks].sort((a, b) => b.d - a.d);
  else if (state.watchlistSort === 'pb_asc') watchedStocks = [...watchedStocks].sort((a, b) => a.pb - b.pb);

  document.getElementById('watchlistSubCount').textContent = `${watchedStocks.length} Einträge`;
  const wlStats = document.getElementById('watchlistStatsBar');
  if (wlStats) {
    if (watchedStocks.length) {
      const avgDay = watchedStocks.reduce((s, x) => s + x.c, 0) / watchedStocks.length;
      const avgDiv = watchedStocks.reduce((s, x) => s + x.d, 0) / watchedStocks.length;
      const avgPb = watchedStocks.reduce((s, x) => s + x.pb, 0) / watchedStocks.length;
      wlStats.innerHTML = `
        <span>Ø Tag: <strong class="${pctClass(avgDay)}">${fmtPct(avgDay)}</strong></span>
        <span>Ø Div.: <strong class="pos">${fmtNum(avgDiv, 1)}%</strong></span>
        <span>Ø KBV: <strong>${fmtNum(avgPb, 2)}×</strong></span>`;
    } else {
      wlStats.innerHTML = `<span class="muted">Füge Aktien mit ★ hinzu für Watchlist-Statistiken.</span>`;
    }
  }
  document.getElementById('watchlistContainer').innerHTML = watchedStocks.map(st => {
    const m = MARKET_BY_CODE[st.marketCode];
    const hasNote = !!(state.notes && state.notes[st.id] && state.notes[st.id].trim());
    const qs = calcQualityScore(st);
    const alertObj = state.alerts.find(a => a.stockId === st.id);
    const alertDistTxt = alertObj && st.p > 0
      ? ` · <span style="color:var(--primary);" title="Kursalarm Ziel">🎯 ${fmtPct(((alertObj.target - st.p) / st.p) * 100)}</span>`
      : '';
    return `
      <div class="stock-row" style="border:1px solid var(--border-subtle);border-radius:var(--radius-sm);">
        <button type="button" data-open-stock="${st.id}" class="stock-row-btn">
          <div><strong>${m.flag} ${st.t}</strong> <span class="score-badge ${qs.cls}" style="font-size:10px;">${qs.score}</span> <span class="muted">${st.n}</span> ${hasNote ? '📝' : ''}</div>
          <div class="muted tabular" style="font-size:11.5px;">KBV ${fmtNum(st.pb, 2)}× · Div ${fmtNum(st.d, 1)}%${alertDistTxt}</div>
        </button>
        <canvas data-wlspark="${st.id}" class="spark-inline"></canvas>
        <div style="text-align:right;min-width:66px;" class="tabular">
          <strong>${fmtPrice(st.p, st.currency)}</strong>
          <div style="font-size:12px;" class="${pctClass(st.c)}">${fmtPct(st.c)}</div>
        </div>
        <button type="button" data-toggle-watch="${st.id}" class="btn btn-subtle" style="padding:4px 7px;color:var(--warning);">★</button>
      </div>`;
  }).join('') || `<div class="muted" style="text-align:center;padding:20px;">Watchlist ist leer.</div>`;

  const ordCountEl = document.getElementById('pendingOrderCount');
  const ordListEl = document.getElementById('pendingOrdersContainer');
  if (ordCountEl && ordListEl) {
    const orders = Array.isArray(state.orders) ? state.orders : [];
    ordCountEl.textContent = String(orders.length);
    ordListEl.innerHTML = orders.map(ord => {
      const st = STOCK_BY_ID[ord.stockId];
      if (!st) return '';
      const m = MARKET_BY_CODE[st.marketCode];
      const distPct = st.p > 0 ? ((ord.targetPrice - st.p) / st.p) * 100 : 0;
      const typeLabel = ord.type === 'LIMIT_BUY' ? 'LIMIT KAUF ≤' : ord.type === 'TAKE_PROFIT' ? 'TAKE-PROFIT ≥' : 'STOP-LOSS ≤';
      const typeCls = ord.type === 'STOP_LOSS' ? 'neg' : 'pos';
      const dec = ord.targetPrice < 2 ? 3 : 2;
      return `
        <div class="rebal-row tabular">
          <button type="button" data-open-stock="${st.id}" class="stock-row-btn">
            <strong class="${typeCls}">${typeLabel}</strong> ${m ? m.flag : ''} <strong>${st.t}</strong> (${ord.qty}× @ ${fmtNum(ord.targetPrice, dec)} ${st.currency})
            <span class="muted" style="font-size:11px;"> · Aktuell ${fmtNum(st.p, dec)} (${fmtPct(distPct)})</span>
          </button>
          <button type="button" data-cancel-order="${ord.id}" class="btn btn-xs" title="Order stornieren">✕</button>
        </div>`;
    }).join('') || `<div class="muted" style="font-size:11.5px;">Keine offenen Limit-, Stop-Loss- oder Take-Profit-Orders — im Aktien-Modal anlegbar.</div>`;
    ordListEl.querySelectorAll('[data-cancel-order]').forEach(b => {
      b.onclick = () => {
        state.orders = (state.orders || []).filter(o => o.id !== b.dataset.cancelOrder);
        persist();
        renderPortfolioAndWatchlist();
        showSwipeToast('Order storniert');
      };
    });
  }

  const logCountEl = document.getElementById('tradeLogCount');
  const logListEl = document.getElementById('tradeLogContainer');
  if (logCountEl && logListEl) {
    const logs = Array.isArray(state.tradeLog) ? state.tradeLog : [];
    logCountEl.textContent = String(logs.length);
    logListEl.innerHTML = logs.slice(0, 15).map(entry => {
      const dt = new Date(entry.ts).toLocaleString(state.lang === 'de' ? 'de-DE' : 'en-US', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
      const isBuy = entry.type === 'BUY';
      const pnlTxt = entry.realizedPnlEur !== null && entry.realizedPnlEur !== undefined
        ? ` · Real. G/V: <strong class="${pctClass(entry.realizedPnlEur)}">${entry.realizedPnlEur >= 0 ? '+' : ''}€${fmtNum(entry.realizedPnlEur, 0)}</strong>`
        : '';
      return `
        <div class="rebal-row tabular">
          <span><strong class="${isBuy ? 'pos' : 'neg'}">${isBuy ? 'KAUF' : 'VERKAUF'}</strong> ${entry.flag} <strong>${entry.ticker}</strong> (${entry.qty}× @ ${fmtNum(entry.priceLocal, entry.priceLocal < 2 ? 3 : 2)} ${entry.currency})</span>
          <span class="muted">${dt} · €${fmtNum(entry.eurValue, 0)}${pnlTxt}</span>
        </div>`;
    }).join('') || `<div class="muted" style="font-size:11.5px;">Noch keine Orders im Journal — Käufe &amp; Verkäufe werden automatisch protokolliert.</div>`;
  }

  document.querySelectorAll('#view-portfolio [data-open-stock]').forEach(b => b.onclick = () => openStockModal(b.dataset.openStock));
  document.querySelectorAll('#view-portfolio [data-toggle-watch]').forEach(b => b.onclick = () => toggleWatchlist(b.dataset.toggleWatch));
  document.querySelectorAll('[data-step-pos]').forEach(b => b.onclick = () => {
    const [id, deltaStr] = b.dataset.stepPos.split(':');
    const delta = Number(deltaStr);
    const pos = state.portfolio.find(p => p.id === id);
    const st = STOCK_BY_ID[id];
    if (!pos || !st) return;
    if (delta > 0) {
      pos.avgPriceLocal = ((pos.avgPriceLocal * pos.qty) + (st.p * delta)) / (pos.qty + delta);
      pos.qty += delta;
      logTrade('BUY', st, delta, st.p, null);
    } else if (delta < 0) {
      const sellQty = Math.min(pos.qty, Math.abs(delta));
      const realizedEur = toEur((st.p - pos.avgPriceLocal) * sellQty, st.currency);
      logTrade('SELL', st, sellQty, st.p, realizedEur);
      pos.qty -= sellQty;
      if (pos.qty <= 0) state.portfolio = state.portfolio.filter(p => p.id !== id);
    }
    persist();
    renderPortfolioAndWatchlist();
  });
  document.querySelectorAll('[data-edit-pos]').forEach(b => b.onclick = () => {
    editingPosId = b.dataset.editPos;
    renderPortfolioAndWatchlist();
  });
  const cancelEditBtn = document.getElementById('btnCancelEditPos');
  if (cancelEditBtn) cancelEditBtn.onclick = () => { editingPosId = null; renderPortfolioAndWatchlist(); };
  document.querySelectorAll('[data-save-pos]').forEach(b => b.onclick = () => {
    const id = b.dataset.savePos;
    const pos = state.portfolio.find(p => p.id === id);
    const qVal = Math.max(1, parseInt(document.getElementById('editPosQty')?.value || '1', 10) || 1);
    const aVal = Number(document.getElementById('editPosAvg')?.value || 0);
    if (pos) {
      pos.qty = qVal;
      if (Number.isFinite(aVal) && aVal > 0) pos.avgPriceLocal = aVal;
      persist();
      showSwipeToast('Position aktualisiert ✓');
    }
    editingPosId = null;
    renderPortfolioAndWatchlist();
  });
  document.querySelectorAll('[data-sell-pos]').forEach(b => b.onclick = () => {
    const pos = state.portfolio.find(p => p.id === b.dataset.sellPos);
    const st = pos ? STOCK_BY_ID[pos.id] : null;
    if (pos && st) {
      const realizedEur = toEur((st.p - pos.avgPriceLocal) * pos.qty, st.currency);
      logTrade('SELL', st, pos.qty, st.p, realizedEur);
    }
    state.portfolio = state.portfolio.filter(p => p.id !== b.dataset.sellPos);
    if (editingPosId === b.dataset.sellPos) editingPosId = null;
    persist();
    renderPortfolioAndWatchlist();
  });

  requestAnimationFrame(() => {
    renderPortfolioEquityChart(totalEur);
    document.querySelectorAll('#watchlistContainer canvas[data-wlspark]').forEach(c => {
      const st = STOCK_BY_ID[c.dataset.wlspark];
      if (st) drawSparkline(c, st.history || [st.p, st.p], st.c >= 0);
    });
  });
  renderDripCalculator();
}

// =========================================================================
// STOCK MODAL + TRADINGVIEW CHARTS, GAUGE, 52W RANGE & STOCK3 NOTES
// =========================================================================
function renderModalChart() {
  const st = STOCK_BY_ID[state.modalStockId];
  if (!st) return;
  document.querySelectorAll('.mtf-btn').forEach(b => b.classList.toggle('active', b.dataset.mtf === state.modalTf));
  document.querySelectorAll('.mtype-btn').forEach(b => b.classList.toggle('active', b.dataset.mtype === state.modalChartType));
  const emaBtn = document.getElementById('btnModalEma50');
  if (emaBtn) emaBtn.classList.toggle('active', state.showEma50);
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
  const pivBtn = document.getElementById('btnModalPivots');
  if (pivBtn) pivBtn.classList.toggle('active', state.showPivots);
  const fibBtn = document.getElementById('btnModalFib');
  if (fibBtn) fibBtn.classList.toggle('active', state.showFib);
  const vwapBtn = document.getElementById('btnModalVwap');
  if (vwapBtn) vwapBtn.classList.toggle('active', state.showVwap);
  const macdBtn = document.getElementById('btnModalMacd');
  if (macdBtn) macdBtn.classList.toggle('active', state.showMacd);
  const rsiBtn = document.getElementById('btnModalRsi');
  if (rsiBtn) rsiBtn.classList.toggle('active', state.showRsi);
  const drawBtn = document.getElementById('btnModalDrawLevel');
  if (drawBtn) drawBtn.classList.toggle('active', state.drawMode);

  const levelKey = `S:${st.id}`;
  const customLevels = (state.priceLevels && state.priceLevels[levelKey]) || [];
  const clrBtn = document.getElementById('btnModalClearLevels');
  if (clrBtn) {
    clrBtn.classList.toggle('hidden', !customLevels.length);
    clrBtn.textContent = `🗑 (${customLevels.length})`;
  }

  const { candles: fullCandles, closeVals: fullCloses, sma180: fullSma180 } = getChartDataWithSma180(st, state.modalTf, true);
  const zWin = getZoomWindow(fullCandles.length, state.modalZoom);
  const candles = fullCandles.slice(zWin.start, zWin.end);
  const closes = fullCloses.slice(zWin.start, zWin.end);
  const sma180 = fullSma180.slice(zWin.start, zWin.end);

  const smaAll = calcSma(fullCloses, 5);
  const sma = smaAll.slice(zWin.start, zWin.end);
  const ema50All = calcEma(fullCloses, 50);
  const ema50Series = state.showEma50 ? ema50All.slice(zWin.start, zWin.end) : null;
  const sma180Series = state.showSma180 ? sma180 : null;
  const bbCalcFull = calcBollinger(fullCloses, 20, 2);
  const bbCalc = sliceBbWindow(bbCalcFull, zWin.start, zWin.end);
  const bbData = state.showBb ? bbCalc : null;
  const pivotsCalc = calcPivotLevels(candles);
  const pivotsData = state.showPivots ? pivotsCalc : null;
  const fibData = state.showFib ? calcFibLevels(candles) : null;
  const vwapFull = calcVwap(fullCandles);
  const vwapAll = vwapFull.slice(zWin.start, zWin.end);
  const vwapSeries = state.showVwap ? vwapAll : null;
  const pattern = detectCandlePattern(candles);
  const risk = calcRiskMetrics(candles);
  const rating = calcTechnicalRating(fullCloses, fullSma180, ema50All);
  const zoomedMacd = sliceMacdWindow(rating.macdObj, zWin.start, zWin.end);
  const zoomedRsiSeries = calcRsiSeries(fullCloses, 14).slice(zWin.start, zWin.end);
  const lastClose = closes[closes.length - 1] || st.p;
  const lastSma180 = sma180[sma180.length - 1] || lastClose;
  const lastVwap = vwapAll[vwapAll.length - 1] || lastClose;
  const diffPct = lastSma180 > 0 ? ((lastClose - lastSma180) / lastSma180) * 100 : 0;
  const vwapDiffPct = lastVwap > 0 ? ((lastClose - lastVwap) / lastVwap) * 100 : 0;
  const rsi = calcRsi(fullCloses.slice(0, zWin.end), 14);

  const gaugeEl = document.getElementById('modalTechGauge');
  if (gaugeEl) gaugeEl.innerHTML = renderTechGaugeHtml(rating);

  const riskEl = document.getElementById('modalRiskStrip');
  if (riskEl) riskEl.innerHTML = renderRiskStripHtml(risk, pivotsCalc, v => fmtPrice(v, st.currency));

  const patEl = document.getElementById('modalPatternBadge');
  if (patEl) patEl.innerHTML = renderPatternBadgeHtml(pattern);

  const infoEl = document.getElementById('modalSmaInfo');
  if (infoEl) {
    const smaClr = state.theme === 'dark' ? '#60a5fa' : '#2563eb';
    const bbClr = state.theme === 'dark' ? '#2dd4bf' : '#0d9488';
    const vwapClr = state.theme === 'dark' ? '#f472b6' : '#db2777';
    infoEl.innerHTML = `
      <span>SMA-180: <strong style="color:${smaClr};">${fmtPrice(lastSma180, st.currency)}</strong> (<span class="${pctClass(diffPct)}">${fmtPct(diffPct)}</span>)</span>
      ${state.showVwap ? `<span>VWAP: <strong style="color:${vwapClr};">${fmtPrice(lastVwap, st.currency)}</strong> (<span class="${pctClass(vwapDiffPct)}">${fmtPct(vwapDiffPct)}</span>)</span>` : ''}
      ${bbCalc ? `<span>BB: <strong style="color:${bbClr};">${bbCalc.posLabel} (${fmtNum(bbCalc.pctB, 0)}%)</strong></span>` : ''}
      <span>RSI-14: <strong>${fmtNum(rsi, 0)}</strong></span>`;
  }

  syncZoomControls(
    document.getElementById('modalPanSlider'),
    document.getElementById('modalZoomInfo'),
    fullCandles.length,
    state.modalZoom,
    renderModalChart
  );
  const btnMzi = document.getElementById('btnModalZoomIn');
  const btnMzo = document.getElementById('btnModalZoomOut');
  const btnMzr = document.getElementById('btnModalZoomReset');
  if (btnMzi) btnMzi.onclick = () => stepZoom(state.modalZoom, fullCandles.length, 0.62, renderModalChart);
  if (btnMzo) btnMzo.onclick = () => stepZoom(state.modalZoom, fullCandles.length, 1.55, renderModalChart);
  if (btnMzr) btnMzr.onclick = () => { resetZoomState(state.modalZoom); renderModalChart(); };

  const macdWrap = document.getElementById('modalMacdWrap');
  if (macdWrap) macdWrap.classList.toggle('hidden', !state.showMacd);
  const rsiWrap = document.getElementById('modalRsiWrap');
  if (rsiWrap) rsiWrap.classList.toggle('hidden', !state.showRsi);

  const canvas = document.getElementById('modalChartCanvas');
  const tip = document.getElementById('modalChartTooltip');

  requestAnimationFrame(() => {
    const chartOpts = { vwapSeries, levelKey, onLevelAdded: renderModalChart };
    if (state.modalChartType === 'candle' || state.modalChartType === 'ha') {
      const plotCandles = state.modalChartType === 'ha' ? calcHeikinAshi(candles) : candles;
      drawCandleChart(canvas, plotCandles, tip, st.t, state.modalTf, sma, sma180Series, bbData, ema50Series, pivotsData, fibData, chartOpts);
    } else {
      const chg = closes.length >= 2 ? closes[closes.length - 1] - closes[0] : st.c;
      drawDetailChart(canvas, closes, chg >= 0, tip, st.t, sma, sma180Series, bbData, ema50Series, pivotsData, fibData, chartOpts);
    }
    if (state.showMacd && zoomedMacd) {
      drawMacdChart(document.getElementById('modalMacdCanvas'), zoomedMacd, document.getElementById('modalMacdLabel'));
    }
    if (state.showRsi) {
      drawRsiChart(document.getElementById('modalRsiCanvas'), zoomedRsiSeries, document.getElementById('modalRsiLabel'));
    }
  });
}

let lastCrvQty = 10;
function updateCrvCalculator() {
  const st = STOCK_BY_ID[state.modalStockId];
  const resEl = document.getElementById('crvResult');
  const riskEl = document.getElementById('crvRiskEur');
  const slEl = document.getElementById('crvStopLoss');
  const tgtEl = document.getElementById('crvTarget');
  if (!st || !resEl || !riskEl || !slEl || !tgtEl) return;

  const riskEur = Math.max(1, Number(riskEl.value) || 200);
  const sl = Number(slEl.value);
  const tgt = Number(tgtEl.value);
  const riskPerShareLocal = st.p - sl;
  const rewardPerShareLocal = tgt - st.p;

  if (!Number.isFinite(sl) || sl <= 0 || riskPerShareLocal <= 0) {
    resEl.innerHTML = `<span class="neg">Stop-Loss muss unter dem aktuellen Kurs (${fmtNum(st.p, 2)} ${st.currency}) liegen.</span>`;
    return;
  }

  const riskPerShareEur = toEur(riskPerShareLocal, st.currency);
  const recQty = Math.max(1, Math.floor(riskEur / Math.max(0.0001, riskPerShareEur)));
  lastCrvQty = recQty;
  const posEur = toEur(recQty * st.p, st.currency);
  const crv = rewardPerShareLocal > 0 ? rewardPerShareLocal / riskPerShareLocal : 0;
  const gainEur = rewardPerShareLocal > 0 ? toEur(recQty * rewardPerShareLocal, st.currency) : 0;
  const crvCls = crv >= 2 ? 'pos' : crv >= 1.2 ? '' : 'neg';

  resEl.innerHTML = `
    <span>Empf. Stück: <strong>${recQty} Stk.</strong> (€${fmtNum(posEur, 0)})</span>
    <span>CRV: <strong class="${crvCls}">${fmtNum(crv, 2)} : 1</strong> · Ziel: <strong class="pos">+€${fmtNum(gainEur, 0)}</strong></span>`;
}

function openStockModal(stockId) {
  const st = STOCK_BY_ID[stockId];
  if (!st) return;
  const m = MARKET_BY_CODE[st.marketCode];
  state.modalStockId = stockId;
  resetZoomState(state.modalZoom);
  document.getElementById('modalStockBadge').textContent = `${m.flag} ${countryName(m)} · ${m.exchange} (${m.indexName}) · ${st.s}${st.sourceSymbol ? ` · Live: ${st.sourceSymbol}` : ''}`;
  document.getElementById('modalStockTitle').textContent = `${st.t} — ${st.n}`;
  const scoreEl = document.getElementById('modalScoreBadge');
  if (scoreEl) {
    const qs = calcQualityScore(st);
    scoreEl.textContent = `EU-Score ${qs.score}/100`;
    scoreEl.className = `score-badge tabular ${qs.cls}`;
    scoreEl.title = `4-Säulen-Bewertung (KGV, KBV, Dividende, Graham): ${qs.label}`;
  }
  const sigTagsEl = document.getElementById('modalSignalTags');
  if (sigTagsEl) {
    const sigs = detectStockSignals(st);
    sigTagsEl.innerHTML = renderSignalPillsHtml(sigs, 5);
  }
  document.getElementById('modalPrice').textContent = `${fmtPrice(st.p, st.currency)} (${fmtPct(st.c)})`;
  document.getElementById('modalMetrics').innerHTML = `${fmtNum(st.pe, 1)} / <span class="${st.pb < 1.0 ? 'pos' : ''}">${fmtNum(st.pb, 2)}×</span>`;
  const wht = getWhtRate(m.code);
  const netDivPct = st.d * (1 - wht / 100);
  document.getElementById('modalMcap').innerHTML = `${fmtNum(st.d, 1)}% <span class="muted" style="font-weight:400;font-size:11px;">(${fmtNum(netDivPct, 1)}% n.${fmtNum(wht, 0)}%)</span> · ${fmtMcapBn(st.m)}`;

  const rangeEl = document.getElementById('modalRange52');
  if (rangeEl) {
    rangeEl.innerHTML = render52wRangeHtml(st.dailyBaseline260, st.p, v => fmtPrice(v, st.currency));
  }

  const gBadge = document.getElementById('modalGrahamBadge');
  if (gBadge) {
    const g = calcGraham(st.pe, st.pb);
    gBadge.innerHTML = `
      <span>Graham-Faktor (KGV×KBV): <strong>${fmtNum(g.product, 1)}</strong></span>
      <strong class="${g.cls}">${g.label} (${fmtPct(g.upsidePct)})</strong>`;
  }

  const peerEl = document.getElementById('modalPeerGroup');
  if (peerEl) {
    const peers = getStockPeers(st, 4);
    peerEl.innerHTML = peers.map(p => {
      const pm = MARKET_BY_CODE[p.marketCode];
      const pqs = calcQualityScore(p);
      return `
        <button type="button" data-peer-open="${p.id}" class="peer-chip">
          <div style="min-width:0;">
            <div><strong>${pm ? pm.flag : ''} ${p.t}</strong> <span class="score-badge ${pqs.cls}" style="font-size:10px;">${pqs.score}</span></div>
            <div class="muted" style="font-size:10.5px;">KGV ${fmtNum(p.pe, 1)} · KBV ${fmtNum(p.pb, 2)}×</div>
          </div>
          <div style="text-align:right;flex-shrink:0;">
            <div><strong>${fmtPrice(p.p, p.currency)}</strong></div>
            <div class="${pctClass(p.c)}" style="font-size:10.5px;">${fmtPct(p.c)}</div>
          </div>
        </button>`;
    }).join('') || `<span class="muted" style="font-size:11.5px;">Keine weiteren EU-Peers im Sektor ${st.s}.</span>`;
    peerEl.querySelectorAll('[data-peer-open]').forEach(b => b.onclick = () => openStockModal(b.dataset.peerOpen));
  }

  const qtyInput = document.getElementById('modalQty');
  qtyInput.value = st.p > 1000 ? 1 : 10;
  const holdingBox = document.getElementById('modalHoldingBox');
  const existingPos = state.portfolio.find(p => p.id === st.id);
  const currentDepotEur = state.portfolio.reduce((sum, p) => {
    const ps = STOCK_BY_ID[p.id];
    return ps ? sum + toEur(ps.p * p.qty, ps.currency) : sum;
  }, 0);
  const updatePreview = () => {
    const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
    const orderEur = toEur(st.p * qty, st.currency);
    document.getElementById('modalOrderEur').textContent = `€${fmtNum(orderEur, 2)}`;
    if (holdingBox) {
      if (existingPos) {
        const newQty = existingPos.qty + qty;
        const newAvg = ((existingPos.avgPriceLocal * existingPos.qty) + (st.p * qty)) / newQty;
        const newPosEur = toEur(newQty * st.p, st.currency);
        const newWeight = ((newPosEur / (currentDepotEur + orderEur)) * 100);
        const curPnlEur = toEur((st.p - existingPos.avgPriceLocal) * existingPos.qty, st.currency);
        holdingBox.classList.remove('hidden');
        holdingBox.innerHTML = `
          <span>Bestand: <strong>${existingPos.qty} Stk.</strong> (Ø ${fmtNum(existingPos.avgPriceLocal, existingPos.avgPriceLocal < 2 ? 3 : 2)} · <strong class="${pctClass(curPnlEur)}">${curPnlEur >= 0 ? '+' : ''}€${fmtNum(curPnlEur, 0)}</strong>)</span>
          <span>Nach Kauf: <strong>${newQty} Stk.</strong> · Ø ${fmtNum(newAvg, newAvg < 2 ? 3 : 2)} · Gewicht <strong>${fmtNum(newWeight, 0)}%</strong></span>`;
      } else {
        const newWeight = currentDepotEur + orderEur > 0 ? (orderEur / (currentDepotEur + orderEur)) * 100 : 100;
        holdingBox.classList.remove('hidden');
        holdingBox.innerHTML = `
          <span>Neu im Depot</span>
          <span>Depotgewicht nach Kauf: <strong>${fmtNum(newWeight, 1)}%</strong></span>`;
      }
    }
  };
  qtyInput.oninput = updatePreview;
  updatePreview();

  const { candles } = getChartDataWithSma180(st, state.modalTf, true);
  const initRisk = calcRiskMetrics(candles);
  const atrStep = initRisk.atrAbs > 0 ? initRisk.atrAbs : st.p * 0.03;
  const dec = st.p < 2 ? 3 : 2;
  const slEl = document.getElementById('crvStopLoss');
  const tgtEl = document.getElementById('crvTarget');
  const riskEl = document.getElementById('crvRiskEur');
  if (slEl && tgtEl && riskEl) {
    slEl.value = Math.max(0.01, st.p - 2 * atrStep).toFixed(dec);
    tgtEl.value = (st.p + 4 * atrStep).toFixed(dec);
    slEl.oninput = updateCrvCalculator;
    tgtEl.oninput = updateCrvCalculator;
    riskEl.oninput = updateCrvCalculator;
    updateCrvCalculator();
  }

  const ordTypeEl = document.getElementById('modalOrderType');
  const ordPriceEl = document.getElementById('modalOrderLimitPrice');
  if (ordTypeEl && ordPriceEl) {
    ordTypeEl.value = 'LIMIT_BUY';
    ordPriceEl.value = Math.max(0.01, st.p * 0.97).toFixed(dec);
  }

  const noteEl = document.getElementById('modalStockNote');
  const noteSavedEl = document.getElementById('modalNoteSaved');
  if (noteEl) {
    noteEl.value = (state.notes && state.notes[stockId]) || '';
    if (noteSavedEl) noteSavedEl.textContent = noteEl.value.trim() ? 'Gespeichert' : '';
    noteEl.oninput = () => {
      if (!state.notes) state.notes = {};
      const val = noteEl.value;
      if (val.trim()) state.notes[stockId] = val;
      else delete state.notes[stockId];
      persist();
      if (noteSavedEl) noteSavedEl.textContent = val.trim() ? 'Gespeichert ✓' : 'Gelöscht';
    };
  }

  const alertInput = document.getElementById('modalAlertTarget');
  if (alertInput) alertInput.value = (st.p * 1.05).toFixed(dec);

  document.getElementById('btnModalWatch').textContent = state.watchlist.includes(st.id) ? '★ Auf Watchlist' : '☆ Watchlist';
  document.getElementById('tradeModal').classList.remove('hidden');

  renderModalChart();
  fetchStockChartIfLive(stockId, state.modalTf);
}

function closeStockModal() {
  state.modalStockId = null;
  document.getElementById('tradeModal').classList.add('hidden');
  if (state.activeTab === 'markets') renderMarketDetail();
  if (state.activeTab === 'screener') renderScreener();
}

// =========================================================================
// TRADINGVIEW / STOCK3 QUICK SYMBOL JUMP (Ctrl+K / ⌘K)
// =========================================================================
let quickSearchOpen = false;
let quickSearchRemote = [];
let quickSearchTimer = null;
let quickSearchActiveIdx = 0;

function updateQuickSearchHighlight() {
  const rows = [...document.querySelectorAll('#quickSearchResults .stock-row')];
  if (!rows.length) return;
  quickSearchActiveIdx = Math.max(0, Math.min(rows.length - 1, quickSearchActiveIdx));
  rows.forEach((row, i) => {
    const active = i === quickSearchActiveIdx;
    row.classList.toggle('qs-active', active);
    if (active) row.scrollIntoView({ block: 'nearest' });
  });
}

function openQuickSearch() {
  const modal = document.getElementById('quickSearchModal');
  const inp = document.getElementById('quickSearchInput');
  if (!modal || !inp) return;
  quickSearchOpen = true;
  quickSearchRemote = [];
  quickSearchActiveIdx = 0;
  modal.classList.remove('hidden');
  inp.value = '';
  renderQuickSearchResults('');
  requestAnimationFrame(() => inp.focus());
}

function closeQuickSearch() {
  const modal = document.getElementById('quickSearchModal');
  quickSearchOpen = false;
  clearTimeout(quickSearchTimer);
  if (modal) modal.classList.add('hidden');
}

function renderQuickSearchResults(rawQuery) {
  const resEl = document.getElementById('quickSearchResults');
  if (!resEl) return;
  quickSearchActiveIdx = 0;
  const q = rawQuery.trim().toLowerCase();

  const matchedMarkets = (q
    ? MARKETS.filter(m => `${m.code} ${m.nameDE} ${m.nameEN} ${m.indexName} ${m.exchange} ${m.mic}`.toLowerCase().includes(q))
    : MARKETS.filter(m => ['AT', 'DE', 'HU', 'RO', 'PL', 'FR', 'NL', 'SE'].includes(m.code))
  ).slice(0, 6);

  const matchedStocks = (q
    ? ALL_STOCKS.filter(st => {
        const m = MARKET_BY_CODE[st.marketCode];
        return `${st.t} ${st.n} ${st.s} ${m ? m.nameDE : ''} ${m ? m.indexName : ''}`.toLowerCase().includes(q);
      })
    : ALL_STOCKS.filter(st => ['AT:EBS', 'DE:SAP', 'HU:OTP', 'RO:H2O', 'NL:ASML', 'DE:RHM', 'AT:OMV', 'PL:PKO'].includes(st.id))
  ).slice(0, 14);

  const existingSyms = new Set(ALL_STOCKS.map(s => (s.y || '').toUpperCase()));
  const extraRemote = q.length >= 2
    ? quickSearchRemote.filter(r => !existingSyms.has((r.symbol || '').toUpperCase())).slice(0, 6)
    : [];

  let html = '';
  if (matchedMarkets.length) {
    html += `<div class="muted" style="font-size:11px;padding:4px 8px;font-weight:600;">EU-27 LEITINDIZES</div>`;
    html += matchedMarkets.map(m => `
      <div class="stock-row">
        <button type="button" data-qs-market="${m.code}" class="stock-row-btn">
          <div><strong>${m.flag} ${m.indexName}</strong> <span class="muted">· ${countryName(m)} (${m.mic})</span></div>
          <div class="muted" style="font-size:11.5px;">${m.exchange} · ${m.stocks.length} Aktien</div>
        </button>
        <div class="tabular" style="text-align:right;">
          <strong style="font-size:13px;">${fmtIndex(m.indexValue)}</strong>
          <div style="font-size:12px;" class="${pctClass(m.changePct)}">${fmtPct(m.changePct)}</div>
        </div>
      </div>`).join('');
  }

  if (matchedStocks.length) {
    html += `<div class="muted" style="font-size:11px;padding:6px 8px 4px;font-weight:600;">EU-EINZELAKTIEN (${ALL_STOCKS.length})</div>`;
    html += matchedStocks.map(st => {
      const m = MARKET_BY_CODE[st.marketCode];
      const hasNote = !!(state.notes && state.notes[st.id] && state.notes[st.id].trim());
      return `
        <div class="stock-row">
          <button type="button" data-qs-stock="${st.id}" class="stock-row-btn">
            <div><strong>${m ? m.flag : ''} ${st.t}</strong> <span class="muted">${st.n}</span> ${hasNote ? '📝' : ''}</div>
            <div class="muted" style="font-size:11.5px;">${m ? m.indexName : ''} · ${st.s} · KBV ${fmtNum(st.pb, 2)}×</div>
          </button>
          <div class="tabular" style="text-align:right;">
            <strong style="font-size:13px;">${fmtPrice(st.p, st.currency)}</strong>
            <div style="font-size:12px;" class="${pctClass(st.c)}">${fmtPct(st.c)}</div>
          </div>
        </div>`;
    }).join('');
  }

  if (extraRemote.length) {
    html += `<div class="muted" style="font-size:11px;padding:6px 8px 4px;font-weight:600;">LIVE EU-WEITE TREFFER</div>`;
    html += extraRemote.map((r, idx) => {
      const m = MARKET_BY_CODE[r.countryCode] || MARKET_BY_CODE['DE'];
      return `
        <div class="stock-row">
          <button type="button" data-qs-remote="${idx}" class="stock-row-btn">
            <div><strong>${m.flag} ${r.ticker}</strong> <span class="tag" style="color:var(--success);">● LIVE</span> <span class="muted">${r.name}</span></div>
            <div class="muted" style="font-size:11.5px;">${r.exchange} · ${r.symbol}</div>
          </button>
          <div class="tabular" style="text-align:right;">
            <strong style="font-size:13px;">${fmtPrice(r.p, r.currency)}</strong>
            <div style="font-size:12px;" class="${pctClass(r.c)}">${fmtPct(r.c)}</div>
          </div>
        </div>`;
    }).join('');
  }

  resEl.innerHTML = html || `<div class="muted" style="padding:18px;text-align:center;font-size:12.5px;">Kein Treffer für „${rawQuery}“.</div>`;
  updateQuickSearchHighlight();

  resEl.querySelectorAll('[data-qs-market]').forEach(b => b.onclick = () => {
    const code = b.dataset.qsMarket;
    closeQuickSearch();
    selectMarket(code);
    switchTab('markets');
  });
  resEl.querySelectorAll('[data-qs-stock]').forEach(b => b.onclick = () => {
    const id = b.dataset.qsStock;
    closeQuickSearch();
    openStockModal(id);
  });
  resEl.querySelectorAll('[data-qs-remote]').forEach(b => b.onclick = () => {
    const item = extraRemote[Number(b.dataset.qsRemote)];
    if (!item) return;
    const st = registerRemoteStock(item);
    closeQuickSearch();
    openStockModal(st.id);
  });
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
    if (e.touches.length !== 1 || state.modalStockId || quickSearchOpen) { tracking = false; return; }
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
document.getElementById('btnQuickSearch').onclick = openQuickSearch;
document.getElementById('btnCloseQuickSearch').onclick = closeQuickSearch;
document.getElementById('quickSearchModal').onclick = (e) => { if (e.target.id === 'quickSearchModal') closeQuickSearch(); };
document.getElementById('quickSearchInput').oninput = (e) => {
  const val = e.target.value;
  renderQuickSearchResults(val);
  clearTimeout(quickSearchTimer);
  const clean = val.trim();
  if (clean.length >= 2 && state.liveConnected) {
    quickSearchTimer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(clean)}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (!quickSearchOpen || document.getElementById('quickSearchInput').value.trim() !== clean) return;
        quickSearchRemote = Array.isArray(data.results) ? data.results : [];
        renderQuickSearchResults(clean);
      } catch {}
    }, 280);
  }
};
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (quickSearchOpen) closeQuickSearch();
    else openQuickSearch();
  } else if (e.key === 'Escape') {
    if (quickSearchOpen) closeQuickSearch();
    else if (state.modalStockId) closeStockModal();
  } else if (quickSearchOpen) {
    const rows = document.querySelectorAll('#quickSearchResults .stock-row');
    if (e.key === 'ArrowDown' && rows.length) {
      e.preventDefault();
      quickSearchActiveIdx = (quickSearchActiveIdx + 1) % rows.length;
      updateQuickSearchHighlight();
    } else if (e.key === 'ArrowUp' && rows.length) {
      e.preventDefault();
      quickSearchActiveIdx = (quickSearchActiveIdx - 1 + rows.length) % rows.length;
      updateQuickSearchHighlight();
    } else if (e.key === 'Enter' && rows.length) {
      e.preventDefault();
      const targetBtn = rows[quickSearchActiveIdx]?.querySelector('button');
      if (targetBtn) targetBtn.click();
    }
  }
});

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
const btnDiscoverMore = document.getElementById('btnDiscoverMoreStocks');
if (btnDiscoverMore) {
  btnDiscoverMore.onclick = () => discoverNewEuStocksBatch(3, true);
}
const btnAutoDiscover = document.getElementById('btnAutoDiscoverToggle');
if (btnAutoDiscover) {
  btnAutoDiscover.onclick = () => {
    state.autoDiscoverStocks = !state.autoDiscoverStocks;
    persist();
    updateAutoDiscoverUi();
    showSwipeToast(state.autoDiscoverStocks ? 'Laufender EU-Aktien-Zuwachs aktiviert ✓' : 'Auto-Zuwachs pausiert');
    if (state.autoDiscoverStocks && state.liveConnected) {
      discoverNewEuStocksBatch(2, false);
    }
  };
}
document.getElementById('btnToggleScatter').onclick = () => {
  state.showScatter = !state.showScatter;
  renderScreener();
};
document.querySelectorAll('.sc-mode-btn').forEach(b => b.onclick = () => {
  state.scatterMode = b.dataset.scmode;
  drawScreenerScatterPlot(lastScreenerList);
});
document.querySelectorAll('.th-sort-btn').forEach(btn => btn.onclick = () => {
  const key = btn.dataset.ssort;
  const defaultDesc = ['score', 'chg', 'div', 'mcap'].includes(key);
  if (state.screenerSort === `${key}_desc`) state.screenerSort = `${key}_asc`;
  else if (state.screenerSort === `${key}_asc`) state.screenerSort = `${key}_desc`;
  else state.screenerSort = defaultDesc ? `${key}_desc` : `${key}_asc`;
  const sel = document.getElementById('screenerSort');
  if (sel && [...sel.options].some(o => o.value === state.screenerSort)) sel.value = state.screenerSort;
  renderScreener();
});
document.getElementById('btnScreenerCsv').onclick = exportScreenerCsv;
document.getElementById('screenerCountry').onchange = (e) => {
  state.screenerCountry = e.target.value;
  renderScreener();
  if (state.screenerCountry !== 'all') fetchMarketConstituentsIfLive(state.screenerCountry);
};
document.getElementById('screenerSector').onchange = (e) => { state.screenerSector = e.target.value; renderScreener(); };
document.getElementById('screenerSort').onchange = (e) => { state.screenerSort = e.target.value; renderScreener(); };
document.querySelectorAll('.stier-btn').forEach(b => b.onclick = () => { state.screenerTier = b.dataset.stier; renderScreener(); });
document.querySelectorAll('.sig-filter-btn').forEach(b => b.onclick = () => { state.screenerSignal = b.dataset.signal; renderScreener(); });

document.getElementById('btnExportComparePng').onclick = () => {
  exportChartPng(
    document.getElementById('compareCanvas'),
    null,
    `EU-Vergleich (${state.compareMode === 'stocks' ? 'Aktien' : 'Indizes'} · ${state.compareTf})`,
    lastCompareSeries.map(s => s.label).join(' vs. ')
  );
};
document.getElementById('btnExportCompareCsv').onclick = exportCompareCsv;
document.querySelectorAll('.cmp-mode-btn').forEach(b => b.onclick = () => {
  state.compareMode = b.dataset.cmpmode;
  renderCompareView();
});
document.querySelectorAll('.ctf-btn').forEach(b => b.onclick = () => { state.compareTf = b.dataset.ctf; renderCompareView(); });
document.querySelectorAll('.preset-btn').forEach(b => b.onclick = () => {
  const presets = {
    cee_vs_dax: ['DE', 'HU', 'RO', 'PL', 'SI'],
    baltic: ['EE', 'LT', 'LV', 'SE', 'FI'],
    small_eu: ['BG', 'HR', 'SK', 'CY', 'MT'],
    core_eu: ['DE', 'FR', 'NL', 'IT', 'ES']
  };
  state.compareMode = 'indices';
  state.compareCodes = presets[b.dataset.preset] || ['DE', 'HU', 'RO'];
  renderCompareView();
});
document.querySelectorAll('.spreset-btn').forEach(b => b.onclick = () => {
  const spresets = {
    cee_banks: ['AT:EBS', 'HU:OTP', 'PL:PKO', 'RO:TLV'],
    eu_tech: ['DE:SAP', 'NL:ASML', 'DE:IFX', 'FI:NOKIA'],
    atx_core: ['AT:EBS', 'AT:OMV', 'AT:VER', 'AT:RBI', 'AT:VOE'],
    eu_energy: ['FR:TTE', 'AT:OMV', 'HU:MOL', 'RO:SNP', 'RO:H2O']
  };
  state.compareMode = 'stocks';
  state.compareStockIds = spresets[b.dataset.spreset] || ['AT:EBS', 'HU:OTP', 'PL:PKO'];
  renderCompareView();
});
document.getElementById('compareStockSearch').oninput = renderCompareStockHits;

document.querySelectorAll('.radar-btn').forEach(b => b.onclick = () => {
  const r = b.dataset.radar;
  state.screenerSearch = '';
  state.screenerCountry = 'all';
  state.screenerSector = 'all';
  state.screenerSignal = 'all';
  if (r === 'cee_value') { state.screenerTier = 'cee_baltic'; state.screenerSort = 'pb_asc'; }
  else if (r === 'div_arist') { state.screenerTier = 'high_div'; state.screenerSort = 'div_desc'; }
  else if (r === 'momentum') { state.screenerTier = 'all'; state.screenerSort = 'chg_desc'; }
  else if (r === 'graham_top') { state.screenerTier = 'graham'; state.screenerSort = 'score_desc'; }
  document.getElementById('stockSearch').value = '';
  document.getElementById('screenerCountry').value = state.screenerCountry;
  document.getElementById('screenerSector').value = state.screenerSector;
  document.getElementById('screenerSort').value = state.screenerSort;
  renderScreener();
});

document.querySelectorAll('.mtf-btn').forEach(b => b.onclick = () => {
  state.modalTf = b.dataset.mtf;
  resetZoomState(state.modalZoom);
  if (state.modalTf === '15m' && state.modalChartType === 'line') state.modalChartType = 'candle';
  renderModalChart();
  if (state.modalStockId) fetchStockChartIfLive(state.modalStockId, state.modalTf);
});
document.querySelectorAll('.mtype-btn').forEach(b => b.onclick = () => {
  state.modalChartType = b.dataset.mtype;
  renderModalChart();
});
document.getElementById('btnModalEma50').onclick = () => {
  state.showEma50 = !state.showEma50;
  renderModalChart();
};
document.getElementById('btnModalSma180').onclick = () => {
  state.showSma180 = !state.showSma180;
  renderModalChart();
};
document.getElementById('btnModalBb').onclick = () => {
  state.showBb = !state.showBb;
  renderModalChart();
};
document.getElementById('btnModalPivots').onclick = () => {
  state.showPivots = !state.showPivots;
  renderModalChart();
};
document.getElementById('btnModalFib').onclick = () => {
  state.showFib = !state.showFib;
  renderModalChart();
};
document.getElementById('btnModalVwap').onclick = () => {
  state.showVwap = !state.showVwap;
  renderModalChart();
};
document.getElementById('btnModalMacd').onclick = () => {
  state.showMacd = !state.showMacd;
  renderModalChart();
};
document.getElementById('btnModalRsi').onclick = () => {
  state.showRsi = !state.showRsi;
  renderModalChart();
};
document.getElementById('btnModalDrawLevel').onclick = () => {
  state.drawMode = !state.drawMode;
  if (state.drawMode) showSwipeToast('Zeichenmodus aktiv: Auf Chart klicken für Preislinie');
  renderModalChart();
};
document.getElementById('btnModalClearLevels').onclick = () => {
  if (!state.modalStockId) return;
  clearUserPriceLevels(`S:${state.modalStockId}`);
  renderModalChart();
};
document.getElementById('btnExportModalPng').onclick = () => {
  const st = STOCK_BY_ID[state.modalStockId];
  if (!st) return;
  const m = MARKET_BY_CODE[st.marketCode];
  exportChartPng(
    document.getElementById('modalChartCanvas'),
    document.getElementById('modalMacdCanvas'),
    `${st.t} — ${st.n} (${state.modalTf})`,
    `${fmtPrice(st.p, st.currency)} (${fmtPct(st.c)}) · ${m ? m.indexName : ''} · KGV ${fmtNum(st.pe, 1)} · KBV ${fmtNum(st.pb, 2)}×`
  );
};
document.getElementById('btnComparePeers').onclick = () => {
  const st = STOCK_BY_ID[state.modalStockId];
  if (!st) return;
  const peers = getStockPeers(st, 4);
  state.compareStockIds = [st.id, ...peers.map(p => p.id)].slice(0, 6);
  state.compareMode = 'stocks';
  closeStockModal();
  switchTab('compare');
};
document.getElementById('btnApplyCrvQty').onclick = () => {
  const qtyInput = document.getElementById('modalQty');
  if (!qtyInput) return;
  qtyInput.value = Math.max(1, lastCrvQty || 1);
  if (typeof qtyInput.oninput === 'function') qtyInput.oninput();
  showSwipeToast(`${qtyInput.value} Stk. übernommen`);
};

document.getElementById('btnDismissAlerts').onclick = () => {
  lastOrderExecutionMsg = '';
  state.alerts.forEach(a => { if (a.triggered) a.dismissed = true; });
  persist();
  checkAlerts();
};

const divGoalInp = document.getElementById('portDivGoalInput');
if (divGoalInp) {
  divGoalInp.oninput = (e) => {
    const val = Number(e.target.value);
    if (Number.isFinite(val) && val >= 5) {
      state.monthlyDivGoalEur = val;
      persist();
      renderPortfolioAndWatchlist();
    }
  };
}
const btnCheckOrd = document.getElementById('btnCheckOrdersNow');
if (btnCheckOrd) {
  btnCheckOrd.onclick = () => checkPendingOrders(true);
}

document.getElementById('fxAmount').oninput = renderFxConverter;
document.getElementById('fxFrom').onchange = renderFxConverter;
document.getElementById('fxTo').onchange = renderFxConverter;
['dripStart', 'dripMonthly', 'dripYears', 'dripRate'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.oninput = renderDripCalculator;
});
document.getElementById('btnDripSyncDepot').onclick = () => {
  const el = document.getElementById('dripStart');
  if (el) {
    el.value = Math.max(0, Math.round(lastDepotTotalEur));
    renderDripCalculator();
    showSwipeToast(`Depotwert (€${fmtNum(lastDepotTotalEur, 0)}) geladen`);
  }
};
document.getElementById('btnExportCsv').onclick = exportPortfolioCsv;
document.getElementById('btnExportJson').onclick = exportStateJson;
document.getElementById('btnImportJson').onclick = () => document.getElementById('inputImportJson').click();
document.getElementById('inputImportJson').onchange = (e) => {
  const file = e.target.files && e.target.files[0];
  if (file) importStateJson(file);
  e.target.value = '';
};
document.querySelectorAll('.stress-btn').forEach(b => b.onclick = () => {
  state.stressScenario = b.dataset.stress;
  renderPortfolioAndWatchlist();
});
document.querySelectorAll('.rebal-mode-btn').forEach(b => b.onclick = () => {
  state.rebalanceMode = b.dataset.rebal;
  renderPortfolioAndWatchlist();
});
document.querySelectorAll('.divtax-btn').forEach(b => b.onclick = () => {
  state.divTaxMode = b.dataset.divtax;
  persist();
  renderPortfolioAndWatchlist();
});
document.querySelectorAll('.alloc-mode-btn').forEach(b => b.onclick = () => {
  state.allocMode = b.dataset.allocmode;
  persist();
  renderPortfolioAndWatchlist();
});
document.querySelectorAll('.ptf-btn').forEach(b => b.onclick = () => {
  state.portTf = b.dataset.ptf;
  renderPortfolioAndWatchlist();
});
const portBenchSel = document.getElementById('portBenchSelect');
if (portBenchSel) {
  portBenchSel.onchange = (e) => {
    state.portBench = e.target.value;
    renderPortfolioAndWatchlist();
  };
}
const wlSortSel = document.getElementById('watchlistSort');
if (wlSortSel) {
  wlSortSel.onchange = (e) => {
    state.watchlistSort = e.target.value;
    persist();
    renderPortfolioAndWatchlist();
  };
}
document.getElementById('btnClearTradeLog').onclick = () => {
  state.tradeLog = [];
  persist();
  renderPortfolioAndWatchlist();
};
document.getElementById('btnCompareWatchlist').onclick = () => {
  const ids = state.watchlist.filter(id => !!STOCK_BY_ID[id]).slice(0, 6);
  if (!ids.length) {
    showSwipeToast('Watchlist ist leer');
    return;
  }
  state.compareStockIds = ids;
  state.compareMode = 'stocks';
  switchTab('compare');
};

document.getElementById('btnCloseModal').onclick = closeStockModal;
document.getElementById('tradeModal').onclick = (e) => { if (e.target.id === 'tradeModal') closeStockModal(); };
document.getElementById('btnModalWatch').onclick = () => { if (state.modalStockId) toggleWatchlist(state.modalStockId); };
document.getElementById('btnModalCompare').onclick = () => {
  if (!state.modalStockId) return;
  const id = state.modalStockId;
  if (!state.compareStockIds.includes(id)) {
    if (state.compareStockIds.length >= 6) state.compareStockIds.shift();
    state.compareStockIds.push(id);
  }
  state.compareMode = 'stocks';
  closeStockModal();
  switchTab('compare');
};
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
const ordTypeSel = document.getElementById('modalOrderType');
if (ordTypeSel) {
  ordTypeSel.onchange = () => {
    const st = STOCK_BY_ID[state.modalStockId];
    const lp = document.getElementById('modalOrderLimitPrice');
    if (!st || !lp) return;
    const dec = st.p < 2 ? 3 : 2;
    if (ordTypeSel.value === 'STOP_LOSS') {
      const sl = Number(document.getElementById('crvStopLoss')?.value);
      lp.value = Number.isFinite(sl) && sl > 0 ? sl.toFixed(dec) : (st.p * 0.94).toFixed(dec);
    } else if (ordTypeSel.value === 'TAKE_PROFIT') {
      const tgt = Number(document.getElementById('crvTarget')?.value);
      lp.value = Number.isFinite(tgt) && tgt > 0 ? tgt.toFixed(dec) : (st.p * 1.12).toFixed(dec);
    } else {
      lp.value = (st.p * 0.97).toFixed(dec);
    }
  };
}
const btnFillOrdCrv = document.getElementById('btnFillOrderFromCrv');
if (btnFillOrdCrv) {
  btnFillOrdCrv.onclick = () => {
    const st = STOCK_BY_ID[state.modalStockId];
    if (!st) return;
    const dec = st.p < 2 ? 3 : 2;
    const qtyInp = document.getElementById('modalQty');
    if (qtyInp && lastCrvQty > 0) {
      qtyInp.value = Math.max(1, lastCrvQty);
      if (typeof qtyInp.oninput === 'function') qtyInp.oninput();
    }
    const typeEl = document.getElementById('modalOrderType');
    const lpEl = document.getElementById('modalOrderLimitPrice');
    const held = state.portfolio.some(p => p.id === st.id);
    if (typeEl && lpEl) {
      if (held) {
        typeEl.value = 'STOP_LOSS';
        const sl = Number(document.getElementById('crvStopLoss')?.value);
        lpEl.value = Number.isFinite(sl) && sl > 0 ? sl.toFixed(dec) : (st.p * 0.94).toFixed(dec);
      } else {
        typeEl.value = 'LIMIT_BUY';
        lpEl.value = Math.max(0.01, st.p * 0.97).toFixed(dec);
      }
    }
    showSwipeToast('CRV-Werte in Order übernommen ✓');
  };
}
const btnPlaceOrd = document.getElementById('btnPlacePaperOrder');
if (btnPlaceOrd) {
  btnPlaceOrd.onclick = () => {
    const st = STOCK_BY_ID[state.modalStockId];
    if (!st) return;
    const type = document.getElementById('modalOrderType')?.value || 'LIMIT_BUY';
    const targetPrice = Number(document.getElementById('modalOrderLimitPrice')?.value);
    const qty = Math.max(1, parseInt(document.getElementById('modalQty')?.value || '1', 10) || 1);
    if (placePaperOrder(st.id, type, qty, targetPrice)) {
      showSwipeToast('Order angelegt ✓');
      closeStockModal();
      switchTab('portfolio');
    }
  };
}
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
  logTrade('BUY', st, qty, st.p, null);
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
  editingPosId = null;
  persist();
  renderPortfolioAndWatchlist();
};

window.addEventListener('resize', () => {
  if (state.activeTab === 'markets') renderMarketDetail();
  if (state.activeTab === 'screener' && state.showScatter) drawScreenerScatterPlot(lastScreenerList);
  if (state.activeTab === 'compare') drawCompareChart();
  if (state.activeTab === 'portfolio') renderPortfolioAndWatchlist();
  if (state.modalStockId) renderModalChart();
});

window.__euroboerseHandleBack = () => {
  if (quickSearchOpen) {
    closeQuickSearch();
    return true;
  }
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

restoreCustomStocks();
initScreenerDropdowns();
updateAutoDiscoverUi();
checkAlerts();
refreshAll();
fetchLiveData(false).then(() => {
  if (state.autoDiscoverStocks && state.liveConnected) {
    setTimeout(() => discoverNewEuStocksBatch(2, false), 3500);
  }
});
setInterval(() => fetchLiveData(false), 60_000);
setInterval(() => {
  if (state.autoDiscoverStocks && state.liveConnected) {
    discoverNewEuStocksBatch(1, false);
  }
}, 75_000);
