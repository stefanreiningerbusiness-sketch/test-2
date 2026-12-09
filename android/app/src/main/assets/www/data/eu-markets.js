// Complete dataset of all 27 European Union stock markets & 135 flagship equities
// Includes verified Yahoo Finance symbols for live market quotes & charts + optional EODHD symbols
// Eurozone: 21 countries (incl. Croatia 2023 & Bulgaria since Jan 1, 2026) · Non-Euro EU: 6 (HUF, RON, PLN, CZK, SEK, DKK)

export const FX_PER_EUR = {
  EUR: 1,
  HUF: 368.08,
  RON: 5.349,
  PLN: 4.4498,
  CZK: 24.453,
  SEK: 11.243,
  DKK: 7.4742
};

export const CURR_SYMBOL = {
  EUR: '€',
  HUF: 'Ft',
  RON: 'RON',
  PLN: 'zł',
  CZK: 'Kč',
  SEK: 'kr',
  DKK: 'kr'
};

export const RAW_MARKETS = [
  {
    code: 'DE', flag: '🇩🇪', nameDE: 'Deutschland', nameEN: 'Germany',
    exchange: 'Börse Frankfurt (Xetra)', mic: 'XETR', city: 'Frankfurt',
    indexName: 'DAX 40', yahooIndex: '^GDAXI', indexMode: 'direct',
    indexValue: 26048.26, changePct: 0.64, ytdPct: 14.2,
    currency: 'EUR', eurozone: true, region: 'west', tier: 'large',
    mcapEurBn: 2180, pe: 14.8, divYield: 3.1, hours: '09:00–17:30 CET',
    summaryDE: 'Größter Aktienmarkt der Eurozone mit globalen Industrie-, Software- und Versicherungsführern auf Xetra.',
    summaryEN: 'Largest Eurozone equity market featuring global industrial, software, and insurance leaders on Xetra.',
    stocks: [
      { t: 'SAP', y: 'SAP.DE', n: 'SAP SE', s: 'Technologie', p: 192.96, c: 1.15, m: 235.0, pe: 32.2, d: 1.1 },
      { t: 'SIE', y: 'SIE.DE', n: 'Siemens AG', s: 'Industrie', p: 268.00, c: 0.78, m: 212.0, pe: 19.8, d: 2.3 },
      { t: 'ALV', y: 'ALV.DE', n: 'Allianz SE', s: 'Finanzen', p: 474.10, c: 0.42, m: 183.0, pe: 13.5, d: 4.1 },
      { t: 'DTE', y: 'DTE.DE', n: 'Deutsche Telekom', s: 'Telekom', p: 27.02, c: 0.31, m: 134.0, pe: 15.1, d: 3.1 },
      { t: 'RHM', y: 'RHM.DE', n: 'Rheinmetall AG', s: 'Industrie', p: 792.30, c: 1.92, m: 34.5, pe: 33.4, d: 1.0 }
    ]
  },
  {
    code: 'FR', flag: '🇫🇷', nameDE: 'Frankreich', nameEN: 'France',
    exchange: 'Euronext Paris', mic: 'XPAR', city: 'Paris',
    indexName: 'CAC 40', yahooIndex: '^FCHI', indexMode: 'direct',
    indexValue: 8397.33, changePct: 0.38, ytdPct: 7.4,
    currency: 'EUR', eurozone: true, region: 'west', tier: 'large',
    mcapEurBn: 3040, pe: 15.6, divYield: 3.0, hours: '09:00–17:30 CET',
    summaryDE: 'Größter EU-Markt nach Marktkapitalisierung, stark geprägt von Luxusgütern, Luftfahrt und Energie.',
    summaryEN: 'Largest EU exchange by market capitalization, anchored by luxury, aerospace, and energy titans.',
    stocks: [
      { t: 'MC', y: 'MC.PA', n: 'LVMH Moët Hennessy', s: 'Konsum', p: 397.70, c: 0.54, m: 198.0, pe: 18.8, d: 2.9 },
      { t: 'RMS', y: 'RMS.PA', n: 'Hermès International', s: 'Konsum', p: 1252.00, c: 0.89, m: 131.0, pe: 34.4, d: 1.1 },
      { t: 'TTE', y: 'TTE.PA', n: 'TotalEnergies SE', s: 'Energie', p: 80.93, c: -0.24, m: 186.0, pe: 9.8, d: 4.5 },
      { t: 'SU', y: 'SU.PA', n: 'Schneider Electric', s: 'Industrie', p: 230.35, c: 0.96, m: 132.0, pe: 26.9, d: 1.6 },
      { t: 'AIR', y: 'AIR.PA', n: 'Airbus SE', s: 'Industrie', p: 202.00, c: 0.45, m: 159.0, pe: 25.6, d: 1.2 }
    ]
  },
  {
    code: 'NL', flag: '🇳🇱', nameDE: 'Niederlande', nameEN: 'Netherlands',
    exchange: 'Euronext Amsterdam', mic: 'XAMS', city: 'Amsterdam',
    indexName: 'AEX', yahooIndex: '^AEX', indexMode: 'direct',
    indexValue: 1122.97, changePct: 0.82, ytdPct: 11.8,
    currency: 'EUR', eurozone: true, region: 'west', tier: 'large',
    mcapEurBn: 1120, pe: 18.2, divYield: 2.6, hours: '09:00–17:30 CET',
    summaryDE: 'Europas Halbleiter- und Fintech-Drehscheibe rund um ASML, Adyen und globale Konzerne.',
    summaryEN: 'Europe’s semiconductor and fintech hub led by ASML, Adyen, and multinational blue chips.',
    stocks: [
      { t: 'ASML', y: 'ASML.AS', n: 'ASML Holding NV', s: 'Technologie', p: 1202.40, c: 1.48, m: 472.0, pe: 38.4, d: 0.7 },
      { t: 'SHELL', y: 'SHELL.AS', n: 'Shell plc', s: 'Energie', p: 45.83, c: -0.18, m: 282.0, pe: 11.4, d: 3.4 },
      { t: 'ADYEN', y: 'ADYEN.AS', n: 'Adyen NV', s: 'Technologie', p: 847.30, c: 1.12, m: 26.4, pe: 34.8, d: 0.0 },
      { t: 'INGA', y: 'INGA.AS', n: 'ING Groep NV', s: 'Finanzen', p: 27.92, c: 0.65, m: 88.2, pe: 10.9, d: 4.8 },
      { t: 'PRX', y: 'PRX.AS', n: 'Prosus NV', s: 'Technologie', p: 32.06, c: 0.74, m: 79.8, pe: 16.7, d: 0.4 }
    ]
  },
  {
    code: 'IT', flag: '🇮🇹', nameDE: 'Italien', nameEN: 'Italy',
    exchange: 'Borsa Italiana (Euronext Milan)', mic: 'XMIL', city: 'Mailand',
    indexName: 'FTSE MIB', yahooIndex: 'FTSEMIB.MI', indexMode: 'direct',
    indexValue: 50544.18, changePct: 0.51, ytdPct: 16.4,
    currency: 'EUR', eurozone: true, region: 'south', tier: 'large',
    mcapEurBn: 845, pe: 10.9, divYield: 4.8, hours: '09:00–17:30 CET',
    summaryDE: 'Dividendenstarker Markt mit dynamischen Großbanken, Versorgern und Ikonen wie Ferrari.',
    summaryEN: 'High-dividend exchange propelled by resilient major banks, utilities, and icons like Ferrari.',
    stocks: [
      { t: 'UCG', y: 'UCG.MI', n: 'UniCredit SpA', s: 'Finanzen', p: 80.80, c: 1.04, m: 128.0, pe: 9.2, d: 4.4 },
      { t: 'ISP', y: 'ISP.MI', n: 'Intesa Sanpaolo', s: 'Finanzen', p: 5.82, c: 0.62, m: 104.0, pe: 9.8, d: 6.2 },
      { t: 'RACE', y: 'RACE.MI', n: 'Ferrari NV', s: 'Konsum', p: 378.95, c: 0.34, m: 68.4, pe: 43.2, d: 0.7 },
      { t: 'ENEL', y: 'ENEL.MI', n: 'Enel SpA', s: 'Versorger', p: 10.03, c: 0.28, m: 102.0, pe: 12.6, d: 4.9 },
      { t: 'ENI', y: 'ENI.MI', n: 'Eni SpA', s: 'Energie', p: 24.72, c: -0.35, m: 78.5, pe: 10.4, d: 4.6 }
    ]
  },
  {
    code: 'ES', flag: '🇪🇸', nameDE: 'Spanien', nameEN: 'Spain',
    exchange: 'Bolsa de Madrid (BME)', mic: 'XMAD', city: 'Madrid',
    indexName: 'IBEX 35', yahooIndex: '^IBEX', indexMode: 'direct',
    indexValue: 19526.80, changePct: 0.44, ytdPct: 15.1,
    currency: 'EUR', eurozone: true, region: 'south', tier: 'large',
    mcapEurBn: 790, pe: 11.7, divYield: 4.5, hours: '09:00–17:30 CET',
    summaryDE: 'Stark in Einzelhandel (Inditex), erneuerbarer Energie (Iberdrola) und internationalem Banking.',
    summaryEN: 'Anchored by global retail (Inditex), renewables (Iberdrola), and Latin-America-linked banks.',
    stocks: [
      { t: 'ITX', y: 'ITX.MC', n: 'Inditex SA', s: 'Konsum', p: 60.02, c: 0.61, m: 187.0, pe: 28.4, d: 2.8 },
      { t: 'IBE', y: 'IBE.MC', n: 'Iberdrola SA', s: 'Versorger', p: 23.21, c: 0.43, m: 148.0, pe: 19.8, d: 3.1 },
      { t: 'SAN', y: 'SAN.MC', n: 'Banco Santander', s: 'Finanzen', p: 10.78, c: 0.93, m: 164.0, pe: 9.8, d: 2.8 },
      { t: 'BBVA', y: 'BBVA.MC', n: 'BBVA SA', s: 'Finanzen', p: 22.33, c: 0.54, m: 128.0, pe: 9.4, d: 4.1 },
      { t: 'AMS', y: 'AMS.MC', n: 'Amadeus IT Group', s: 'Technologie', p: 64.52, c: -0.22, m: 29.0, pe: 22.1, d: 2.0 }
    ]
  },
  {
    code: 'SE', flag: '🇸🇪', nameDE: 'Schweden', nameEN: 'Sweden',
    exchange: 'Nasdaq Stockholm', mic: 'XSTO', city: 'Stockholm',
    indexName: 'OMXS30', yahooIndex: '^OMX', indexMode: 'direct',
    indexValue: 3362.59, changePct: 0.58, ytdPct: 10.6,
    currency: 'SEK', eurozone: false, region: 'north', tier: 'large',
    mcapEurBn: 980, pe: 16.9, divYield: 3.2, hours: '09:00–17:30 CET',
    summaryDE: 'Tiefster Kapitalmarkt Nordeuropas mit starker Industriekultur, Beteiligungsgesellschaften und Tech.',
    summaryEN: 'Deepest Nordic capital market with world-class industrials, investment holdings, and tech.',
    stocks: [
      { t: 'INVE-B', y: 'INVE-B.ST', n: 'Investor AB', s: 'Finanzen', p: 417.55, c: 0.72, m: 113.0, pe: 15.2, d: 1.4 },
      { t: 'ATCO-A', y: 'ATCO-A.ST', n: 'Atlas Copco AB', s: 'Industrie', p: 191.00, c: 0.85, m: 82.0, pe: 29.5, d: 1.5 },
      { t: 'VOLV-B', y: 'VOLV-B.ST', n: 'AB Volvo', s: 'Industrie', p: 348.70, c: 0.44, m: 62.8, pe: 12.8, d: 5.4 },
      { t: 'SEB-A', y: 'SEB-A.ST', n: 'SEB AB', s: 'Finanzen', p: 213.90, c: 0.37, m: 39.2, pe: 10.6, d: 4.8 },
      { t: 'ERIC-B', y: 'ERIC-B.ST', n: 'LM Ericsson', s: 'Technologie', p: 107.75, c: -0.41, m: 31.8, pe: 18.4, d: 2.8 }
    ]
  },
  {
    code: 'DK', flag: '🇩🇰', nameDE: 'Dänemark', nameEN: 'Denmark',
    exchange: 'Nasdaq Copenhagen', mic: 'XCSE', city: 'Kopenhagen',
    indexName: 'OMXC25', yahooIndex: '^OMXC25', indexMode: 'direct',
    indexValue: 2002.93, changePct: -0.29, ytdPct: 6.2,
    currency: 'DKK', eurozone: false, region: 'north', tier: 'large',
    mcapEurBn: 690, pe: 21.4, divYield: 2.2, hours: '09:00–17:00 CET',
    summaryDE: 'Geprägt von Pharma (Novo Nordisk), globaler Logistik (DSV, Mærsk) und Windenergie.',
    summaryEN: 'Defined by pharma giant Novo Nordisk, global shipping/logistics (DSV, Mærsk), and wind power.',
    stocks: [
      { t: 'NOVO-B', y: 'NOVO-B.CO', n: 'Novo Nordisk A/S', s: 'Gesundheit', p: 285.15, c: -0.62, m: 170.0, pe: 16.8, d: 3.1 },
      { t: 'DSV', y: 'DSV.CO', n: 'DSV A/S', s: 'Industrie', p: 1462.00, c: 0.48, m: 46.8, pe: 27.4, d: 0.6 },
      { t: 'DANSKE', y: 'DANSKE.CO', n: 'Danske Bank A/S', s: 'Finanzen', p: 373.60, c: 0.52, m: 42.1, pe: 10.8, d: 5.1 },
      { t: 'MAERSK-B', y: 'MAERSK-B.CO', n: 'A.P. Møller-Mærsk', s: 'Industrie', p: 21950.00, c: -0.34, m: 46.5, pe: 9.4, d: 3.2 },
      { t: 'VWS', y: 'VWS.CO', n: 'Vestas Wind Systems', s: 'Energie', p: 152.80, c: 1.18, m: 20.6, pe: 25.2, d: 0.5 }
    ]
  },
  {
    code: 'BE', flag: '🇧🇪', nameDE: 'Belgien', nameEN: 'Belgium',
    exchange: 'Euronext Brussels', mic: 'XBRU', city: 'Brüssel',
    indexName: 'BEL 20', yahooIndex: '^BFX', indexMode: 'direct',
    indexValue: 6294.91, changePct: 0.27, ytdPct: 9.3,
    currency: 'EUR', eurozone: true, region: 'west', tier: 'large',
    mcapEurBn: 345, pe: 15.2, divYield: 3.1, hours: '09:00–17:30 CET',
    summaryDE: 'Biotech-Kompetenzzentrum (Argenx, UCB) gepaart mit Brauereigigant AB InBev und KBC.',
    summaryEN: 'Biopharma hub (Argenx, UCB) alongside global brewer AB InBev and bancassurer KBC.',
    stocks: [
      { t: 'ABI', y: 'ABI.BR', n: 'AB InBev SA', s: 'Konsum', p: 72.02, c: 0.19, m: 144.0, pe: 18.4, d: 1.4 },
      { t: 'ARGX', y: 'ARGX.BR', n: 'argenx SE', s: 'Gesundheit', p: 1100.50, c: 1.24, m: 66.2, pe: 54.5, d: 0.0 },
      { t: 'KBC', y: 'KBC.BR', n: 'KBC Group NV', s: 'Finanzen', p: 109.90, c: 0.58, m: 45.8, pe: 11.8, d: 4.5 },
      { t: 'UCB', y: 'UCB.BR', n: 'UCB SA', s: 'Gesundheit', p: 310.20, c: 0.41, m: 60.4, pe: 36.2, d: 0.6 },
      { t: 'AGS', y: 'AGS.BR', n: 'Ageas SA', s: 'Finanzen', p: 78.65, c: 0.22, m: 14.8, pe: 10.2, d: 4.8 }
    ]
  },
  {
    code: 'FI', flag: '🇫🇮', nameDE: 'Finnland', nameEN: 'Finland',
    exchange: 'Nasdaq Helsinki', mic: 'XHEL', city: 'Helsinki',
    indexName: 'OMXH25', yahooIndex: '^OMXH25', indexMode: 'direct',
    indexValue: 6194.90, changePct: 0.33, ytdPct: 6.8,
    currency: 'EUR', eurozone: true, region: 'north', tier: 'large',
    mcapEurBn: 278, pe: 15.4, divYield: 4.4, hours: '09:00–17:30 CET',
    summaryDE: 'Nordischer Eurozone-Markt mit Nordea, KONE, Nokia und führender Forst- und Bioindustrie.',
    summaryEN: 'Nordic Eurozone exchange led by Nordea, KONE, Nokia, and sustainable forestry leaders.',
    stocks: [
      { t: 'NDA-FI', y: 'NDA-FI.HE', n: 'Nordea Bank Abp', s: 'Finanzen', p: 16.29, c: 0.44, m: 57.0, pe: 9.8, d: 6.2 },
      { t: 'KNEBV', y: 'KNEBV.HE', n: 'KONE Oyj', s: 'Industrie', p: 61.50, c: 0.36, m: 32.6, pe: 25.4, d: 3.1 },
      { t: 'SAMPO', y: 'SAMPO.HE', n: 'Sampo Oyj', s: 'Finanzen', p: 10.52, c: 0.24, m: 27.8, pe: 16.8, d: 4.2 },
      { t: 'NOKIA', y: 'NOKIA.HE', n: 'Nokia Oyj', s: 'Technologie', p: 7.37, c: 0.90, m: 41.0, pe: 17.3, d: 2.2 },
      { t: 'UPM', y: 'UPM.HE', n: 'UPM-Kymmene', s: 'Rohstoffe', p: 21.04, c: -0.45, m: 11.2, pe: 14.5, d: 6.8 }
    ]
  },
  {
    code: 'IE', flag: '🇮🇪', nameDE: 'Irland', nameEN: 'Ireland',
    exchange: 'Euronext Dublin', mic: 'XDUB', city: 'Dublin',
    indexName: 'ISEQ 20', yahooIndex: '^ISEQ', indexMode: 'direct',
    indexValue: 14654.41, changePct: 0.49, ytdPct: 12.1,
    currency: 'EUR', eurozone: true, region: 'west', tier: 'large',
    mcapEurBn: 145, pe: 12.4, divYield: 2.9, hours: '09:00–17:30 CET',
    summaryDE: 'Heimatmarkt von Europas größter Airline Ryanair, irischen Banken sowie Kerry & Kingspan.',
    summaryEN: 'Home market for Europe’s largest airline Ryanair, Irish banks, Kerry Group, and Kingspan.',
    stocks: [
      { t: 'RYA', y: 'RYA.IR', n: 'Ryanair Holdings', s: 'Industrie', p: 25.34, c: 0.88, m: 28.0, pe: 13.1, d: 1.6 },
      { t: 'KRZ', y: 'KRZ.IR', n: 'Kerry Group plc', s: 'Konsum', p: 109.20, c: 0.32, m: 18.8, pe: 20.6, d: 1.2 },
      { t: 'A5G', y: 'A5G.IR', n: 'AIB Group plc', s: 'Finanzen', p: 10.97, c: 0.69, m: 26.2, pe: 8.4, d: 4.5 },
      { t: 'BIRG', y: 'BIRG.IR', n: 'Bank of Ireland', s: 'Finanzen', p: 18.68, c: 0.58, m: 19.0, pe: 8.6, d: 4.8 },
      { t: 'KRX', y: 'KRX.IR', n: 'Kingspan Group', s: 'Industrie', p: 90.50, c: -0.26, m: 16.5, pe: 21.4, d: 0.7 }
    ]
  },
  {
    code: 'PL', flag: '🇵🇱', nameDE: 'Polen', nameEN: 'Poland',
    exchange: 'Warsaw Stock Exchange (GPW)', mic: 'XWAR', city: 'Warschau',
    indexName: 'WIG20', yahooIndex: 'WIG20.WA', indexMode: 'direct',
    indexValue: 4154.46, changePct: 0.94, ytdPct: 13.7,
    currency: 'PLN', eurozone: false, region: 'cee', tier: 'large',
    mcapEurBn: 215, pe: 10.4, divYield: 4.3, hours: '09:00–17:00 CET',
    summaryDE: 'Größte Börse Mittel- und Osteuropas (CEE) mit starkem Banken-, E-Commerce- und Gaming-Ökosystem.',
    summaryEN: 'Largest exchange in Central & Eastern Europe (CEE) with thriving banking, e-commerce, and gaming.',
    stocks: [
      { t: 'PKO', y: 'PKO.WA', n: 'PKO Bank Polski', s: 'Finanzen', p: 111.24, c: 1.21, m: 31.2, pe: 10.4, d: 4.4 },
      { t: 'PKN', y: 'PKN.WA', n: 'ORLEN SA', s: 'Energie', p: 118.16, c: 0.52, m: 30.8, pe: 8.2, d: 5.5 },
      { t: 'DNP', y: 'DNP.WA', n: 'Dino Polska SA', s: 'Konsum', p: 35.97, c: 1.44, m: 8.0, pe: 24.5, d: 0.0 },
      { t: 'ALE', y: 'ALE.WA', n: 'Allegro.eu SA', s: 'Technologie', p: 71.09, c: 0.88, m: 16.9, pe: 23.8, d: 0.0 },
      { t: 'CDR', y: 'CDR.WA', n: 'CD Projekt SA', s: 'Technologie', p: 287.20, c: 1.65, m: 6.4, pe: 36.2, d: 0.5 }
    ]
  },
  {
    code: 'AT', flag: '🇦🇹', nameDE: 'Österreich', nameEN: 'Austria',
    exchange: 'Wiener Börse', mic: 'XWBO', city: 'Wien',
    indexName: 'ATX', yahooIndex: '^ATX', indexMode: 'direct',
    indexValue: 6409.28, changePct: 0.61, ytdPct: 14.9,
    currency: 'EUR', eurozone: true, region: 'west', tier: 'mid',
    mcapEurBn: 132, pe: 9.2, divYield: 5.2, hours: '09:00–17:35 CET',
    summaryDE: 'Brückenkopf nach Osteuropa über Erste Group & RBI, ergänzt durch Wasserkraft (Verbund) und OMV.',
    summaryEN: 'Gateway to CEE banking via Erste Group & RBI, complemented by hydropower (Verbund) and OMV.',
    stocks: [
      { t: 'EBS', y: 'EBS.VI', n: 'Erste Group Bank', s: 'Finanzen', p: 110.10, c: 0.98, m: 44.8, pe: 10.2, d: 4.1 },
      { t: 'VER', y: 'VER.VI', n: 'VERBUND AG', s: 'Versorger', p: 70.90, c: 0.40, m: 24.6, pe: 13.4, d: 4.8 },
      { t: 'OMV', y: 'OMV.VI', n: 'OMV AG', s: 'Energie', p: 70.20, c: -0.19, m: 23.0, pe: 9.2, d: 7.4 },
      { t: 'RBI', y: 'RBI.VI', n: 'Raiffeisen Bank Int.', s: 'Finanzen', p: 60.25, c: 1.12, m: 19.8, pe: 7.6, d: 4.2 },
      { t: 'VOE', y: 'VOE.VI', n: 'voestalpine AG', s: 'Rohstoffe', p: 33.92, c: 0.46, m: 6.0, pe: 12.4, d: 2.8 }
    ]
  },
  {
    code: 'PT', flag: '🇵🇹', nameDE: 'Portugal', nameEN: 'Portugal',
    exchange: 'Euronext Lisbon', mic: 'XLIS', city: 'Lissabon',
    indexName: 'PSI', yahooIndex: 'PSI20.LS', indexMode: 'direct',
    indexValue: 9676.73, changePct: 0.22, ytdPct: 6.4,
    currency: 'EUR', eurozone: true, region: 'south', tier: 'mid',
    mcapEurBn: 82, pe: 13.1, divYield: 4.2, hours: '09:00–17:30 CET',
    summaryDE: 'Fokus auf grüne Energie (EDP, EDPR), Energiehandel (Galp) und Handel (Jerónimo Martins).',
    summaryEN: 'Focused on renewables (EDP, EDPR), energy (Galp), and food retail (Jerónimo Martins).',
    stocks: [
      { t: 'EDP', y: 'EDP.LS', n: 'EDP Energias', s: 'Versorger', p: 5.15, c: 0.29, m: 21.5, pe: 14.4, d: 4.6 },
      { t: 'GALP', y: 'GALP.LS', n: 'Galp Energia SGPS', s: 'Energie', p: 19.00, c: -0.30, m: 14.6, pe: 11.8, d: 3.4 },
      { t: 'JMT', y: 'JMT.LS', n: 'Jerónimo Martins', s: 'Konsum', p: 18.80, c: 0.46, m: 11.8, pe: 17.2, d: 3.5 },
      { t: 'EDPR', y: 'EDPR.LS', n: 'EDP Renováveis', s: 'Versorger', p: 13.73, c: 0.72, m: 14.2, pe: 24.1, d: 1.6 },
      { t: 'BCP', y: 'BCP.LS', n: 'Millennium BCP', s: 'Finanzen', p: 1.105, c: 0.99, m: 16.6, pe: 9.8, d: 3.8 }
    ]
  },
  {
    code: 'GR', flag: '🇬🇷', nameDE: 'Griechenland', nameEN: 'Greece',
    exchange: 'Athens Stock Exchange (ATHEX)', mic: 'XATH', city: 'Athen',
    indexName: 'ATG Composite', yahooIndex: 'GD.AT', indexMode: 'direct',
    indexValue: 2581.84, changePct: 0.86, ytdPct: 18.2,
    currency: 'EUR', eurozone: true, region: 'south', tier: 'mid',
    mcapEurBn: 108, pe: 9.8, divYield: 4.6, hours: '09:30–16:20 CET',
    summaryDE: 'Starker Turnaround-Markt nach Investment-Grade-Rückkehr mit profitablen Banken, PPC & Metlen Energy.',
    summaryEN: 'Strong post-investment-grade comeback led by profitable banks, PPC, and Metlen Energy.',
    stocks: [
      { t: 'ETE', y: 'ETE.AT', n: 'National Bank of Greece', s: 'Finanzen', p: 16.93, c: 1.13, m: 15.5, pe: 8.9, d: 4.4 },
      { t: 'EUROB', y: 'EUROB.AT', n: 'Eurobank Ergasias', s: 'Finanzen', p: 4.93, c: 0.82, m: 18.2, pe: 8.8, d: 3.9 },
      { t: 'TPEIR', y: 'TPEIR.AT', n: 'Piraeus Financial', s: 'Finanzen', p: 9.72, c: 1.10, m: 12.1, pe: 7.4, d: 5.1 },
      { t: 'MTLN', y: 'MTLN.L', n: 'Metlen Energy & Metals', s: 'Industrie', p: 40.62, c: 0.78, m: 5.8, pe: 9.2, d: 4.1 },
      { t: 'PPC', y: 'PPC.AT', n: 'Public Power Corp.', s: 'Versorger', p: 22.92, c: 0.56, m: 8.7, pe: 12.4, d: 2.9 }
    ]
  },
  {
    code: 'CZ', flag: '🇨🇿', nameDE: 'Tschechien', nameEN: 'Czechia',
    exchange: 'Prague Stock Exchange (PSE)', mic: 'XPRA', city: 'Prag',
    indexName: 'PX', yahooIndex: null, indexMode: 'basket',
    indexValue: 1894.50, changePct: 0.48, ytdPct: 16.8,
    currency: 'CZK', eurozone: false, region: 'cee', tier: 'mid',
    mcapEurBn: 64, pe: 11.1, divYield: 5.9, hours: '09:00–16:20 CET',
    summaryDE: 'Bekannt für hohe Dividendenrenditen rund um Energiekonzern ČEZ, Komerční banka und Colt CZ.',
    summaryEN: 'Renowned for high dividend yields anchored by utility ČEZ, Komerční banka, and Colt CZ.',
    stocks: [
      { t: 'CEZ', y: 'CEZ.PR', n: 'ČEZ a.s.', s: 'Versorger', p: 1311.00, c: 0.59, m: 28.8, pe: 16.2, d: 4.6 },
      { t: 'KOMB', y: 'KOMB.PR', n: 'Komerční banka', s: 'Finanzen', p: 960.00, c: 0.45, m: 7.5, pe: 11.2, d: 8.6 },
      { t: 'MONET', y: 'MONET.PR', n: 'Moneta Money Bank', s: 'Finanzen', p: 178.30, c: 0.76, m: 3.7, pe: 12.4, d: 6.4 },
      { t: 'COLT', y: 'COLT.PR', n: 'Colt CZ Group SE', s: 'Industrie', p: 794.00, c: 0.87, m: 1.9, pe: 14.2, d: 4.0 },
      { t: 'KOFOL', y: 'KOFOL.PR', n: 'Kofola ČeskoSlovensko', s: 'Konsum', p: 490.00, c: 0.26, m: 0.45, pe: 15.8, d: 4.8 }
    ]
  },
  {
    code: 'HU', flag: '🇭🇺', nameDE: 'Ungarn', nameEN: 'Hungary',
    exchange: 'Budapest Stock Exchange (BÉT)', mic: 'XBUD', city: 'Budapest',
    indexName: 'BUX', yahooIndex: '^BUX.BD', indexMode: 'direct',
    indexValue: 146781.08, changePct: 1.18, ytdPct: 22.4,
    currency: 'HUF', eurozone: false, region: 'cee', tier: 'mid',
    mcapEurBn: 46, pe: 7.6, divYield: 4.8, hours: '09:00–17:00 CET',
    summaryDE: 'Dynamischer CEE-Markt mit vier Blue-Chip-Säulen: OTP Bank (CEE-Marktführer), MOL, Richter Gedeon & Magyar Telekom.',
    summaryEN: 'Dynamic CEE exchange led by four blue-chip pillars: OTP Bank, MOL Group, Richter Gedeon, and Magyar Telekom.',
    stocks: [
      { t: 'OTP', y: 'OTP.BD', n: 'OTP Bank Nyrt.', s: 'Finanzen', p: 41030.00, c: 1.47, m: 31.2, pe: 8.4, d: 3.2 },
      { t: 'MOL', y: 'MOL.BD', n: 'MOL Group Nyrt.', s: 'Energie', p: 4722.00, c: 0.63, m: 10.5, pe: 7.8, d: 6.8 },
      { t: 'RICHTER', y: 'RICHTER.BD', n: 'Richter Gedeon Nyrt.', s: 'Gesundheit', p: 9765.00, c: 0.93, m: 4.9, pe: 9.2, d: 4.2 },
      { t: 'MTELEKOM', y: 'MTELEKOM.BD', n: 'Magyar Telekom', s: 'Telekom', p: 1086.00, c: 1.28, m: 2.8, pe: 8.1, d: 6.4 },
      { t: '4IG', y: '4IG.BD', n: '4iG Nyrt.', s: 'Technologie', p: 1695.00, c: 1.92, m: 1.38, pe: 15.5, d: 0.0 }
    ]
  },
  {
    code: 'RO', flag: '🇷🇴', nameDE: 'Rumänien', nameEN: 'Romania',
    exchange: 'Bucharest Stock Exchange (BVB)', mic: 'XBSE', city: 'Bukarest',
    indexName: 'BET', yahooIndex: 'TVBETETF.RO', indexMode: 'etf_proxy',
    indexValue: 58.52, changePct: 1.06, ytdPct: 19.6,
    currency: 'RON', eurozone: false, region: 'cee', tier: 'mid',
    mcapEurBn: 51, pe: 9.4, divYield: 6.7, hours: '09:45–17:45 CET',
    summaryDE: 'Einer der renditestärksten EU-Märkte nach dem Rekord-IPO von Hidroelectrica; Live-Index über TVBETETF.RO (1:1 BET-Tracker).',
    summaryEN: 'One of the EU’s top-yielding exchanges following Hidroelectrica’s IPO; live index tracked via TVBETETF.RO (1:1 BET ETF).',
    stocks: [
      { t: 'H2O', y: 'H2O.RO', n: 'Hidroelectrica SA', s: 'Versorger', p: 194.60, c: 0.89, m: 16.4, pe: 13.6, d: 7.8 },
      { t: 'TLV', y: 'TLV.RO', n: 'Banca Transilvania', s: 'Finanzen', p: 36.88, c: 1.38, m: 6.3, pe: 8.2, d: 5.4 },
      { t: 'SNP', y: 'SNP.RO', n: 'OMV Petrom SA', s: 'Energie', p: 1.332, c: 0.95, m: 15.5, pe: 10.2, d: 6.8 },
      { t: 'SNG', y: 'SNG.RO', n: 'Romgaz SA', s: 'Energie', p: 18.44, c: 0.71, m: 13.2, pe: 9.9, d: 4.8 },
      { t: 'SNN', y: 'SNN.RO', n: 'Nuclearelectrica SA', s: 'Versorger', p: 56.20, c: 0.57, m: 3.2, pe: 9.1, d: 6.9 }
    ]
  },
  {
    code: 'LU', flag: '🇱🇺', nameDE: 'Luxemburg', nameEN: 'Luxembourg',
    exchange: 'Luxembourg Stock Exchange (LuxSE)', mic: 'XLUX', city: 'Luxemburg',
    indexName: 'LuxX', yahooIndex: null, indexMode: 'basket',
    indexValue: 1468.20, changePct: 0.19, ytdPct: 5.4,
    currency: 'EUR', eurozone: true, region: 'west', tier: 'mid',
    mcapEurBn: 58, pe: 11.3, divYield: 3.8, hours: '09:00–17:30 CET',
    summaryDE: 'Weltweit führend für Green Bonds; der Aktienindex LuxX umfasst ArcelorMittal, SES, Aperam, RTL & Reinet.',
    summaryEN: 'Global leader in green bonds; its LuxX equity benchmark includes ArcelorMittal, SES, Aperam, RTL & Reinet.',
    stocks: [
      { t: 'MT', y: 'MT.AS', n: 'ArcelorMittal SA', s: 'Rohstoffe', p: 57.90, c: 0.44, m: 49.0, pe: 11.4, d: 1.5 },
      { t: 'APAM', y: 'APAM.AS', n: 'Aperam SA', s: 'Rohstoffe', p: 32.72, c: 0.25, m: 2.4, pe: 12.6, d: 6.2 },
      { t: 'SESG', y: 'SESG.PA', n: 'SES SA', s: 'Telekom', p: 4.65, c: -0.62, m: 2.0, pe: 9.4, d: 9.6 },
      { t: 'RRTL', y: 'RRTL.DE', n: 'RTL Group SA', s: 'Konsum', p: 30.35, c: 0.16, m: 4.7, pe: 11.0, d: 8.8 },
      { t: 'REINET', y: 'REINA.AS', n: 'Reinet Investments', s: 'Finanzen', p: 24.35, c: 0.38, m: 4.8, pe: 8.9, d: 1.6 }
    ]
  },
  {
    code: 'HR', flag: '🇭🇷', nameDE: 'Kroatien', nameEN: 'Croatia',
    exchange: 'Zagreb Stock Exchange (ZSE)', mic: 'XZAG', city: 'Zagreb',
    indexName: 'CROBEX', yahooIndex: 'ECDC.DE', indexMode: 'etf_proxy',
    indexValue: 3285.40, changePct: 0.74, ytdPct: 21.3,
    currency: 'EUR', eurozone: true, region: 'cee', tier: 'small',
    mcapEurBn: 26, pe: 12.6, divYield: 3.9, hours: '09:00–16:00 CET',
    summaryDE: 'Seit 2023 im Euro-Raum; Live-Index über Expat Croatia CROBEX ETF (ECDC.DE) + Hrvatski Telekom (3HT.F).',
    summaryEN: 'Eurozone member since 2023; live index via Expat Croatia CROBEX ETF (ECDC.DE) plus Hrvatski Telekom (3HT.F).',
    stocks: [
      { t: 'HT', y: '3HT.F', eod: 'HT.ZSE', n: 'Hrvatski Telekom', s: 'Telekom', p: 42.00, c: 0.24, m: 3.28, pe: 18.4, d: 4.2 },
      { t: 'KOEI', y: null, eod: 'KOEI.ZSE', n: 'Končar Elektroindustrija', s: 'Industrie', p: 448.00, c: 1.59, m: 1.15, pe: 14.2, d: 1.4 },
      { t: 'PODR', y: null, eod: 'PODR.ZSE', n: 'Podravka d.d.', s: 'Konsum', p: 158.50, c: 0.44, m: 1.13, pe: 15.8, d: 2.1 },
      { t: 'RIVP', y: null, eod: 'RIVP.ZSE', n: 'Valamar Riviera', s: 'Konsum', p: 5.64, c: 0.71, m: 0.71, pe: 16.5, d: 3.9 },
      { t: 'ATGR', y: null, eod: 'ATGR.ZSE', n: 'Atlantic Grupa', s: 'Konsum', p: 53.00, c: 0.38, m: 0.70, pe: 17.9, d: 2.4 }
    ]
  },
  {
    code: 'SI', flag: '🇸🇮', nameDE: 'Slowenien', nameEN: 'Slovenia',
    exchange: 'Ljubljana Stock Exchange (LJSE)', mic: 'XLJU', city: 'Ljubljana',
    indexName: 'SBITOP', yahooIndex: 'ICSLOETF.RO', indexMode: 'etf_proxy',
    indexValue: 1842.90, changePct: 0.92, ytdPct: 24.5,
    currency: 'EUR', eurozone: true, region: 'cee', tier: 'small',
    mcapEurBn: 13.4, pe: 8.9, divYield: 5.8, hours: '09:00–15:30 CET',
    summaryDE: 'Kleiner, hochprofitabler Eurozone-Markt; Live-Index via InterCapital SBITOP ETF (ICSLOETF.RO) + Krka & NLB live.',
    summaryEN: 'Compact, high-dividend Eurozone market; live index via InterCapital SBITOP ETF (ICSLOETF.RO) plus live Krka & NLB.',
    stocks: [
      { t: 'KRKG', y: 'KRK.WA', yCurr: 'PLN', eod: 'KRKG.LJSE', n: 'Krka d.d.', s: 'Gesundheit', p: 152.50, c: 0.99, m: 4.98, pe: 12.1, d: 5.1 },
      { t: 'NLBR', y: 'NLB.L', yCurr: 'EUR', eod: 'NLBR.LJSE', n: 'NLB d.d. (GDR)', s: 'Finanzen', p: 11.20, c: 1.19, m: 2.72, pe: 5.4, d: 8.1 },
      { t: 'PETG', y: null, eod: 'PETG.LJSE', n: 'Petrol d.d.', s: 'Energie', p: 36.40, c: 0.55, m: 1.51, pe: 10.8, d: 5.2 },
      { t: 'ZVTG', y: null, eod: 'ZVTG.LJSE', n: 'Zavarovalnica Triglav', s: 'Finanzen', p: 44.80, c: 0.67, m: 1.02, pe: 9.6, d: 5.6 },
      { t: 'POSR', y: null, eod: 'POSR.LJSE', n: 'Sava Re d.d.', s: 'Finanzen', p: 46.20, c: 0.87, m: 0.79, pe: 9.1, d: 4.5 }
    ]
  },
  {
    code: 'BG', flag: '🇧🇬', nameDE: 'Bulgarien', nameEN: 'Bulgaria',
    exchange: 'Bulgarian Stock Exchange (BSE Sofia)', mic: 'XBUL', city: 'Sofia',
    indexName: 'SOFIX', yahooIndex: 'BGX.DE', indexMode: 'etf_proxy',
    indexValue: 962.45, changePct: 0.83, ytdPct: 17.8,
    currency: 'EUR', eurozone: true, region: 'cee', tier: 'small',
    mcapEurBn: 9.2, pe: 10.2, divYield: 3.6, hours: '08:30–16:00 CET',
    summaryDE: 'Seit 01.01.2026 in der Eurozone (21. Mitglied)! Live-Index über Expat Bulgaria SOFIX ETF (BGX.DE) + Shelly Group live.',
    summaryEN: 'Joined the Eurozone on Jan 1, 2026 (21st member)! Live index via Expat Bulgaria SOFIX ETF (BGX.DE) plus live Shelly Group.',
    stocks: [
      { t: 'SLYG', y: 'SLYG.DE', eod: 'SLYG.SOF', n: 'Shelly Group SE', s: 'Technologie', p: 66.00, c: 1.61, m: 1.19, pe: 28.4, d: 0.7 },
      { t: 'SFA', y: null, eod: 'SFA.SOF', n: 'Sopharma AD', s: 'Gesundheit', p: 3.18, c: 0.63, m: 0.57, pe: 11.4, d: 4.2 },
      { t: 'FIB', y: null, eod: 'FIB.SOF', n: 'First Investment Bank', s: 'Finanzen', p: 2.34, c: 0.86, m: 0.35, pe: 5.2, d: 0.0 },
      { t: 'BSE', y: null, eod: 'BSE.SOF', n: 'Bulgarian Stock Exchange', s: 'Finanzen', p: 4.28, c: 0.47, m: 0.06, pe: 14.1, d: 4.8 },
      { t: 'ATER', y: null, eod: 'ATER.SOF', n: 'Advance Terrafund REIT', s: 'Immobilien', p: 1.72, c: 0.29, m: 0.15, pe: 12.8, d: 6.9 }
    ]
  },
  {
    code: 'EE', flag: '🇪🇪', nameDE: 'Estland', nameEN: 'Estonia',
    exchange: 'Nasdaq Tallinn', mic: 'XTAL', city: 'Tallinn',
    indexName: 'OMX Tallinn (OMXTGI)', yahooIndex: '^OMXTGI', indexMode: 'direct',
    indexValue: 2221.87, changePct: 0.41, ytdPct: 8.1,
    currency: 'EUR', eurozone: true, region: 'baltic', tier: 'small',
    mcapEurBn: 5.4, pe: 11.8, divYield: 4.1, hours: '09:00–15:00 CET',
    summaryDE: 'Digitaler Vorreiter auf der gemeinsamen Nasdaq-Baltic-Plattform mit LHV Group, Coop Pank, Tallink & Merko.',
    summaryEN: 'Digital frontrunner on the unified Nasdaq Baltic platform with LHV Group, Coop Pank, Tallink & Merko.',
    stocks: [
      { t: 'LHV1T', y: 'LHV1T.TL', n: 'LHV Group AS', s: 'Finanzen', p: 3.12, c: 0.82, m: 1.01, pe: 8.4, d: 4.1 },
      { t: 'CPA1T', y: 'CPA1T.TL', n: 'Coop Pank AS', s: 'Finanzen', p: 2.25, c: 0.42, m: 0.23, pe: 7.9, d: 3.8 },
      { t: 'TAL1T', y: 'TAL1T.TL', n: 'Tallink Grupp AS', s: 'Industrie', p: 0.602, c: 0.47, m: 0.45, pe: 9.8, d: 8.9 },
      { t: 'TSM1T', y: 'TSM1T.TL', n: 'Tallinna Sadam', s: 'Industrie', p: 1.226, c: -0.17, m: 0.32, pe: 13.2, d: 6.1 },
      { t: 'MRK1T', y: 'MRK1T.TL', n: 'Merko Ehitus AS', s: 'Industrie', p: 25.20, c: 0.71, m: 0.45, pe: 8.9, d: 5.5 }
    ]
  },
  {
    code: 'LT', flag: '🇱🇹', nameDE: 'Litauen', nameEN: 'Lithuania',
    exchange: 'Nasdaq Vilnius', mic: 'XLIT', city: 'Vilnius',
    indexName: 'OMX Vilnius (OMXVGI)', yahooIndex: '^OMXVGI', indexMode: 'direct',
    indexValue: 1500.93, changePct: 0.56, ytdPct: 11.4,
    currency: 'EUR', eurozone: true, region: 'baltic', tier: 'small',
    mcapEurBn: 5.9, pe: 10.6, divYield: 5.3, hours: '09:00–15:00 CET',
    summaryDE: 'Größter baltischer Markt nach Marktkapitalisierung mit Ignitis grupė & Artea Bankas (ehem. Šiaulių bankas).',
    summaryEN: 'Largest Baltic market by capitalization, led by green utility Ignitis grupė and Artea Bankas (formerly Šiaulių bankas).',
    stocks: [
      { t: 'IGN1L', y: 'IGN1L.VS', n: 'Ignitis grupė AB', s: 'Versorger', p: 22.05, c: 0.64, m: 1.60, pe: 8.2, d: 6.1 },
      { t: 'ROE1L', y: 'ROE1L.VS', n: 'Artea Bankas AB', s: 'Finanzen', p: 0.94, c: 0.91, m: 0.62, pe: 7.4, d: 5.5 },
      { t: 'TEL1L', y: 'TEL1L.VS', n: 'Telia Lietuva AB', s: 'Telekom', p: 2.20, c: 0.30, m: 1.28, pe: 14.8, d: 4.8 },
      { t: 'APG1L', y: 'APG1L.VS', n: 'Apranga APB', s: 'Konsum', p: 3.97, c: 0.48, m: 0.22, pe: 12.1, d: 6.9 },
      { t: 'GRG1L', y: 'GRG1L.VS', n: 'Grigeo Group AB', s: 'Rohstoffe', p: 0.946, c: -0.21, m: 0.13, pe: 9.5, d: 4.2 }
    ]
  },
  {
    code: 'LV', flag: '🇱🇻', nameDE: 'Lettland', nameEN: 'Latvia',
    exchange: 'Nasdaq Riga', mic: 'XRIS', city: 'Riga',
    indexName: 'OMX Riga (OMXRGI)', yahooIndex: '^OMXRGI', indexMode: 'direct',
    indexValue: 1017.92, changePct: -0.14, ytdPct: 4.6,
    currency: 'EUR', eurozone: true, region: 'baltic', tier: 'small',
    mcapEurBn: 1.4, pe: 12.1, divYield: 3.4, hours: '09:00–15:00 CET',
    summaryDE: 'Spezialisierter baltischer Nischenmarkt mit Naturkosmetik (Madara), Funktechnik (SAF Tehnika) & Fintech.',
    summaryEN: 'Specialized Baltic niche exchange with natural cosmetics (Madara), microwave tech (SAF Tehnika), and fintech.',
    stocks: [
      { t: 'MDARA', y: 'MDARA.RG', n: 'Madara Cosmetics AS', s: 'Konsum', p: 10.35, c: 0.41, m: 0.039, pe: 18.2, d: 3.4 },
      { t: 'SAF1R', y: 'SAF1R.RG', n: 'SAF Tehnika AS', s: 'Technologie', p: 16.25, c: -0.56, m: 0.048, pe: 16.6, d: 3.2 },
      { t: 'DGR1R', y: 'DGR1R.RG', n: 'DelfinGroup AS', s: 'Finanzen', p: 1.905, c: 0.32, m: 0.086, pe: 9.1, d: 7.4 },
      { t: 'VIRSI', y: 'VIRSI.RG', n: 'Virši-A AS', s: 'Energie', p: 4.40, c: -0.22, m: 0.066, pe: 11.0, d: 2.5 },
      { t: 'IDX1R', y: 'IDX1R.RG', n: 'IPAS Indexo', s: 'Finanzen', p: 2.65, c: 0.47, m: 0.045, pe: 19.4, d: 0.0 }
    ]
  },
  {
    code: 'CY', flag: '🇨🇾', nameDE: 'Zypern', nameEN: 'Cyprus',
    exchange: 'Cyprus Stock Exchange (CSE)', mic: 'XCYS', city: 'Nikosia',
    indexName: 'CSE General', yahooIndex: null, indexMode: 'basket',
    indexValue: 228.40, changePct: 0.68, ytdPct: 23.1,
    currency: 'EUR', eurozone: true, region: 'south', tier: 'small',
    mcapEurBn: 7.1, pe: 6.9, divYield: 4.9, hours: '09:30–16:20 CET',
    summaryDE: 'Stark wachsender Mittelmeer-Nischenmarkt mit Bank of Cyprus (live via BOCHGR.AT), Logicom & Vassiliko.',
    summaryEN: 'Fast-growing Mediterranean market driven by Bank of Cyprus (live via BOCHGR.AT), Logicom, and Vassiliko.',
    stocks: [
      { t: 'BOCH', y: 'BOCHGR.AT', eod: 'BOCH.CY', n: 'Bank of Cyprus', s: 'Finanzen', p: 10.40, c: 1.17, m: 4.62, pe: 7.1, d: 5.8 },
      { t: 'HB', y: null, eod: 'HB.CY', n: 'Hellenic Bank plc', s: 'Finanzen', p: 4.76, c: 0.42, m: 1.97, pe: 5.4, d: 4.2 },
      { t: 'DEM', y: null, eod: 'DEM.CY', n: 'Demetra Holdings', s: 'Finanzen', p: 1.64, c: 0.61, m: 0.33, pe: 5.1, d: 3.1 },
      { t: 'LOG', y: null, eod: 'LOG.CY', n: 'Logicom Public Ltd', s: 'Technologie', p: 3.42, c: 0.59, m: 0.25, pe: 8.4, d: 3.5 },
      { t: 'VCW', y: null, eod: 'VCW.CY', n: 'Vassiliko Cement', s: 'Rohstoffe', p: 3.74, c: 0.27, m: 0.27, pe: 9.8, d: 5.9 }
    ]
  },
  {
    code: 'MT', flag: '🇲🇹', nameDE: 'Malta', nameEN: 'Malta',
    exchange: 'Malta Stock Exchange (MSE)', mic: 'XMAL', city: 'Valletta',
    indexName: 'MSE Equity Index', yahooIndex: null, indexMode: 'reference',
    indexValue: 3892.15, changePct: 0.16, ytdPct: 4.2,
    currency: 'EUR', eurozone: true, region: 'south', tier: 'small',
    mcapEurBn: 4.6, pe: 11.4, divYield: 4.3, hours: '09:30–12:30 CET',
    summaryDE: 'Kompakter Inselmarkt im Euro-Raum (Bank of Valletta, Malta Int. Airport); Live-Feed optional via EODHD_API_KEY.',
    summaryEN: 'Compact Eurozone island bourse (Bank of Valletta, Malta Int. Airport); optional live feed via EODHD_API_KEY.',
    stocks: [
      { t: 'BOV', y: null, eod: 'BOV.MT', n: 'Bank of Valletta', s: 'Finanzen', p: 1.76, c: 0.57, m: 1.03, pe: 6.2, d: 5.4 },
      { t: 'MIA', y: null, eod: 'MIA.MT', n: 'Malta Int. Airport', s: 'Industrie', p: 6.15, c: 0.33, m: 0.83, pe: 18.6, d: 3.1 },
      { t: 'HSB', y: null, eod: 'HSB.MT', n: 'HSBC Bank Malta', s: 'Finanzen', p: 1.44, c: -0.35, m: 0.52, pe: 5.8, d: 7.2 },
      { t: 'GO', y: null, eod: 'GO.MT', n: 'GO plc', s: 'Telekom', p: 2.86, c: 0.18, m: 0.29, pe: 15.2, d: 4.9 },
      { t: 'RS2', y: null, eod: 'RS2.MT', n: 'RS2 Software plc', s: 'Technologie', p: 0.58, c: 0.00, m: 0.14, pe: 21.0, d: 0.0 }
    ]
  },
  {
    code: 'SK', flag: '🇸🇰', nameDE: 'Slowakei', nameEN: 'Slovakia',
    exchange: 'Bratislava Stock Exchange (BSSE)', mic: 'XBRA', city: 'Bratislava',
    indexName: 'SAX', yahooIndex: null, indexMode: 'basket',
    indexValue: 318.75, changePct: 0.25, ytdPct: 5.1,
    currency: 'EUR', eurozone: true, region: 'cee', tier: 'small',
    mcapEurBn: 3.2, pe: 10.8, divYield: 4.4, hours: '11:00–15:30 CET',
    summaryDE: 'Kleinster Aktienmarkt der Eurozone; Live-Kurse für Tatry Mountain Resorts (TMR.PR) & Gevorkyan (GEV.PR) via Dual-Listing.',
    summaryEN: 'Smallest Eurozone equity exchange; live quotes for Tatry Mountain Resorts (TMR.PR) & Gevorkyan (GEV.PR) via dual listings.',
    stocks: [
      { t: 'TMR', y: 'TMR.PR', yCurr: 'CZK', eod: '1TMR001E.BR', n: 'Tatry Mountain Resorts', s: 'Konsum', p: 14.15, c: 0.71, m: 0.19, pe: 18.4, d: 0.0 },
      { t: 'GVR', y: 'GEV.PR', yCurr: 'CZK', eod: '1GVR001E.BR', n: 'GEVORKYAN a.s.', s: 'Industrie', p: 6.69, c: 0.58, m: 0.13, pe: 16.2, d: 1.2 },
      { t: 'TAT', y: null, eod: '1TAT01DE.BR', n: 'Tatra banka a.s.', s: 'Finanzen', p: 29400.00, c: 0.34, m: 2.34, pe: 9.8, d: 8.4 },
      { t: 'BSL', y: null, eod: '1BSL01AE.BR', n: 'Biotika a.s.', s: 'Gesundheit', p: 12.40, c: 0.00, m: 0.015, pe: 11.9, d: 2.5 },
      { t: 'VIP', y: null, eod: '1VIP01AE.BR', n: 'VIPO a.s.', s: 'Industrie', p: 68.50, c: 0.15, m: 0.007, pe: 12.5, d: 1.8 }
    ]
  }
];

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateSeries(endVal, periodPct, points, seed) {
  const rand = seededRand(seed);
  const startVal = endVal / (1 + periodPct / 100);
  const arr = [];
  let cur = startVal;
  for (let i = 0; i < points; i++) {
    const progress = i / (points - 1);
    const target = startVal + (endVal - startVal) * progress;
    const noise = (rand() - 0.5) * endVal * (Math.abs(periodPct) * 0.002 + 0.006);
    cur = cur * 0.45 + (target + noise) * 0.55;
    if (i === 0) cur = startVal;
    if (i === points - 1) cur = endVal;
    arr.push(cur);
  }
  return arr;
}

export function buildMarketDataset() {
  const markets = RAW_MARKETS.map((raw, idx) => {
    const m = structuredClone(raw);
    m.baseIndex = m.indexValue / (1 + m.changePct / 100);
    m.seed = (idx + 1) * 7919;
    m.liveStatus = 'reference'; // 'live' | 'live_etf' | 'live_basket' | 'reference'
    m.liveUpdatedAt = null;
    m.history = {
      '1D': generateSeries(m.indexValue, m.changePct, 28, m.seed + 1),
      '1W': generateSeries(m.indexValue, m.changePct * 2.1 + (idx % 3 - 1) * 0.7, 30, m.seed + 2),
      '1M': generateSeries(m.indexValue, m.ytdPct * 0.25, 32, m.seed + 3),
      'YTD': generateSeries(m.indexValue, m.ytdPct, 48, m.seed + 4),
      '1Y': generateSeries(m.indexValue, m.ytdPct * 1.18 + 2.5, 52, m.seed + 5)
    };
    m.stocks = m.stocks.map((st, sIdx) => ({
      ...st,
      id: `${m.code}:${st.t}`,
      marketCode: m.code,
      currency: m.currency,
      liveStatus: 'reference',
      liveUpdatedAt: null,
      basePrice: st.p / (1 + st.c / 100),
      history: generateSeries(st.p, st.c * 3.5 + ((sIdx - 2) * 1.6), 24, m.seed + sIdx * 131)
    }));
    return m;
  });

  const allStocks = markets.flatMap(m => m.stocks);
  const marketByCode = Object.fromEntries(markets.map(m => [m.code, m]));
  const stockById = Object.fromEntries(allStocks.map(s => [s.id, s]));
  return { markets, allStocks, marketByCode, stockById };
}
