// Complete dataset of ALL 27 European Union stock markets & ALL benchmark index constituents (~550+ equities)
// Compact constituent tuple: [ticker, yahooSym, name, sector, price, chgPct, mcapEurBn, pe, pb, divYield, yCurr?]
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

function expandStocks(rows) {
  return rows.map(r => ({
    t: r[0],
    y: r[1] || null,
    n: r[2],
    s: r[3],
    p: r[4],
    c: r[5],
    m: r[6],
    pe: r[7],
    pb: r[8],
    d: r[9],
    yCurr: r[10] || null
  }));
}

export const RAW_MARKETS = [
  {
    code: 'DE', flag: '🇩🇪', nameDE: 'Deutschland', nameEN: 'Germany',
    exchange: 'Börse Frankfurt (Xetra)', mic: 'XETR', city: 'Frankfurt',
    indexName: 'DAX 40', yahooIndex: '^GDAXI', indexMode: 'direct',
    indexValue: 26038.23, changePct: 1.08, ytdPct: 14.2,
    currency: 'EUR', eurozone: true, region: 'west', tier: 'large',
    mcapEurBn: 2180, pe: 14.8, pb: 1.72, divYield: 3.1, hours: '09:00–17:30 CET',
    summaryDE: 'Größter Aktienmarkt der Eurozone mit allen 40 DAX-Konzernen auf Xetra.',
    summaryEN: 'Largest Eurozone equity market featuring all 40 DAX constituents on Xetra.',
    stocks: expandStocks([
      ['SAP', 'SAP.DE', 'SAP SE', 'Technologie', 193.30, 1.24, 235.0, 32.2, 5.4, 1.1],
      ['SIE', 'SIE.DE', 'Siemens AG', 'Industrie', 267.80, 1.08, 212.0, 19.8, 3.8, 2.3],
      ['ALV', 'ALV.DE', 'Allianz SE', 'Finanzen', 474.00, 0.85, 183.0, 13.5, 2.1, 4.1],
      ['DTE', 'DTE.DE', 'Deutsche Telekom', 'Telekom', 26.97, -0.48, 134.0, 15.1, 2.6, 3.1],
      ['RHM', 'RHM.DE', 'Rheinmetall AG', 'Industrie', 793.00, 2.85, 34.5, 33.4, 8.9, 1.0],
      ['AIR', 'AIR.DE', 'Airbus SE', 'Industrie', 202.05, 2.68, 159.0, 25.6, 7.2, 1.2],
      ['MUV2', 'MUV2.DE', 'Munich Re', 'Finanzen', 542.00, 0.62, 72.5, 12.2, 2.3, 3.6],
      ['MBG', 'MBG.DE', 'Mercedes-Benz Group', 'Konsum', 56.40, 0.45, 55.2, 6.4, 0.62, 7.8],
      ['BMW', 'BMW.DE', 'BMW AG', 'Konsum', 79.80, 0.52, 50.1, 6.8, 0.58, 6.5],
      ['VOW3', 'VOW3.DE', 'Volkswagen AG Vz.', 'Konsum', 94.20, 0.31, 47.4, 4.5, 0.28, 7.9],
      ['BAS', 'BAS.DE', 'BASF SE', 'Rohstoffe', 46.15, 0.74, 41.2, 14.6, 1.15, 5.1],
      ['BAYN', 'BAYN.DE', 'Bayer AG', 'Gesundheit', 24.80, -0.35, 24.4, 9.2, 0.74, 0.5],
      ['IFX', 'IFX.DE', 'Infineon Technologies', 'Technologie', 34.60, 1.42, 45.2, 21.4, 2.65, 1.1],
      ['ADS', 'ADS.DE', 'adidas AG', 'Konsum', 228.50, 0.88, 41.0, 31.2, 7.40, 0.8],
      ['DHL', 'DHL.DE', 'DHL Group', 'Industrie', 38.90, 0.44, 46.8, 13.1, 2.05, 4.8],
      ['DB1', 'DB1.DE', 'Deutsche Börse AG', 'Finanzen', 224.00, 0.56, 41.5, 20.8, 4.10, 1.8],
      ['DBK', 'DBK.DE', 'Deutsche Bank AG', 'Finanzen', 19.45, 1.12, 37.8, 7.6, 0.54, 3.4],
      ['CBK', 'CBK.DE', 'Commerzbank AG', 'Finanzen', 18.60, 1.35, 21.8, 8.4, 0.68, 3.2],
      ['EOAN', 'EOAN.DE', 'E.ON SE', 'Versorger', 12.40, 0.22, 32.4, 11.4, 1.65, 4.5],
      ['RWE', 'RWE.DE', 'RWE AG', 'Versorger', 32.10, 0.38, 23.9, 12.1, 0.78, 3.4],
      ['HEN3', 'HEN3.DE', 'Henkel AG Vz.', 'Konsum', 82.40, 0.19, 34.6, 16.4, 1.72, 2.4],
      ['BEI', 'BEI.DE', 'Beiersdorf AG', 'Konsum', 126.80, 0.25, 28.5, 26.8, 3.40, 0.8],
      ['FRE', 'FRE.DE', 'Fresenius SE', 'Gesundheit', 36.80, 0.61, 20.7, 12.4, 1.02, 2.7],
      ['FME', 'FME.DE', 'Fresenius Medical Care', 'Gesundheit', 44.20, 0.42, 13.0, 15.6, 0.94, 2.9],
      ['HNR1', 'HNR1.DE', 'Hannover Rück SE', 'Finanzen', 258.40, 0.48, 31.2, 13.8, 2.75, 3.1],
      ['HEI', 'HEI.DE', 'Heidelberg Materials', 'Rohstoffe', 132.50, 0.92, 23.8, 11.2, 1.28, 2.5],
      ['MTX', 'MTX.DE', 'MTU Aero Engines', 'Industrie', 326.00, 1.15, 17.5, 22.4, 4.85, 0.8],
      ['P911', 'P911.DE', 'Porsche AG Vz.', 'Konsum', 61.80, -0.24, 56.3, 14.2, 2.45, 3.8],
      ['PAH3', 'PAH3.DE', 'Porsche Automobil Hldg.', 'Finanzen', 38.40, 0.18, 11.8, 3.8, 0.22, 6.7],
      ['QIA', 'QIA.DE', 'QIAGEN NV', 'Gesundheit', 41.20, 0.34, 9.2, 21.8, 2.55, 0.0],
      ['SHL', 'SHL.DE', 'Siemens Healthineers', 'Gesundheit', 53.90, 0.51, 60.4, 22.1, 3.15, 1.8],
      ['ENR', 'ENR.DE', 'Siemens Energy AG', 'Energie', 54.20, 1.84, 43.2, 26.5, 4.60, 0.0],
      ['SRT3', 'SRT3.DE', 'Sartorius AG Vz.', 'Gesundheit', 224.00, 0.72, 15.4, 44.0, 6.20, 0.4],
      ['SY1', 'SY1.DE', 'Symrise AG', 'Rohstoffe', 106.50, 0.28, 14.9, 29.4, 3.85, 1.1],
      ['VNA', 'VNA.DE', 'Vonovia SE', 'Immobilien', 29.80, 0.65, 24.5, 15.2, 0.84, 3.9],
      ['ZAL', 'ZAL.DE', 'Zalando SE', 'Konsum', 34.40, 1.12, 9.1, 24.6, 3.45, 0.0],
      ['BNR', 'BNR.DE', 'Brenntag SE', 'Rohstoffe', 62.30, 0.36, 9.0, 13.8, 2.02, 3.4],
      ['CON', 'CON.DE', 'Continental AG', 'Industrie', 64.90, 0.78, 13.0, 10.6, 0.92, 3.5],
      ['DTG', 'DTG.DE', 'Daimler Truck Holding', 'Industrie', 39.20, 0.66, 31.4, 9.8, 1.38, 4.9],
      ['MRK', 'MRK.DE', 'Merck KGaA', 'Gesundheit', 148.60, 0.41, 64.6, 19.2, 2.35, 1.5]
    ])
  },
  {
    code: 'FR', flag: '🇫🇷', nameDE: 'Frankreich', nameEN: 'France',
    exchange: 'Euronext Paris', mic: 'XPAR', city: 'Paris',
    indexName: 'CAC 40', yahooIndex: '^FCHI', indexMode: 'direct',
    indexValue: 8394.69, changePct: 1.01, ytdPct: 7.4,
    currency: 'EUR', eurozone: true, region: 'west', tier: 'large',
    mcapEurBn: 3040, pe: 15.6, pb: 1.94, divYield: 3.0, hours: '09:00–17:30 CET',
    summaryDE: 'Größter EU-Markt nach Marktkapitalisierung mit allen 40 CAC-40-Werten.',
    summaryEN: 'Largest EU exchange by market cap with all 40 CAC 40 constituents.',
    stocks: expandStocks([
      ['MC', 'MC.PA', 'LVMH Moët Hennessy', 'Konsum', 397.20, 0.54, 198.0, 18.8, 3.15, 2.9],
      ['RMS', 'RMS.PA', 'Hermès International', 'Konsum', 1252.00, -0.40, 131.0, 34.4, 8.90, 1.1],
      ['OR', 'OR.PA', "L'Oréal SA", 'Konsum', 368.40, 0.42, 197.0, 29.4, 6.40, 1.8],
      ['TTE', 'TTE.PA', 'TotalEnergies SE', 'Energie', 80.90, 0.55, 186.0, 9.8, 1.58, 4.5],
      ['SU', 'SU.PA', 'Schneider Electric', 'Industrie', 230.25, 1.50, 132.0, 26.9, 4.65, 1.6],
      ['AIR', 'AIR.PA', 'Airbus SE', 'Industrie', 202.05, 2.68, 159.0, 25.6, 7.20, 1.2],
      ['SAN', 'SAN.PA', 'Sanofi SA', 'Gesundheit', 98.40, 0.34, 123.0, 13.6, 1.62, 3.8],
      ['AI', 'AI.PA', 'Air Liquide SA', 'Rohstoffe', 171.20, 0.48, 99.0, 25.8, 3.85, 1.9],
      ['SAF', 'SAF.PA', 'Safran SA', 'Industrie', 234.50, 1.12, 98.5, 28.4, 7.90, 1.1],
      ['EL', 'EL.PA', 'EssilorLuxottica', 'Gesundheit', 246.80, 0.65, 112.0, 33.8, 2.85, 1.6],
      ['CS', 'CS.PA', 'AXA SA', 'Finanzen', 37.80, 0.72, 83.2, 10.6, 1.68, 5.3],
      ['BNP', 'BNP.PA', 'BNP Paribas SA', 'Finanzen', 68.40, 0.94, 77.4, 7.2, 0.62, 6.8],
      ['DG', 'DG.PA', 'VINCI SA', 'Industrie', 108.60, 0.41, 63.0, 12.8, 2.04, 4.2],
      ['SGO', 'SGO.PA', 'Compagnie de Saint-Gobain', 'Industrie', 89.20, 0.88, 44.8, 13.4, 1.88, 2.5],
      ['DSY', 'DSY.PA', 'Dassault Systèmes', 'Technologie', 36.40, 0.56, 48.2, 29.8, 5.60, 0.7],
      ['ACA', 'ACA.PA', 'Crédit Agricole SA', 'Finanzen', 15.10, 0.62, 45.8, 7.4, 0.66, 7.1],
      ['BN', 'BN.PA', 'Danone SA', 'Konsum', 67.20, 0.24, 43.5, 18.2, 2.48, 3.2],
      ['ENGI', 'ENGI.PA', 'ENGIE SA', 'Versorger', 16.45, 0.31, 40.0, 8.9, 1.24, 8.6],
      ['ORA', 'ORA.PA', 'Orange SA', 'Telekom', 10.65, 0.18, 28.4, 11.2, 0.88, 7.0],
      ['HO', 'HO.PA', 'Thales SA', 'Industrie', 162.40, 1.35, 33.4, 18.4, 4.35, 2.1],
      ['CAP', 'CAP.PA', 'Capgemini SE', 'Technologie', 164.20, 0.68, 28.1, 14.8, 2.55, 2.1],
      ['KER', 'KER.PA', 'Kering SA', 'Konsum', 242.00, -0.52, 29.8, 17.6, 1.92, 4.1],
      ['PUB', 'PUB.PA', 'Publicis Groupe', 'Konsum', 104.80, 0.44, 26.6, 14.2, 2.58, 3.3],
      ['GLE', 'GLE.PA', 'Société Générale', 'Finanzen', 31.40, 1.28, 25.1, 6.8, 0.38, 4.6],
      ['VIE', 'VIE.PA', 'Veolia Environnement', 'Versorger', 29.60, 0.35, 21.8, 14.6, 1.74, 4.4],
      ['RI', 'RI.PA', 'Pernod Ricard SA', 'Konsum', 114.20, -0.18, 28.9, 14.8, 1.78, 4.1],
      ['LR', 'LR.PA', 'Legrand SA', 'Industrie', 102.40, 0.61, 26.9, 21.8, 3.92, 2.1],
      ['ML', 'ML.PA', 'Michelin SCA', 'Industrie', 34.20, 0.38, 24.4, 11.4, 1.36, 4.0],
      ['BVI', 'BVI.PA', 'Bureau Veritas SA', 'Industrie', 29.80, 0.42, 13.5, 21.4, 6.80, 2.8],
      ['STLAP', 'STLAP.PA', 'Stellantis NV', 'Konsum', 13.40, 0.55, 39.2, 4.8, 0.48, 8.2],
      ['STMPA', 'STMPA.PA', 'STMicroelectronics', 'Technologie', 26.80, 1.15, 24.2, 16.4, 1.44, 1.2],
      ['RNO', 'RNO.PA', 'Renault SA', 'Konsum', 46.80, 0.92, 13.8, 5.4, 0.42, 4.1],
      ['MT', 'MT.AS', 'ArcelorMittal SA', 'Rohstoffe', 57.86, 1.44, 49.0, 11.4, 0.89, 1.5],
      ['AC', 'AC.PA', 'Accor SA', 'Konsum', 46.20, 0.58, 11.2, 18.6, 2.35, 2.6],
      ['URW', 'URW.PA', 'Unibail-Rodamco-Westfield', 'Immobilien', 78.40, 0.49, 10.9, 8.4, 0.68, 3.6],
      ['EDEN', 'EDEN.PA', 'Edenred SE', 'Finanzen', 34.60, 0.74, 8.5, 16.2, 9.80, 3.3],
      ['ERF', 'ERF.PA', 'Eurofins Scientific', 'Gesundheit', 52.40, 0.28, 10.1, 19.8, 2.05, 1.0],
      ['TEP', 'TEP.PA', 'Teleperformance SE', 'Industrie', 94.60, 0.82, 5.7, 7.8, 1.28, 4.1],
      ['CA', 'CA.PA', 'Carrefour SA', 'Konsum', 14.80, 0.14, 10.1, 8.9, 0.84, 5.9],
      ['EN', 'EN.PA', 'Bouygues SA', 'Industrie', 31.20, 0.32, 11.9, 10.4, 0.86, 6.1]
    ])
  },
  {
    code: 'NL', flag: '🇳🇱', nameDE: 'Niederlande', nameEN: 'Netherlands',
    exchange: 'Euronext Amsterdam', mic: 'XAMS', city: 'Amsterdam',
    indexName: 'AEX 25', yahooIndex: '^AEX', indexMode: 'direct',
    indexValue: 1122.30, changePct: -0.01, ytdPct: 11.8,
    currency: 'EUR', eurozone: true, region: 'west', tier: 'large',
    mcapEurBn: 1120, pe: 18.2, pb: 2.38, divYield: 2.6, hours: '09:00–17:30 CET',
    summaryDE: 'Europas Halbleiter- und Fintech-Drehscheibe mit allen 25 AEX-Unternehmen.',
    summaryEN: 'Europe’s semiconductor and fintech hub featuring all 25 AEX constituents.',
    stocks: expandStocks([
      ['ASML', 'ASML.AS', 'ASML Holding NV', 'Technologie', 1198.60, -2.00, 472.0, 38.4, 24.8, 0.7],
      ['SHELL', 'SHELL.AS', 'Shell plc', 'Energie', 45.84, 0.89, 282.0, 11.4, 1.52, 3.4],
      ['UNA', 'UNA.AS', 'Unilever plc', 'Konsum', 56.40, 0.32, 141.0, 19.6, 6.80, 3.1],
      ['PRX', 'PRX.AS', 'Prosus NV', 'Technologie', 32.02, 2.12, 79.8, 16.7, 1.92, 0.4],
      ['INGA', 'INGA.AS', 'ING Groep NV', 'Finanzen', 27.89, 1.31, 88.2, 10.9, 1.48, 4.8],
      ['ADYEN', 'ADYEN.AS', 'Adyen NV', 'Technologie', 847.60, -0.71, 26.4, 34.8, 7.60, 0.0],
      ['REL', 'REN.AS', 'RELX plc', 'Industrie', 44.80, 0.45, 83.4, 31.2, 18.4, 1.6],
      ['WKL', 'WKL.AS', 'Wolters Kluwer NV', 'Technologie', 162.40, 0.54, 39.2, 30.8, 15.2, 1.3],
      ['HEIA', 'HEIA.AS', 'Heineken NV', 'Konsum', 74.20, 0.22, 42.6, 15.4, 2.08, 2.4],
      ['AD', 'AD.AS', 'Ahold Delhaize NV', 'Konsum', 32.60, 0.36, 30.4, 13.8, 1.94, 3.5],
      ['ASM', 'ASM.AS', 'ASM International', 'Technologie', 564.00, 1.18, 27.8, 36.4, 7.20, 0.5],
      ['DSFIR', 'DSFIR.AS', 'DSM-Firmenich AG', 'Rohstoffe', 108.40, 0.41, 28.8, 26.2, 1.24, 2.3],
      ['UMG', 'UMG.AS', 'Universal Music Group', 'Konsum', 25.40, 0.68, 46.5, 27.4, 11.2, 2.0],
      ['NN', 'NN.AS', 'NN Group NV', 'Finanzen', 46.80, 0.52, 12.8, 9.2, 0.64, 7.2],
      ['KPN', 'KPN.AS', 'Koninklijke KPN', 'Telekom', 3.68, 0.27, 14.4, 16.8, 3.90, 4.6],
      ['ABN', 'ABN.AS', 'ABN AMRO Bank NV', 'Finanzen', 16.40, 0.74, 13.6, 6.4, 0.56, 8.4],
      ['AKZA', 'AKZA.AS', 'Akzo Nobel NV', 'Rohstoffe', 61.20, 0.29, 10.5, 16.2, 2.24, 3.2],
      ['BESI', 'BESI.AS', 'BE Semiconductor', 'Technologie', 132.40, 1.44, 10.6, 38.2, 19.4, 1.8],
      ['EXO', 'EXO.AS', 'Exor NV', 'Finanzen', 96.80, 0.38, 21.4, 6.2, 0.62, 0.5],
      ['IMCD', 'IMCD.AS', 'IMCD NV', 'Rohstoffe', 148.20, 0.42, 8.4, 26.8, 4.40, 1.5],
      ['ASR', 'ASRNL.AS', 'ASR Nederland NV', 'Finanzen', 48.20, 0.51, 10.1, 10.4, 0.88, 6.4],
      ['AGN', 'AGN.AS', 'Aegon Ltd', 'Finanzen', 6.12, 0.44, 10.8, 9.8, 1.18, 5.7],
      ['RAND', 'RAND.AS', 'Randstad NV', 'Industrie', 44.60, 0.21, 8.0, 13.4, 1.84, 5.1],
      ['PHIA', 'PHIA.AS', 'Koninklijke Philips', 'Gesundheit', 26.80, 0.64, 24.8, 19.2, 1.98, 3.2],
      ['MT', 'MT.AS', 'ArcelorMittal SA', 'Rohstoffe', 57.86, 1.44, 49.0, 11.4, 0.89, 1.5]
    ])
  },
  {
    code: 'IT', flag: '🇮🇹', nameDE: 'Italien', nameEN: 'Italy',
    exchange: 'Borsa Italiana (Euronext Milan)', mic: 'XMIL', city: 'Mailand',
    indexName: 'FTSE MIB 40', yahooIndex: 'FTSEMIB.MI', indexMode: 'direct',
    indexValue: 50529.78, changePct: 1.54, ytdPct: 16.4,
    currency: 'EUR', eurozone: true, region: 'south', tier: 'large',
    mcapEurBn: 845, pe: 10.9, pb: 1.46, divYield: 4.8, hours: '09:00–17:30 CET',
    summaryDE: 'Dividendenstarker Markt mit allen 40 FTSE-MIB-Unternehmen an der Borsa Italiana.',
    summaryEN: 'High-dividend exchange featuring all 40 FTSE MIB constituents on Borsa Italiana.',
    stocks: expandStocks([
      ['UCG', 'UCG.MI', 'UniCredit SpA', 'Finanzen', 80.77, 2.24, 128.0, 9.2, 1.72, 4.4],
      ['ISP', 'ISP.MI', 'Intesa Sanpaolo', 'Finanzen', 5.82, 2.30, 104.0, 9.8, 1.54, 6.2],
      ['RACE', 'RACE.MI', 'Ferrari NV', 'Konsum', 379.45, 0.64, 68.4, 43.2, 19.8, 0.7],
      ['ENEL', 'ENEL.MI', 'Enel SpA', 'Versorger', 10.03, 1.40, 102.0, 12.6, 2.15, 4.9],
      ['ENI', 'ENI.MI', 'Eni SpA', 'Energie', 24.70, 0.78, 78.5, 10.4, 1.38, 4.6],
      ['G', 'G.MI', 'Assicurazioni Generali', 'Finanzen', 29.40, 0.84, 46.2, 11.4, 1.52, 4.8],
      ['STLAM', 'STLAM.MI', 'Stellantis NV', 'Konsum', 13.40, 0.55, 39.2, 4.8, 0.48, 8.2],
      ['PRY', 'PRY.MI', 'Prysmian SpA', 'Industrie', 66.80, 1.22, 19.4, 19.8, 4.10, 1.2],
      ['LDO', 'LDO.MI', 'Leonardo SpA', 'Industrie', 28.90, 1.68, 16.7, 16.4, 1.88, 1.0],
      ['BAMI', 'BAMI.MI', 'Banco BPM SpA', 'Finanzen', 8.42, 1.45, 12.7, 8.6, 0.89, 7.6],
      ['FBK', 'FBK.MI', 'FinecoBank SpA', 'Finanzen', 17.80, 0.92, 10.9, 16.8, 4.45, 4.1],
      ['MONC', 'MONC.MI', 'Moncler SpA', 'Konsum', 54.60, 0.44, 15.0, 22.4, 4.30, 2.1],
      ['PST', 'PST.MI', 'Poste Italiane', 'Finanzen', 14.20, 0.68, 18.5, 9.6, 1.62, 6.4],
      ['SRG', 'SRG.MI', 'Snam SpA', 'Versorger', 4.58, 0.22, 15.4, 12.8, 1.92, 6.2],
      ['TRN', 'TRN.MI', 'Terna SpA', 'Versorger', 8.12, 0.31, 16.3, 16.4, 2.45, 4.4],
      ['TEN', 'TEN.MI', 'Tenaris SA', 'Energie', 18.40, 0.76, 21.2, 10.2, 1.32, 3.4],
      ['CPR', 'CPR.MI', 'Davide Campari-Milano', 'Konsum', 6.45, -0.32, 7.9, 21.8, 2.40, 1.0],
      ['REC', 'REC.MI', 'Recordati SpA', 'Gesundheit', 53.80, 0.38, 11.2, 23.4, 6.20, 2.3],
      ['NEXI', 'NEXI.MI', 'Nexi SpA', 'Technologie', 5.84, 0.62, 7.4, 10.8, 0.66, 0.0],
      ['INW', 'INW.MI', 'Infrastrutture Wireless', 'Telekom', 10.25, 0.19, 9.8, 24.6, 2.20, 4.8],
      ['BPE', 'BPE.MI', 'BPER Banca SpA', 'Finanzen', 6.48, 1.34, 9.2, 6.8, 0.88, 7.1],
      ['BMPS', 'BMPS.MI', 'Banca Monte dei Paschi', 'Finanzen', 6.92, 1.52, 8.7, 5.9, 0.78, 8.4],
      ['MB', 'MB.MI', 'Mediobanca SpA', 'Finanzen', 15.40, 0.78, 12.8, 10.2, 1.12, 6.9],
      ['UNI', 'UNI.MI', 'Unipol Gruppo SpA', 'Finanzen', 12.65, 0.88, 9.1, 8.4, 0.94, 4.8],
      ['A2A', 'A2A.MI', 'A2A SpA', 'Versorger', 2.24, 0.45, 7.0, 9.8, 1.48, 4.5],
      ['HER', 'HER.MI', 'Hera SpA', 'Versorger', 3.68, 0.27, 5.5, 11.6, 1.44, 4.0],
      ['IG', 'IG.MI', 'Italgas SpA', 'Versorger', 5.74, 0.35, 4.7, 10.4, 1.88, 6.2],
      ['IVG', 'IVG.MI', 'Iveco Group NV', 'Industrie', 10.40, 0.82, 2.8, 7.2, 1.14, 2.1],
      ['BZU', 'BZU.MI', 'Buzzi SpA', 'Rohstoffe', 39.80, 0.96, 7.7, 8.2, 1.24, 1.6],
      ['DIA', 'DIA.MI', 'DiaSorin SpA', 'Gesundheit', 104.20, 0.28, 5.8, 28.4, 3.40, 1.1],
      ['AZM', 'AZM.MI', 'Azimut Holding', 'Finanzen', 24.80, 0.64, 3.6, 7.6, 1.98, 5.8],
      ['BMED', 'BMED.MI', 'Banca Mediolanum', 'Finanzen', 12.15, 0.74, 9.0, 10.2, 2.45, 6.4],
      ['AMP', 'AMP.MI', 'Amplifon SpA', 'Gesundheit', 26.40, 0.31, 6.0, 29.8, 5.10, 1.1],
      ['ERG', 'ERG.MI', 'ERG SpA', 'Versorger', 21.80, 0.18, 3.3, 15.6, 1.54, 4.6],
      ['IP', 'IP.MI', 'Interpump Group', 'Industrie', 44.60, 0.56, 4.9, 19.2, 2.52, 0.8],
      ['PIRC', 'PIRC.MI', 'Pirelli & C. SpA', 'Industrie', 5.68, 0.44, 5.7, 11.2, 1.02, 3.6],
      ['SPM', 'SPM.MI', 'Saipem SpA', 'Energie', 2.54, 1.18, 5.1, 14.8, 2.04, 1.2],
      ['TIT', 'TIT.MI', 'Telecom Italia SpA', 'Telekom', 0.268, 0.75, 5.7, 14.2, 0.44, 0.0],
      ['STMMI', 'STMMI.MI', 'STMicroelectronics', 'Technologie', 26.80, 1.15, 24.2, 16.4, 1.44, 1.2],
      ['BC', 'BC.MI', 'Brunello Cucinelli', 'Konsum', 104.50, 0.72, 7.1, 52.0, 13.8, 0.9]
    ])
  },
  {
    code: 'ES', flag: '🇪🇸', nameDE: 'Spanien', nameEN: 'Spain',
    exchange: 'Bolsa de Madrid (BME)', mic: 'XMAD', city: 'Madrid',
    indexName: 'IBEX 35', yahooIndex: '^IBEX', indexMode: 'direct',
    indexValue: 19526.10, changePct: 0.65, ytdPct: 15.1,
    currency: 'EUR', eurozone: true, region: 'south', tier: 'large',
    mcapEurBn: 790, pe: 11.7, pb: 1.58, divYield: 4.5, hours: '09:00–17:30 CET',
    summaryDE: 'Alle 35 IBEX-35-Werte — angeführt von Inditex, Iberdrola, Santander und BBVA.',
    summaryEN: 'All 35 IBEX 35 constituents anchored by Inditex, Iberdrola, Santander, and BBVA.',
    stocks: expandStocks([
      ['ITX', 'ITX.MC', 'Inditex SA', 'Konsum', 60.08, 0.84, 187.0, 28.4, 9.60, 2.8],
      ['IBE', 'IBE.MC', 'Iberdrola SA', 'Versorger', 23.23, -1.23, 148.0, 19.8, 2.85, 3.1],
      ['SAN', 'SAN.MC', 'Banco Santander', 'Finanzen', 10.78, 1.60, 164.0, 9.8, 1.54, 2.8],
      ['BBVA', 'BBVA.MC', 'BBVA SA', 'Finanzen', 22.30, 2.11, 128.0, 9.4, 2.15, 4.1],
      ['CABK', 'CABK.MC', 'CaixaBank SA', 'Finanzen', 5.84, 1.12, 42.1, 8.2, 1.14, 6.8],
      ['AMS', 'AMS.MC', 'Amadeus IT Group', 'Technologie', 64.36, 0.63, 29.0, 22.1, 5.80, 2.0],
      ['FER', 'FER.MC', 'Ferrovial SE', 'Industrie', 41.20, 0.54, 30.2, 34.0, 4.90, 1.9],
      ['AENA', 'AENA.MC', 'Aena SME SA', 'Industrie', 208.40, 0.42, 31.2, 16.4, 4.15, 4.4],
      ['CLNX', 'CLNX.MC', 'Cellnex Telecom', 'Telekom', 32.80, 0.28, 23.1, 28.5, 1.62, 0.5],
      ['TEF', 'TEF.MC', 'Telefónica SA', 'Telekom', 4.32, 0.24, 24.5, 11.8, 1.08, 6.9],
      ['REP', 'REP.MC', 'Repsol SA', 'Energie', 12.15, 0.48, 14.6, 5.8, 0.54, 7.6],
      ['NTGY', 'NTGY.MC', 'Naturgy Energy', 'Versorger', 24.20, 0.19, 23.4, 11.8, 2.38, 5.8],
      ['ELE', 'ELE.MC', 'Endesa SA', 'Versorger', 21.40, 0.34, 22.6, 12.4, 2.85, 5.2],
      ['ENG', 'ENG.MC', 'Enagás SA', 'Versorger', 13.10, 0.15, 3.4, 12.6, 1.24, 7.6],
      ['RED', 'RED.MC', 'Redeia Corporación', 'Versorger', 17.20, 0.22, 9.3, 15.8, 1.72, 4.8],
      ['ACS', 'ACS.MC', 'ACS Actividades', 'Industrie', 49.60, 0.78, 13.4, 16.2, 2.65, 4.1],
      ['SAB', 'SAB.MC', 'Banco de Sabadell', 'Finanzen', 2.12, 1.38, 11.4, 7.4, 0.82, 7.2],
      ['BKT', 'BKT.MC', 'Bankinter SA', 'Finanzen', 8.24, 0.88, 7.4, 8.1, 1.28, 6.1],
      ['MAP', 'MAP.MC', 'Mapfre SA', 'Finanzen', 2.68, 0.52, 8.2, 9.4, 0.98, 5.9],
      ['IAG', 'IAG.MC', 'Int. Airlines Group', 'Industrie', 3.62, 1.44, 17.9, 6.8, 3.20, 2.1],
      ['GRF', 'GRF.MC', 'Grifols SA', 'Gesundheit', 9.85, 0.72, 6.7, 14.2, 0.78, 0.0],
      ['ANA', 'ANA.MC', 'Acciona SA', 'Industrie', 114.20, 0.38, 6.2, 13.6, 1.22, 4.2],
      ['ANE', 'ANE.MC', 'Acciona Energía', 'Versorger', 19.60, 0.44, 6.4, 14.8, 1.08, 2.5],
      ['COL', 'COL.MC', 'Inmobiliaria Colonial', 'Immobilien', 5.64, 0.26, 3.5, 16.2, 0.58, 4.8],
      ['MRL', 'MRL.MC', 'Merlin Properties', 'Immobilien', 10.85, 0.48, 6.1, 18.4, 0.74, 4.1],
      ['FDR', 'FDR.MC', 'Fluidra SA', 'Industrie', 24.40, 0.62, 4.7, 22.8, 2.84, 2.3],
      ['ROVI', 'ROVI.MC', 'Laboratorios Rovi', 'Gesundheit', 68.40, 0.34, 3.6, 21.4, 5.40, 1.7],
      ['LOG', 'LOG.MC', 'Logista Integral', 'Industrie', 29.80, 0.21, 4.0, 13.2, 6.40, 6.7],
      ['MTS', 'MTS.MC', 'ArcelorMittal SA', 'Rohstoffe', 57.86, 1.44, 49.0, 11.4, 0.89, 1.5],
      ['ACX', 'ACX.MC', 'Acerinox SA', 'Rohstoffe', 9.95, 0.54, 2.5, 9.8, 1.02, 6.2],
      ['SCYR', 'SCYR.MC', 'Sacyr SA', 'Industrie', 3.28, 0.42, 2.5, 14.6, 2.40, 4.2],
      ['UNI', 'UNI.MC', 'Unicaja Banco SA', 'Finanzen', 1.38, 0.94, 3.6, 6.9, 0.54, 7.4],
      ['SLR', 'SLR.MC', 'Solaria Energía', 'Versorger', 9.45, 0.86, 1.2, 13.8, 1.98, 0.0],
      ['PUIG', 'PUIG.MC', 'Puig Brands SA', 'Konsum', 19.80, 0.41, 11.2, 21.6, 4.20, 1.5],
      ['IDR', 'IDR.MC', 'Indra Sistemas SA', 'Technologie', 18.40, 1.18, 3.2, 12.4, 2.52, 1.4]
    ])
  },
  {
    code: 'SE', flag: '🇸🇪', nameDE: 'Schweden', nameEN: 'Sweden',
    exchange: 'Nasdaq Stockholm', mic: 'XSTO', city: 'Stockholm',
    indexName: 'OMXS30', yahooIndex: '^OMX', indexMode: 'direct',
    indexValue: 3362.28, changePct: 0.27, ytdPct: 10.6,
    currency: 'SEK', eurozone: false, region: 'north', tier: 'large',
    mcapEurBn: 980, pe: 16.9, pb: 2.25, divYield: 3.2, hours: '09:00–17:30 CET',
    summaryDE: 'Alle 30 OMXS30-Schwergewichte der Nasdaq Stockholm.',
    summaryEN: 'All 30 OMXS30 blue-chip constituents on Nasdaq Stockholm.',
    stocks: expandStocks([
      ['INVE-B', 'INVE-B.ST', 'Investor AB', 'Finanzen', 417.55, -0.43, 113.0, 15.2, 1.42, 1.4],
      ['ATCO-A', 'ATCO-A.ST', 'Atlas Copco A', 'Industrie', 191.00, -0.26, 82.0, 29.5, 8.60, 1.5],
      ['ATCO-B', 'ATCO-B.ST', 'Atlas Copco B', 'Industrie', 171.20, -0.22, 74.0, 27.4, 7.90, 1.6],
      ['VOLV-B', 'VOLV-B.ST', 'AB Volvo', 'Industrie', 348.70, 1.60, 62.8, 12.8, 3.65, 5.4],
      ['SEB-A', 'SEB-A.ST', 'SEB AB', 'Finanzen', 213.90, 1.28, 39.2, 10.6, 1.94, 4.8],
      ['ERIC-B', 'ERIC-B.ST', 'LM Ericsson', 'Technologie', 107.75, -0.37, 31.8, 18.4, 3.40, 2.8],
      ['ASSA-B', 'ASSA-B.ST', 'ASSA ABLOY AB', 'Industrie', 342.00, 0.44, 33.8, 22.8, 3.65, 1.7],
      ['HEXA-B', 'HEXA-B.ST', 'Hexagon AB', 'Technologie', 112.40, 0.58, 27.0, 24.4, 2.85, 1.3],
      ['SAND', 'SAND.ST', 'Sandvik AB', 'Industrie', 224.50, 0.72, 25.0, 18.2, 3.10, 2.5],
      ['SHB-A', 'SHB-A.ST', 'Svenska Handelsbanken', 'Finanzen', 124.20, 0.65, 21.8, 9.2, 1.22, 8.4],
      ['SWED-A', 'SWED-A.ST', 'Swedbank AB', 'Finanzen', 238.40, 0.84, 24.0, 8.1, 1.34, 6.8],
      ['ESSITY-B', 'ESSITY-B.ST', 'Essity AB', 'Konsum', 312.00, 0.28, 19.5, 15.8, 2.45, 2.6],
      ['EVO', 'EVO.ST', 'Evolution AB', 'Technologie', 948.00, 0.92, 17.8, 14.6, 4.20, 3.2],
      ['HM-B', 'HM-B.ST', 'H&M Hennes & Mauritz', 'Konsum', 162.40, 0.36, 23.2, 19.4, 5.40, 4.0],
      ['ALFA', 'ALFA.ST', 'Alfa Laval AB', 'Industrie', 488.00, 0.62, 18.0, 24.8, 5.20, 1.6],
      ['ABB', 'ABB.ST', 'ABB Ltd', 'Industrie', 612.00, 0.78, 99.0, 26.4, 7.40, 1.8],
      ['AZN', 'AZN.ST', 'AstraZeneca plc', 'Gesundheit', 1485.00, 0.41, 204.0, 22.8, 5.90, 2.2],
      ['BOL', 'BOL.ST', 'Boliden AB', 'Rohstoffe', 348.00, 0.88, 8.5, 13.4, 1.54, 2.4],
      ['ELUX-B', 'ELUX-B.ST', 'Electrolux AB', 'Konsum', 96.40, 0.34, 2.4, 18.2, 2.15, 0.0],
      ['GETI-B', 'GETI-B.ST', 'Getinge AB', 'Gesundheit', 194.20, 0.25, 4.7, 17.6, 1.72, 2.3],
      ['KINV-B', 'KINV-B.ST', 'Kinnevik AB', 'Finanzen', 82.40, 0.64, 2.0, 14.2, 0.62, 0.0],
      ['NIBE-B', 'NIBE-B.ST', 'NIBE Industrier', 'Industrie', 52.80, 0.92, 9.5, 29.4, 3.20, 1.2],
      ['SAAB-B', 'SAAB-B.ST', 'Saab AB', 'Industrie', 256.40, 1.48, 12.4, 28.6, 4.10, 0.8],
      ['SCA-B', 'SCA-B.ST', 'Svenska Cellulosa', 'Rohstoffe', 148.60, 0.22, 9.3, 21.8, 1.08, 1.9],
      ['SINCH', 'SINCH.ST', 'Sinch AB', 'Technologie', 24.80, 0.76, 1.9, 14.8, 0.64, 0.0],
      ['SKF-B', 'SKF-B.ST', 'AB SKF', 'Industrie', 218.40, 0.51, 8.8, 14.2, 1.74, 3.4],
      ['TEL2-B', 'TEL2-B.ST', 'Tele2 AB', 'Telekom', 118.20, 0.19, 7.3, 19.6, 3.55, 5.8],
      ['TELIA', 'TELIA.ST', 'Telia Company AB', 'Telekom', 33.40, 0.24, 11.7, 18.4, 2.28, 6.0],
      ['SBB-B', 'SBB-B.ST', 'Samhällsbyggnadsbolaget', 'Immobilien', 5.42, 1.12, 0.8, 12.0, 0.42, 0.0],
      ['NDA-SE', 'NDA-SE.ST', 'Nordea Bank Abp', 'Finanzen', 183.10, 0.44, 57.0, 9.8, 1.62, 6.2]
    ])
  },
  {
    code: 'DK', flag: '🇩🇰', nameDE: 'Dänemark', nameEN: 'Denmark',
    exchange: 'Nasdaq Copenhagen', mic: 'XCSE', city: 'Kopenhagen',
    indexName: 'OMXC25', yahooIndex: '^OMXC25', indexMode: 'direct',
    indexValue: 2002.93, changePct: 0.74, ytdPct: 6.2,
    currency: 'DKK', eurozone: false, region: 'north', tier: 'large',
    mcapEurBn: 690, pe: 21.4, pb: 3.12, divYield: 2.2, hours: '09:00–17:00 CET',
    summaryDE: 'Alle 25 OMXC25-Unternehmen der Nasdaq Copenhagen.',
    summaryEN: 'All 25 OMXC25 benchmark constituents on Nasdaq Copenhagen.',
    stocks: expandStocks([
      ['NOVO-B', 'NOVO-B.CO', 'Novo Nordisk A/S', 'Gesundheit', 285.15, 1.19, 170.0, 16.8, 10.4, 3.1],
      ['DSV', 'DSV.CO', 'DSV A/S', 'Industrie', 1462.00, 0.65, 46.8, 27.4, 4.10, 0.6],
      ['DANSKE', 'DANSKE.CO', 'Danske Bank A/S', 'Finanzen', 373.60, 1.08, 42.1, 10.8, 1.72, 5.1],
      ['MAERSK-B', 'MAERSK-B.CO', 'A.P. Møller-Mærsk B', 'Industrie', 21950.00, 2.24, 46.5, 9.4, 0.92, 3.2],
      ['MAERSK-A', 'MAERSK-A.CO', 'A.P. Møller-Mærsk A', 'Industrie', 21680.00, 2.15, 45.8, 9.3, 0.90, 3.2],
      ['VWS', 'VWS.CO', 'Vestas Wind Systems', 'Energie', 152.80, 1.50, 20.6, 25.2, 4.85, 0.5],
      ['CARL-B', 'CARL-B.CO', 'Carlsberg A/S', 'Konsum', 792.00, 0.34, 14.3, 14.8, 3.45, 3.4],
      ['COLO-B', 'COLO-B.CO', 'Coloplast A/S', 'Gesundheit', 824.00, 0.28, 24.8, 32.4, 9.80, 2.6],
      ['GMAB', 'GMAB.CO', 'Genmab A/S', 'Gesundheit', 1620.00, 0.86, 14.0, 21.4, 3.12, 0.0],
      ['ORSTED', 'ORSTED.CO', 'Ørsted A/S', 'Versorger', 362.00, 0.52, 20.4, 18.6, 1.98, 0.0],
      ['PNDORA', 'PNDORA.CO', 'Pandora A/S', 'Konsum', 1245.00, 0.94, 13.6, 16.4, 18.2, 1.6],
      ['NSIS-B', 'NSIS-B.CO', 'Novonesis A/S', 'Rohstoffe', 428.00, 0.41, 26.8, 31.2, 2.95, 1.5],
      ['TRYG', 'TRYG.CO', 'Tryg A/S', 'Finanzen', 158.40, 0.32, 13.2, 19.4, 2.48, 4.9],
      ['DEMANT', 'DEMANT.CO', 'Demant A/S', 'Gesundheit', 274.00, 0.44, 8.0, 20.8, 6.40, 0.0],
      ['JYSK', 'JYSK.CO', 'Jyske Bank A/S', 'Finanzen', 548.00, 0.78, 4.7, 7.2, 0.78, 4.4],
      ['ISS', 'ISS.CO', 'ISS A/S', 'Industrie', 142.80, 0.36, 3.5, 11.4, 2.65, 2.1],
      ['ROCK-B', 'ROCK-B.CO', 'Rockwool A/S', 'Industrie', 2840.00, 0.62, 8.2, 16.2, 2.75, 1.6],
      ['RBREW', 'RBREW.CO', 'Royal Unibrew', 'Konsum', 534.00, 0.24, 3.6, 18.8, 4.10, 2.7],
      ['AMBU-B', 'AMBU-B.CO', 'Ambu A/S', 'Gesundheit', 124.60, 0.88, 4.5, 42.0, 5.80, 0.3],
      ['BAVA', 'BAVA.CO', 'Bavarian Nordic', 'Gesundheit', 198.40, 1.12, 2.1, 14.2, 1.38, 0.0],
      ['GN', 'GN.CO', 'GN Store Nord', 'Technologie', 144.20, 0.68, 2.8, 17.4, 2.10, 0.0],
      ['ZEAL', 'ZEAL.CO', 'Zealand Pharma', 'Gesundheit', 762.00, 1.34, 7.2, 48.0, 5.40, 0.0],
      ['ALMB', 'ALMB.CO', 'Alm. Brand A/S', 'Finanzen', 18.50, 0.56, 3.8, 13.4, 1.82, 3.8],
      ['NKT', 'NKT.CO', 'NKT A/S', 'Industrie', 542.00, 0.91, 3.9, 22.6, 2.45, 0.0],
      ['FLS', 'FLS.CO', 'FLSmidth & Co.', 'Industrie', 368.00, 0.45, 2.8, 16.4, 1.88, 1.2]
    ])
  },
  {
    code: 'BE', flag: '🇧🇪', nameDE: 'Belgien', nameEN: 'Belgium',
    exchange: 'Euronext Brussels', mic: 'XBRU', city: 'Brüssel',
    indexName: 'BEL 20', yahooIndex: '^BFX', indexMode: 'direct',
    indexValue: 6294.43, changePct: 0.35, ytdPct: 9.3,
    currency: 'EUR', eurozone: true, region: 'west', tier: 'large',
    mcapEurBn: 345, pe: 15.2, pb: 1.84, divYield: 3.1, hours: '09:00–17:30 CET',
    summaryDE: 'Alle 20 BEL-20-Unternehmen an der Euronext Brüssel.',
    summaryEN: 'All 20 BEL 20 benchmark constituents on Euronext Brussels.',
    stocks: expandStocks([
      ['ABI', 'ABI.BR', 'AB InBev SA', 'Konsum', 72.06, -0.66, 144.0, 18.4, 1.92, 1.4],
      ['ARGX', 'ARGX.BR', 'argenx SE', 'Gesundheit', 1101.00, 0.18, 66.2, 54.5, 11.4, 0.0],
      ['KBC', 'KBC.BR', 'KBC Group NV', 'Finanzen', 109.90, 1.62, 45.8, 11.8, 1.94, 4.5],
      ['UCB', 'UCB.BR', 'UCB SA', 'Gesundheit', 310.30, 0.19, 60.4, 36.2, 6.20, 0.6],
      ['AGS', 'AGS.BR', 'Ageas SA', 'Finanzen', 78.60, 0.64, 14.8, 10.2, 1.88, 4.8],
      ['GBLB', 'GBLB.BR', 'Groupe Bruxelles Lambert', 'Finanzen', 68.40, 0.32, 9.5, 11.4, 0.62, 4.2],
      ['SOLB', 'SOLB.BR', 'Solvay SA', 'Rohstoffe', 33.80, 0.48, 3.6, 8.6, 1.84, 7.1],
      ['SYENS', 'SYENS.BR', 'Syensqo SA', 'Rohstoffe', 76.40, 0.56, 8.1, 14.8, 1.12, 2.2],
      ['DIE', 'DIE.BR', "D'Ieteren Group", 'Industrie', 168.40, 0.41, 9.0, 15.6, 2.85, 2.3],
      ['LOTB', 'LOTB.BR', 'Lotus Bakeries NV', 'Konsum', 10450.00, 0.28, 8.5, 58.0, 12.6, 0.6],
      ['WDP', 'WDP.BR', 'Warehouses De Pauw', 'Immobilien', 22.80, 0.44, 5.1, 15.2, 1.08, 4.9],
      ['AED', 'AED.BR', 'Aedifica SA', 'Immobilien', 59.40, 0.36, 2.8, 12.4, 0.82, 6.4],
      ['MONT', 'MONT.BR', 'Montea NV', 'Immobilien', 71.50, 0.34, 1.6, 15.2, 0.96, 5.2],
      ['ACKB', 'ACKB.BR', 'Ackermans & van Haaren', 'Finanzen', 186.40, 0.51, 6.2, 13.8, 1.24, 1.9],
      ['ELI', 'ELI.BR', 'Elia Group SA', 'Versorger', 88.20, 0.29, 6.5, 18.4, 1.18, 2.3],
      ['MELE', 'MELE.BR', 'Melexis NV', 'Technologie', 64.80, 0.92, 2.6, 14.2, 5.10, 5.6],
      ['UMI', 'UMI.BR', 'Umicore SA', 'Rohstoffe', 11.40, 0.64, 2.8, 11.8, 0.84, 4.4],
      ['AZE', 'AZE.BR', 'Azelis Group NV', 'Rohstoffe', 19.60, 0.42, 4.8, 21.4, 2.02, 1.2],
      ['SOF', 'SOF.BR', 'Sofina SA', 'Finanzen', 224.00, 0.48, 7.6, 15.0, 0.78, 1.5],
      ['PROX', 'PROX.BR', 'Proximus SA', 'Telekom', 6.42, 0.16, 2.1, 6.8, 0.64, 9.2]
    ])
  },
  {
    code: 'FI', flag: '🇫🇮', nameDE: 'Finnland', nameEN: 'Finland',
    exchange: 'Nasdaq Helsinki', mic: 'XHEL', city: 'Helsinki',
    indexName: 'OMXH25', yahooIndex: '^OMXH25', indexMode: 'direct',
    indexValue: 6185.26, changePct: 0.23, ytdPct: 6.8,
    currency: 'EUR', eurozone: true, region: 'north', tier: 'large',
    mcapEurBn: 278, pe: 15.4, pb: 1.76, divYield: 4.4, hours: '09:00–17:30 CET',
    summaryDE: 'Alle 25 OMXH25-Werte an der Nasdaq Helsinki.',
    summaryEN: 'All 25 OMXH25 benchmark constituents on Nasdaq Helsinki.',
    stocks: expandStocks([
      ['NDA-FI', 'NDA-FI.HE', 'Nordea Bank Abp', 'Finanzen', 16.29, 1.12, 57.0, 9.8, 1.62, 6.2],
      ['KNEBV', 'KNEBV.HE', 'KONE Oyj', 'Industrie', 61.22, -1.32, 32.6, 25.4, 9.80, 3.1],
      ['SAMPO', 'SAMPO.HE', 'Sampo Oyj', 'Finanzen', 10.47, -0.05, 27.8, 16.8, 3.20, 4.2],
      ['NOKIA', 'NOKIA.HE', 'Nokia Oyj', 'Technologie', 7.33, 1.69, 41.0, 17.3, 1.98, 2.2],
      ['UPM', 'UPM.HE', 'UPM-Kymmene', 'Rohstoffe', 20.93, -0.14, 11.2, 14.5, 0.96, 6.8],
      ['NESTE', 'NESTE.HE', 'Neste Oyj', 'Energie', 14.80, 0.48, 11.4, 16.2, 1.44, 5.2],
      ['FORTUM', 'FORTUM.HE', 'Fortum Oyj', 'Versorger', 14.25, 0.34, 12.8, 13.8, 1.48, 7.6],
      ['WRT1V', 'WRT1V.HE', 'Wärtsilä Oyj', 'Industrie', 19.60, 0.88, 11.6, 21.4, 4.85, 1.7],
      ['ELISA', 'ELISA.HE', 'Elisa Oyj', 'Telekom', 44.20, 0.21, 7.1, 18.6, 5.60, 5.1],
      ['STERV', 'STERV.HE', 'Stora Enso Oyj', 'Rohstoffe', 10.45, 0.38, 8.2, 17.4, 0.72, 2.8],
      ['METSO', 'METSO.HE', 'Metso Oyj', 'Industrie', 9.65, 0.62, 8.0, 14.6, 3.10, 3.8],
      ['KESKOB', 'KESKOB.HE', 'Kesko Oyj B', 'Konsum', 19.20, 0.28, 7.6, 17.2, 2.95, 5.2],
      ['ORNBV', 'ORNBV.HE', 'Orion Oyj B', 'Gesundheit', 46.80, 0.54, 6.6, 22.8, 6.80, 3.5],
      ['HIAB', 'HIAB.HE', 'Hiab / Cargotec', 'Industrie', 52.40, 0.71, 3.4, 15.8, 2.65, 2.4],
      ['VALMT', 'VALMT.HE', 'Valmet Oyj', 'Industrie', 24.60, 0.44, 4.5, 12.8, 1.78, 5.5],
      ['KCR', 'KCR.HE', 'Konecranes Oyj', 'Industrie', 64.20, 0.92, 5.1, 14.2, 3.10, 2.2],
      ['HUH1V', 'HUH1V.HE', 'Huhtamäki Oyj', 'Industrie', 35.80, 0.32, 3.8, 14.6, 1.92, 3.0],
      ['TIETO', 'TIETO.HE', 'Tietoevry Oyj', 'Technologie', 18.40, 0.41, 2.2, 10.4, 1.32, 7.8],
      ['OUT1V', 'OUT1V.HE', 'Outokumpu Oyj', 'Rohstoffe', 3.42, 0.58, 1.5, 11.2, 0.42, 7.6],
      ['METSB', 'METSB.HE', 'Metsä Board Oyj', 'Rohstoffe', 2.69, 0.26, 1.0, 14.4, 0.58, 3.2],
      ['QTCOM', 'QTCOM.HE', 'Qt Group Oyj', 'Technologie', 76.40, 1.15, 1.9, 32.0, 11.8, 0.0],
      ['MANTA', 'MANTA.HE', 'Mandatum Oyj', 'Finanzen', 4.52, 0.44, 2.3, 12.8, 1.42, 7.4],
      ['KEMIRA', 'KEMIRA.HE', 'Kemira Oyj', 'Rohstoffe', 21.40, 0.36, 3.3, 12.6, 1.94, 3.2],
      ['KALMAR', 'KALMAR.HE', 'Kalmar Oyj', 'Industrie', 31.80, 0.68, 2.0, 13.8, 2.85, 2.2],
      ['TYRES', 'TYRES.HE', 'Nokian Renkaat', 'Industrie', 7.85, 0.38, 1.1, 18.4, 0.82, 4.5]
    ])
  },
  {
    code: 'IE', flag: '🇮🇪', nameDE: 'Irland', nameEN: 'Ireland',
    exchange: 'Euronext Dublin', mic: 'XDUB', city: 'Dublin',
    indexName: 'ISEQ 20', yahooIndex: '^ISEQ', indexMode: 'direct',
    indexValue: 14641.23, changePct: 0.88, ytdPct: 12.1,
    currency: 'EUR', eurozone: true, region: 'west', tier: 'large',
    mcapEurBn: 145, pe: 12.4, pb: 1.54, divYield: 2.9, hours: '09:00–17:30 CET',
    summaryDE: 'Alle 20 ISEQ-20-Werte an der Euronext Dublin.',
    summaryEN: 'All 20 ISEQ 20 constituents on Euronext Dublin.',
    stocks: expandStocks([
      ['RYA', 'RYA.IR', 'Ryanair Holdings', 'Industrie', 25.34, 2.28, 28.0, 13.1, 3.60, 1.6],
      ['KRZ', 'KRZ.IR', 'Kerry Group plc', 'Konsum', 109.20, -0.91, 18.8, 20.6, 2.95, 1.2],
      ['A5G', 'A5G.IR', 'AIB Group plc', 'Finanzen', 10.98, 0.97, 26.2, 8.4, 1.64, 4.5],
      ['BIRG', 'BIRG.IR', 'Bank of Ireland', 'Finanzen', 18.70, 1.35, 19.0, 8.6, 1.58, 4.8],
      ['KRX', 'KRX.IR', 'Kingspan Group', 'Industrie', 90.40, 1.92, 16.5, 21.4, 3.90, 0.7],
      ['GLB', 'GL9.IR', 'Glanbia plc', 'Konsum', 18.50, 0.42, 4.8, 12.8, 1.94, 2.6],
      ['PTSB', 'PTSB.IR', 'Permanent TSB Group', 'Finanzen', 1.68, 0.65, 0.92, 7.8, 0.42, 0.0],
      ['C5H', 'C5H.IR', 'Cairn Homes plc', 'Immobilien', 2.18, 0.74, 1.40, 11.2, 1.78, 3.4],
      ['GVR', 'GVR.IR', 'Glenveagh Properties', 'Immobilien', 1.62, 0.62, 0.94, 10.4, 1.32, 0.0],
      ['DHG', null, 'Dalata Hotel Group', 'Konsum', 4.65, 0.48, 1.02, 11.6, 0.76, 2.8],
      ['FBD', 'EG7.IR', 'FBD Holdings plc', 'Finanzen', 18.90, 0.31, 0.68, 7.4, 0.98, 7.8],
      ['IR5B', 'IR5B.IR', 'Irish Continental Group', 'Industrie', 5.42, 0.38, 0.90, 13.4, 3.10, 2.9],
      ['IRES', 'IRES.IR', 'Irish Residential Prop.', 'Immobilien', 0.94, 0.22, 0.50, 14.2, 0.68, 4.2],
      ['UPR', 'UPR.IR', 'Uniphar plc', 'Gesundheit', 2.48, 0.45, 0.68, 12.6, 2.10, 0.8],
      ['OIZ', 'OIZ.IR', 'Origin Enterprises', 'Konsum', 3.24, 0.28, 0.35, 8.2, 0.86, 5.2],
      ['KMR', 'KMR.IR', 'Kenmare Resources', 'Rohstoffe', 3.92, 0.54, 0.35, 6.4, 0.38, 8.4],
      ['MLC', 'MLC.IR', 'Malin Corp plc', 'Gesundheit', 6.80, 0.15, 0.13, 14.0, 0.92, 0.0],
      ['DQ7A', 'DQ7A.IR', 'Donegal Investment', 'Konsum', 12.20, 0.00, 0.02, 11.4, 0.88, 0.0],
      ['YZA', null, 'Yew Grove / Irish REIT', 'Immobilien', 0.98, 0.24, 0.98, 12.1, 0.84, 6.4],
      ['GRP', 'GRP.IR', 'Greencoat Renewables', 'Versorger', 0.86, 0.32, 0.96, 11.8, 0.82, 7.8]
    ])
  },
  {
    code: 'PL', flag: '🇵🇱', nameDE: 'Polen', nameEN: 'Poland',
    exchange: 'Warsaw Stock Exchange (GPW)', mic: 'XWAR', city: 'Warschau',
    indexName: 'WIG20', yahooIndex: 'WIG20.WA', indexMode: 'direct',
    indexValue: 4154.46, changePct: 0.38, ytdPct: 13.7,
    currency: 'PLN', eurozone: false, region: 'cee', tier: 'large',
    mcapEurBn: 215, pe: 10.4, pb: 1.38, divYield: 4.3, hours: '09:00–17:00 CET',
    summaryDE: 'Alle 20 WIG20-Schwergewichte der größten Börse Mittel- und Osteuropas (GPW Warschau).',
    summaryEN: 'All 20 WIG20 blue-chip constituents on Central & Eastern Europe’s largest exchange (GPW Warsaw).',
    stocks: expandStocks([
      ['PKO', 'PKO.WA', 'PKO Bank Polski', 'Finanzen', 111.24, 1.61, 31.2, 10.4, 2.25, 4.4],
      ['PKN', 'PKN.WA', 'ORLEN SA', 'Energie', 118.16, -5.25, 30.8, 8.2, 0.92, 5.5],
      ['DNP', 'DNP.WA', 'Dino Polska SA', 'Konsum', 35.97, 0.70, 8.0, 24.5, 6.20, 0.0],
      ['ALE', 'ALE.WA', 'Allegro.eu SA', 'Technologie', 71.09, 1.28, 16.9, 23.8, 4.85, 0.0],
      ['CDR', 'CDR.WA', 'CD Projekt SA', 'Technologie', 287.20, 0.53, 6.4, 36.2, 9.80, 0.5],
      ['PEO', 'PEO.WA', 'Bank Pekao SA', 'Finanzen', 164.50, 1.12, 9.7, 7.4, 1.38, 9.6],
      ['PZU', 'PZU.WA', 'PZU SA', 'Finanzen', 49.80, 0.84, 9.6, 8.6, 1.44, 8.2],
      ['LPP', 'LPP.WA', 'LPP SA', 'Konsum', 16850.00, 0.92, 7.0, 18.4, 6.40, 3.6],
      ['KGH', 'KGH.WA', 'KGHM Polska Miedź', 'Rohstoffe', 142.40, 1.35, 6.4, 12.8, 0.94, 1.4],
      ['SAN', 'SAN.WA', 'Banco Santander PL', 'Finanzen', 47.76, 0.78, 11.7, 8.9, 1.62, 6.4],
      ['ALR', 'ALR.WA', 'Alior Bank SA', 'Finanzen', 98.40, 1.04, 2.9, 5.8, 1.18, 4.5],
      ['MBK', 'MBK.WA', 'mBank SA', 'Finanzen', 642.00, 0.88, 6.1, 10.2, 1.72, 0.0],
      ['KRU', 'KRU.WA', 'Kruk SA', 'Finanzen', 462.00, 0.65, 2.0, 8.8, 2.04, 3.9],
      ['KTY', 'KTY.WA', 'Grupa Kęty SA', 'Rohstoffe', 798.00, 0.42, 1.7, 13.6, 3.45, 6.8],
      ['OPL', 'OPL.WA', 'Orange Polska SA', 'Telekom', 8.24, 0.24, 2.4, 12.4, 0.78, 5.8],
      ['PGE', 'PGE.WA', 'PGE Polska Grupa Energ.', 'Versorger', 7.42, 0.54, 3.7, 8.9, 0.32, 0.0],
      ['BDX', 'BDX.WA', 'Budimex SA', 'Industrie', 584.00, 0.62, 3.3, 21.4, 8.90, 5.4],
      ['ZAB', 'ZAB.WA', 'Żabka Group SA', 'Konsum', 32.00, 1.12, 7.2, 24.2, 5.80, 0.0],
      ['JSW', 'JSW.WA', 'Jastrzębska Spółka Węgl.', 'Rohstoffe', 26.80, -0.45, 0.7, 9.4, 0.24, 0.0],
      ['PEP', 'PEP.WA', 'Pepco Group NV', 'Konsum', 18.40, 0.38, 2.4, 13.2, 1.85, 0.0]
    ])
  },
  {
    code: 'AT', flag: '🇦🇹', nameDE: 'Österreich', nameEN: 'Austria',
    exchange: 'Wiener Börse', mic: 'XWBO', city: 'Wien',
    indexName: 'ATX 20', yahooIndex: '^ATX', indexMode: 'direct',
    indexValue: 6405.00, changePct: 1.71, ytdPct: 14.9,
    currency: 'EUR', eurozone: true, region: 'west', tier: 'mid',
    mcapEurBn: 132, pe: 9.2, pb: 1.12, divYield: 5.2, hours: '09:00–17:35 CET',
    summaryDE: 'Alle 20 ATX-Leitwerte der Wiener Börse mit starkem CEE-Fokus.',
    summaryEN: 'All 20 ATX constituents on the Vienna Stock Exchange with strong CEE exposure.',
    stocks: expandStocks([
      ['EBS', 'EBS.VI', 'Erste Group Bank', 'Finanzen', 110.00, 3.00, 44.8, 10.2, 1.78, 4.1],
      ['VER', 'VER.VI', 'VERBUND AG', 'Versorger', 70.60, -2.42, 24.6, 13.4, 2.45, 4.8],
      ['OMV', 'OMV.VI', 'OMV AG', 'Energie', 70.25, 0.50, 23.0, 9.2, 1.18, 7.4],
      ['RBI', 'RBI.VI', 'Raiffeisen Bank Int.', 'Finanzen', 60.10, 3.00, 19.8, 7.6, 0.94, 4.2],
      ['VOE', 'VOE.VI', 'voestalpine AG', 'Rohstoffe', 33.90, 1.50, 6.0, 12.4, 0.78, 2.8],
      ['BG', 'BG.VI', 'BAWAG Group AG', 'Finanzen', 84.60, 1.12, 6.7, 9.1, 1.72, 6.1],
      ['ANDR', 'ANDR.VI', 'ANDRITZ AG', 'Industrie', 58.40, 0.68, 6.1, 11.4, 2.65, 4.3],
      ['VIG', 'VIG.VI', 'Vienna Insurance Group', 'Finanzen', 33.20, 0.74, 4.2, 7.2, 0.72, 4.4],
      ['UQA', 'UQA.VI', 'UNIQA Insurance', 'Finanzen', 8.45, 0.48, 2.6, 8.4, 0.96, 6.7],
      ['WIE', 'WIE.VI', 'Wienerberger AG', 'Industrie', 29.80, 0.84, 3.3, 12.6, 1.18, 3.1],
      ['POST', 'POST.VI', 'Österreichische Post', 'Industrie', 31.20, 0.22, 2.1, 14.8, 2.95, 5.7],
      ['CPI', 'CPI.VI', 'CPI Europe (Immofinanz)', 'Immobilien', 15.04, 0.34, 2.5, 11.8, 0.62, 0.0],
      ['CAI', 'CAI.VI', 'CA Immobilien Anlagen', 'Immobilien', 24.60, 0.28, 2.4, 15.2, 0.88, 3.3],
      ['DOC', 'DOC.VI', 'DO & CO AG', 'Konsum', 178.40, 1.05, 1.9, 21.4, 5.40, 0.8],
      ['EVN', 'EVN.VI', 'EVN AG', 'Versorger', 24.80, 0.32, 4.4, 10.6, 0.68, 3.8],
      ['LNZ', 'LNZ.VI', 'Lenzing AG', 'Rohstoffe', 31.40, 0.64, 1.2, 18.0, 0.94, 0.0],
      ['SBO', 'SBO.VI', 'SBO AG', 'Energie', 34.20, 0.51, 0.54, 9.8, 1.14, 5.8],
      ['TKA', 'TKA.VI', 'Telekom Austria AG', 'Telekom', 8.42, 0.18, 5.6, 9.2, 1.48, 4.3],
      ['ATS', 'ATS.VI', 'AT&S Austria Tech.', 'Technologie', 14.80, 0.92, 0.58, 14.6, 0.56, 0.0],
      ['STR', 'STR.VI', 'STRABAG SE', 'Industrie', 44.20, 0.65, 5.2, 7.8, 1.12, 4.9]
    ])
  },
  {
    code: 'PT', flag: '🇵🇹', nameDE: 'Portugal', nameEN: 'Portugal',
    exchange: 'Euronext Lisbon', mic: 'XLIS', city: 'Lissabon',
    indexName: 'PSI 16', yahooIndex: 'PSI20.LS', indexMode: 'direct',
    indexValue: 9673.27, changePct: 0.23, ytdPct: 6.4,
    currency: 'EUR', eurozone: true, region: 'south', tier: 'mid',
    mcapEurBn: 82, pe: 13.1, pb: 1.62, divYield: 4.2, hours: '09:00–17:30 CET',
    summaryDE: 'Alle 16 PSI-Leitwerte an der Euronext Lissabon.',
    summaryEN: 'All 16 PSI constituents on Euronext Lisbon.',
    stocks: expandStocks([
      ['EDP', 'EDP.LS', 'EDP Energias', 'Versorger', 5.14, 0.23, 21.5, 14.4, 1.72, 4.6],
      ['GALP', 'GALP.LS', 'Galp Energia SGPS', 'Energie', 18.99, -0.37, 14.6, 11.8, 2.85, 3.4],
      ['JMT', 'JMT.LS', 'Jerónimo Martins', 'Konsum', 18.80, -0.63, 11.8, 17.2, 4.65, 3.5],
      ['EDPR', 'EDPR.LS', 'EDP Renováveis', 'Versorger', 13.72, 0.66, 14.2, 24.1, 1.24, 1.6],
      ['BCP', 'BCP.LS', 'Millennium BCP', 'Finanzen', 1.104, 1.42, 16.6, 9.8, 1.48, 3.8],
      ['NOS', 'NOS.LS', 'NOS SGPS SA', 'Telekom', 3.62, 0.28, 1.86, 10.6, 1.84, 9.4],
      ['REN', 'RENE.LS', 'REN Redes Energéticas', 'Versorger', 2.42, 0.16, 1.62, 12.8, 1.08, 6.4],
      ['NVG', 'NVG.LS', 'The Navigator Company', 'Rohstoffe', 3.74, 0.42, 2.66, 9.4, 2.25, 7.6],
      ['SEM', 'SEM.LS', 'Semapa SGPS SA', 'Industrie', 15.20, 0.34, 1.22, 6.8, 0.88, 4.2],
      ['COR', 'COR.LS', 'Corticeira Amorim', 'Industrie', 8.85, 0.22, 1.18, 14.2, 1.48, 3.4],
      ['ALTR', 'ALTR.LS', 'Altri SGPS SA', 'Rohstoffe', 5.34, 0.48, 1.10, 12.4, 2.65, 4.8],
      ['CTT', 'CTT.LS', 'CTT Correios de Portugal', 'Industrie', 4.92, 0.62, 0.68, 11.8, 2.84, 3.5],
      ['EGL', 'EGL.LS', 'Mota-Engil SGPS', 'Industrie', 3.18, 0.74, 0.98, 8.6, 2.10, 4.1],
      ['SON', 'SON.LS', 'Sonae SGPS SA', 'Konsum', 0.96, 0.31, 1.92, 8.4, 0.62, 5.9],
      ['IBS', 'IBS.LS', 'Ibersol SGPS SA', 'Konsum', 7.45, 0.14, 0.31, 12.2, 0.94, 4.0],
      ['NBA', 'NBA.LS', 'Novabase SGPS', 'Technologie', 6.20, 0.25, 0.18, 14.8, 2.15, 2.8]
    ])
  },
  {
    code: 'GR', flag: '🇬🇷', nameDE: 'Griechenland', nameEN: 'Greece',
    exchange: 'Athens Stock Exchange (ATHEX)', mic: 'XATH', city: 'Athen',
    indexName: 'ATG / FTSE 25', yahooIndex: 'GD.AT', indexMode: 'direct',
    indexValue: 2581.84, changePct: 0.81, ytdPct: 18.2,
    currency: 'EUR', eurozone: true, region: 'south', tier: 'mid',
    mcapEurBn: 108, pe: 9.8, pb: 1.26, divYield: 4.6, hours: '09:30–16:20 CET',
    summaryDE: 'Alle 25 FTSE/ATHEX-Large-Cap-Titel der Börse Athen.',
    summaryEN: 'All 25 FTSE/ATHEX Large Cap constituents on the Athens Stock Exchange.',
    stocks: expandStocks([
      ['ETE', 'ETE.AT', 'National Bank of Greece', 'Finanzen', 16.93, 1.68, 15.5, 8.9, 1.48, 4.4],
      ['EUROB', 'EUROB.AT', 'Eurobank Ergasias', 'Finanzen', 4.93, 0.88, 18.2, 8.8, 1.42, 3.9],
      ['TPEIR', 'TPEIR.AT', 'Piraeus Financial', 'Finanzen', 9.72, 2.19, 12.1, 7.4, 1.18, 5.1],
      ['ALPHA', 'ALPHA.AT', 'Alpha Services & Hldgs', 'Finanzen', 4.41, 1.24, 10.4, 8.2, 0.98, 3.6],
      ['MTLN', 'MTLN.L', 'Metlen Energy & Metals', 'Industrie', 40.54, 0.69, 5.8, 9.2, 1.88, 4.1],
      ['PPC', 'PPC.AT', 'Public Power Corp.', 'Versorger', 22.92, 1.87, 8.7, 12.4, 1.54, 2.9],
      ['HTO', 'HTO.AT', 'Hellenic Telecom (OTE)', 'Telekom', 18.31, 0.42, 7.5, 13.6, 3.65, 4.4],
      ['BELA', 'BELA.AT', 'Jumbo SA', 'Konsum', 28.00, 0.64, 3.8, 11.8, 2.85, 6.2],
      ['EEE', 'EEE.AT', 'Coca-Cola HBC AG', 'Konsum', 34.80, 0.38, 12.8, 15.6, 3.90, 2.8],
      ['MOH', 'MOH.AT', 'Motor Oil Hellas', 'Energie', 22.40, 0.52, 2.5, 6.4, 0.88, 7.8],
      ['ELPE', 'ELPE.AT', 'Helleniq Energy', 'Energie', 7.65, 0.34, 2.3, 6.8, 0.78, 8.4],
      ['TITC', 'TITC.AT', 'Titan Cement Int.', 'Rohstoffe', 38.40, 0.92, 3.0, 9.8, 1.72, 2.6],
      ['CENER', 'CENER.AT', 'Cenergy Holdings', 'Industrie', 9.85, 1.15, 2.1, 14.2, 3.40, 1.1],
      ['GEKTERNA', 'GEKTERNA.AT', 'GEK Terna SA', 'Industrie', 18.60, 0.74, 1.9, 13.4, 1.62, 1.6],
      ['VIO', 'VIO.AT', 'Viohalco SA', 'Rohstoffe', 5.84, 0.68, 1.5, 9.6, 0.92, 2.2],
      ['LAMDA', 'LAMDA.AT', 'Lamda Development', 'Immobilien', 7.42, 0.44, 1.3, 16.4, 1.08, 0.0],
      ['AEGN', 'AEGN.AT', 'Aegean Airlines SA', 'Industrie', 11.20, 0.82, 1.0, 7.4, 2.10, 6.8],
      ['BOCHGR', 'BOCHGR.AT', 'Bank of Cyprus Hldgs', 'Finanzen', 10.40, -0.19, 4.6, 7.1, 1.24, 5.8],
      ['OPTIMA', 'OPTIMA.AT', 'Optima Bank SA', 'Finanzen', 13.40, 0.94, 1.0, 7.8, 1.68, 3.4],
      ['SAR', 'SAR.AT', 'Sarantis SA', 'Konsum', 11.40, 0.31, 0.76, 15.2, 2.15, 2.1],
      ['EYDAP', 'EYDAP.AT', 'Athens Water Supply', 'Versorger', 5.95, 0.18, 0.63, 21.0, 0.74, 2.4],
      ['AIA', 'AIA.AT', 'Athens Int. Airport', 'Industrie', 8.42, 0.45, 2.5, 11.6, 3.20, 7.8],
      ['ELHA', 'ELHA.AT', 'ElvalHalcor SA', 'Rohstoffe', 2.04, 0.56, 0.76, 11.4, 0.82, 2.4],
      ['PPA', 'PPA.AT', 'Piraeus Port Authority', 'Industrie', 31.20, 0.62, 0.78, 10.8, 2.05, 4.5],
      ['DAIR', 'ELLAKTOR.AT', 'Ellaktor SA', 'Industrie', 2.18, 0.28, 0.76, 10.2, 0.94, 4.6]
    ])
  },
  {
    code: 'CZ', flag: '🇨🇿', nameDE: 'Tschechien', nameEN: 'Czechia',
    exchange: 'Prague Stock Exchange (PSE)', mic: 'XPRA', city: 'Prag',
    indexName: 'PX 11', yahooIndex: null, indexMode: 'basket',
    indexValue: 1904.71, changePct: 0.54, ytdPct: 16.8,
    currency: 'CZK', eurozone: false, region: 'cee', tier: 'mid',
    mcapEurBn: 64, pe: 11.1, pb: 1.54, divYield: 5.9, hours: '09:00–16:20 CET',
    summaryDE: 'Alle 11 PX-Indexaktien der Prager Börse (ČEZ, Komerční banka, Moneta, Colt CZ, Philip Morris ČR u. a.).',
    summaryEN: 'All 11 Prague PX index constituents (ČEZ, Komerční banka, Moneta, Colt CZ, Philip Morris ČR & more).',
    stocks: expandStocks([
      ['CEZ', 'CEZ.PR', 'ČEZ a.s.', 'Versorger', 1311.00, -0.83, 28.8, 16.2, 2.35, 4.6],
      ['KOMB', 'KOMB.PR', 'Komerční banka', 'Finanzen', 960.00, 0.84, 7.5, 11.2, 1.48, 8.6],
      ['MONET', 'MONET.PR', 'Moneta Money Bank', 'Finanzen', 178.30, 0.91, 3.7, 12.4, 2.45, 6.4],
      ['COLT', 'COLT.PR', 'Colt CZ Group SE', 'Industrie', 794.00, 2.19, 1.9, 14.2, 2.30, 4.0],
      ['KOFOL', 'KOFOL.PR', 'Kofola ČeskoSlovensko', 'Konsum', 490.00, -0.41, 0.45, 15.8, 4.10, 4.8],
      ['TABAK', 'TABAK.PR', 'Philip Morris ČR', 'Konsum', 16760.00, 0.36, 1.88, 13.4, 3.85, 7.4],
      ['ERBAG', 'ERBAG.PR', 'Erste Group Bank (PSE)', 'Finanzen', 2687.00, 2.85, 44.8, 10.2, 1.78, 4.1],
      ['VIG', 'VIG.PR', 'Vienna Insurance (PSE)', 'Finanzen', 2000.00, 0.72, 4.2, 7.2, 0.72, 4.4],
      ['GEV', 'GEV.PR', 'Gevorkyan a.s.', 'Industrie', 163.50, 2.83, 0.13, 16.2, 2.15, 1.2],
      ['TMR', 'TMR.PR', 'Tatry Mountain Resorts', 'Konsum', 346.00, 6.13, 0.19, 18.4, 1.42, 0.0],
      ['PEN', 'PEN.PR', 'Photon Energy NV', 'Versorger', 32.40, 0.45, 0.08, 19.2, 0.98, 0.0]
    ])
  },
  {
    code: 'HU', flag: '🇭🇺', nameDE: 'Ungarn', nameEN: 'Hungary',
    exchange: 'Budapest Stock Exchange (BÉT)', mic: 'XBUD', city: 'Budapest',
    indexName: 'BUX 16', yahooIndex: '^BUX.BD', indexMode: 'direct',
    indexValue: 146781.08, changePct: 2.92, ytdPct: 22.4,
    currency: 'HUF', eurozone: false, region: 'cee', tier: 'mid',
    mcapEurBn: 46, pe: 7.6, pb: 1.28, divYield: 4.8, hours: '09:00–17:00 CET',
    summaryDE: 'Alle 16 BUX-Indexaktien der Budapester Börse — von OTP, MOL, Richter & Magyar Telekom bis Opus, Alteo & Zwack.',
    summaryEN: 'All 16 Budapest BUX index constituents — from OTP, MOL, Richter & Magyar Telekom to Opus, Alteo & Zwack.',
    stocks: expandStocks([
      ['OTP', 'OTP.BD', 'OTP Bank Nyrt.', 'Finanzen', 41050.00, 4.16, 31.2, 8.4, 2.05, 3.2],
      ['MOL', 'MOL.BD', 'MOL Group Nyrt.', 'Energie', 4740.00, 0.81, 10.5, 7.8, 0.94, 6.8],
      ['RICHTER', 'RICHTER.BD', 'Richter Gedeon Nyrt.', 'Gesundheit', 9765.00, 0.88, 4.9, 9.2, 1.52, 4.2],
      ['MTELEKOM', 'MTELEKOM.BD', 'Magyar Telekom', 'Telekom', 1086.00, -0.18, 2.8, 8.1, 1.62, 6.4],
      ['4IG', '4IG.BD', '4iG Nyrt.', 'Technologie', 1690.00, 14.27, 1.38, 15.5, 2.35, 0.0],
      ['OPUS', 'OPUS.BD', 'OPUS GLOBAL Nyrt.', 'Industrie', 518.00, 1.18, 0.98, 7.6, 0.82, 2.4],
      ['ANY', 'ANY.BD', 'ANY Security Printing', 'Industrie', 6150.00, 0.65, 0.25, 11.4, 3.85, 5.8],
      ['GSPARK', 'GSPARK.BD', 'Graphisoft Park SE', 'Immobilien', 4920.00, 0.42, 0.14, 14.2, 1.48, 5.2],
      ['PANNERGY', 'PANNERGY.BD', 'PannErgy Nyrt.', 'Versorger', 1420.00, 0.35, 0.08, 12.6, 1.34, 3.4],
      ['WABERERS', 'WABERERS.BD', "Waberer's International", 'Industrie', 4280.00, 0.72, 0.21, 9.8, 1.42, 3.1],
      ['MASTERPLAST', 'MASTERPLAST.BD', 'Masterplast Nyrt.', 'Industrie', 2460.00, 0.48, 0.11, 15.4, 1.18, 0.0],
      ['AUTOWALLIS', 'AUTOWALLIS.BD', 'AutoWallis Nyrt.', 'Konsum', 164.00, 0.61, 0.24, 9.4, 1.65, 2.8],
      ['ALTEO', 'ALTEO.BD', 'ALTEO Energiaszolgáltató', 'Versorger', 4620.00, 0.88, 0.25, 10.6, 2.45, 5.1],
      ['RABA', 'RABA.BD', 'RÁBA Járműipari', 'Industrie', 2485.00, 0.40, 0.09, 13.8, 1.28, 1.8],
      ['APPENINN', 'APPENINN.BD', 'Appeninn Holding', 'Immobilien', 785.00, 0.26, 0.10, 11.2, 0.74, 0.0],
      ['ZWACK', 'ZWACK.BD', 'Zwack Unicum Nyrt.', 'Konsum', 27400.00, 0.18, 0.15, 14.6, 4.90, 5.6]
    ])
  },
  {
    code: 'RO', flag: '🇷🇴', nameDE: 'Rumänien', nameEN: 'Romania',
    exchange: 'Bucharest Stock Exchange (BVB)', mic: 'XBSE', city: 'Bukarest',
    indexName: 'BET 20', yahooIndex: 'TVBETETF.RO', indexMode: 'etf_proxy',
    indexValue: 58.52, changePct: 0.84, ytdPct: 19.6,
    currency: 'RON', eurozone: false, region: 'cee', tier: 'mid',
    mcapEurBn: 51, pe: 9.4, pb: 1.42, divYield: 6.7, hours: '09:45–17:45 CET',
    summaryDE: 'Alle 20 BET-Indexaktien der Börse Bukarest (BVB) inkl. Hidroelectrica, Banca Transilvania, OMV Petrom, Romgaz & Digi.',
    summaryEN: 'All 20 Bucharest BET index constituents on BVB including Hidroelectrica, Banca Transilvania, OMV Petrom, Romgaz & Digi.',
    stocks: expandStocks([
      ['H2O', 'H2O.RO', 'Hidroelectrica SA', 'Versorger', 194.60, 2.31, 16.4, 13.6, 2.48, 7.8],
      ['TLV', 'TLV.RO', 'Banca Transilvania', 'Finanzen', 36.88, 1.04, 6.3, 8.2, 1.98, 5.4],
      ['SNP', 'SNP.RO', 'OMV Petrom SA', 'Energie', 1.332, 0.30, 15.5, 10.2, 1.62, 6.8],
      ['SNG', 'SNG.RO', 'Romgaz SA', 'Energie', 18.44, 1.21, 13.2, 9.9, 2.15, 4.8],
      ['SNN', 'SNN.RO', 'Nuclearelectrica SA', 'Versorger', 56.20, -1.06, 3.2, 9.1, 1.24, 6.9],
      ['BRD', 'BRD.RO', 'BRD Groupe Société Gén.', 'Finanzen', 21.40, 0.85, 2.8, 9.4, 1.54, 7.2],
      ['M', 'M.RO', 'MedLife SA', 'Gesundheit', 6.18, 0.65, 0.62, 28.4, 4.90, 0.0],
      ['EL', 'EL.RO', 'Electrica SA', 'Versorger', 14.85, 0.74, 0.96, 10.6, 0.84, 3.1],
      ['FP', 'FP.RO', 'Fondul Proprietatea', 'Finanzen', 0.412, 0.48, 0.44, 7.2, 0.62, 8.4],
      ['DIGI', 'DIGI.RO', 'Digi Communications NV', 'Telekom', 68.40, 0.92, 1.28, 14.8, 2.45, 2.1],
      ['TGN', 'TGN.RO', 'Transgaz SA', 'Versorger', 26.80, 0.54, 0.94, 12.2, 1.08, 3.8],
      ['TEL', 'TEL.RO', 'Transelectrica SA', 'Versorger', 42.60, 0.62, 0.58, 9.8, 0.72, 4.6],
      ['ONE', 'ONE.RO', 'One United Properties', 'Immobilien', 0.88, 0.45, 0.62, 7.4, 0.88, 3.4],
      ['TTS', 'TTS.RO', 'Transport Trade Services', 'Industrie', 7.42, 0.58, 0.25, 6.8, 0.94, 5.2],
      ['AQ', 'AQ.RO', 'Aquila Part Prod Com', 'Konsum', 1.38, 0.36, 0.31, 13.4, 2.85, 4.4],
      ['WINE', 'WINE.RO', 'Purcari Wineries plc', 'Konsum', 15.80, 0.44, 0.12, 9.8, 1.52, 4.8],
      ['SFG', 'SFG.RO', 'Sphera Franchise Group', 'Konsum', 41.20, 0.72, 0.30, 14.2, 8.40, 5.4],
      ['COTE', 'COTE.RO', 'Conpet SA', 'Energie', 82.40, 0.24, 0.13, 11.4, 1.04, 8.6],
      ['TRP', 'TRP.RO', 'TeraPlast SA', 'Industrie', 0.495, 0.61, 0.22, 18.6, 2.10, 0.0],
      ['PE', 'PE.RO', 'Premier Energy plc', 'Versorger', 21.80, 0.82, 0.51, 11.8, 1.48, 3.6]
    ])
  },
  {
    code: 'LU', flag: '🇱🇺', nameDE: 'Luxemburg', nameEN: 'Luxembourg',
    exchange: 'Luxembourg Stock Exchange (LuxSE)', mic: 'XLUX', city: 'Luxemburg',
    indexName: 'LuxX 9', yahooIndex: null, indexMode: 'basket',
    indexValue: 1484.82, changePct: 1.13, ytdPct: 5.4,
    currency: 'EUR', eurozone: true, region: 'west', tier: 'mid',
    mcapEurBn: 58, pe: 11.3, pb: 1.08, divYield: 3.8, hours: '09:00–17:30 CET',
    summaryDE: 'Alle 9 LuxX-Aktien der Luxemburger Börse (ArcelorMittal, Aperam, SES, RTL, Reinet, Brederode, Luxempart u. a.).',
    summaryEN: 'All 9 LuxX equity constituents on LuxSE (ArcelorMittal, Aperam, SES, RTL, Reinet, Brederode, Luxempart & more).',
    stocks: expandStocks([
      ['MT', 'MT.AS', 'ArcelorMittal SA', 'Rohstoffe', 57.86, 1.44, 49.0, 11.4, 0.89, 1.5],
      ['APAM', 'APAM.AS', 'Aperam SA', 'Rohstoffe', 32.78, 1.36, 2.4, 12.6, 0.72, 6.2],
      ['SESG', 'SESG.PA', 'SES SA', 'Telekom', 4.66, 2.64, 2.0, 9.4, 0.54, 9.6],
      ['RRTL', 'RRTL.DE', 'RTL Group SA', 'Konsum', 30.35, 0.83, 4.7, 11.0, 1.24, 8.8],
      ['REINET', 'REINA.AS', 'Reinet Investments', 'Finanzen', 24.35, -0.61, 4.8, 8.9, 0.76, 1.6],
      ['BREB', 'BREB.BR', 'Brederode SA', 'Finanzen', 112.40, 0.45, 3.3, 12.2, 0.84, 1.2],
      ['LXM', null, 'Luxempart SA', 'Finanzen', 76.50, 0.32, 1.58, 10.4, 0.72, 2.8],
      ['SOCFINAF', null, 'Socfinaf SA', 'Rohstoffe', 13.80, 0.14, 0.25, 8.6, 0.48, 5.2],
      ['SOCFINASIA', null, 'Socfinasia SA', 'Rohstoffe', 14.90, 0.22, 0.29, 8.2, 0.58, 5.8]
    ])
  },
  {
    code: 'HR', flag: '🇭🇷', nameDE: 'Kroatien', nameEN: 'Croatia',
    exchange: 'Zagreb Stock Exchange (ZSE)', mic: 'XZAG', city: 'Zagreb',
    indexName: 'CROBEX 20', yahooIndex: 'ECDC.DE', indexMode: 'etf_proxy',
    indexValue: 3288.52, changePct: 0.10, ytdPct: 21.3,
    currency: 'EUR', eurozone: true, region: 'cee', tier: 'small',
    mcapEurBn: 26, pe: 12.6, pb: 1.32, divYield: 3.9, hours: '09:00–16:00 CET',
    summaryDE: 'Alle 20 CROBEX-Indexaktien der Börse Zagreb (ZSE) im Euro-Raum.',
    summaryEN: 'All 20 CROBEX index constituents on the Zagreb Stock Exchange (ZSE) in the Eurozone.',
    stocks: expandStocks([
      ['HT', '3HT.F', 'Hrvatski Telekom', 'Telekom', 42.00, 0.00, 3.28, 18.4, 1.88, 4.2],
      ['KOEI', null, 'Končar Elektroindustrija', 'Industrie', 448.00, 1.59, 1.15, 14.2, 2.45, 1.4],
      ['PODR', null, 'Podravka d.d.', 'Konsum', 158.50, 0.44, 1.13, 15.8, 1.92, 2.1],
      ['RIVP', null, 'Valamar Riviera', 'Konsum', 5.64, 0.71, 0.71, 16.5, 1.54, 3.9],
      ['ATGR', null, 'Atlantic Grupa', 'Konsum', 53.00, 0.38, 0.70, 17.9, 1.42, 2.4],
      ['ADRS2', null, 'Adris Grupa Pref.', 'Finanzen', 64.20, 0.46, 1.05, 11.4, 0.88, 4.1],
      ['ERNT', null, 'Ericsson Nikola Tesla', 'Technologie', 196.00, 0.52, 0.26, 12.8, 3.20, 6.8],
      ['HPB', null, 'Hrvatska Poštanska Banka', 'Finanzen', 318.00, 0.94, 0.64, 6.2, 0.98, 4.5],
      ['SPAN', null, 'Span d.d.', 'Technologie', 49.40, 0.82, 0.10, 19.4, 2.85, 2.0],
      ['ZABA', null, 'Zagrebačka banka', 'Finanzen', 24.80, 0.78, 7.94, 10.6, 2.15, 5.8],
      ['KODT', null, 'Končar D&ST d.d.', 'Industrie', 2140.00, 1.42, 1.10, 11.8, 4.40, 2.1],
      ['ADPL', null, 'AD Plastik d.d.', 'Industrie', 10.80, 0.28, 0.045, 14.6, 0.62, 0.0],
      ['ARNT', null, 'Arena Hospitality', 'Konsum', 34.60, 0.34, 0.18, 15.8, 0.74, 2.2],
      ['ATPL', null, 'Atlantska Plovidba', 'Industrie', 52.40, 0.41, 0.073, 12.2, 0.68, 0.0],
      ['DLKV', null, 'Dalekovod d.d.', 'Industrie', 4.18, 0.64, 0.17, 13.4, 1.45, 0.0],
      ['PLAG', null, 'Plava Laguna d.d.', 'Konsum', 412.00, 0.25, 0.90, 15.2, 1.38, 3.2],
      ['JNAF', null, 'JANAF d.d.', 'Energie', 824.00, 0.36, 0.83, 14.8, 1.12, 3.6],
      ['LKPC', null, 'Luka Ploče d.d.', 'Industrie', 142.00, 0.42, 0.06, 11.6, 0.94, 2.8],
      ['INGR', null, 'Ingra d.d.', 'Industrie', 2.48, 0.32, 0.034, 12.4, 0.76, 0.0],
      ['VLEN', null, 'Viktor Lenac d.d.', 'Industrie', 4.62, 0.44, 0.078, 9.8, 1.08, 3.8]
    ])
  },
  {
    code: 'SI', flag: '🇸🇮', nameDE: 'Slowenien', nameEN: 'Slovenia',
    exchange: 'Ljubljana Stock Exchange (LJSE)', mic: 'XLJU', city: 'Ljubljana',
    indexName: 'SBITOP 9', yahooIndex: 'ICSLOETF.RO', indexMode: 'etf_proxy',
    indexValue: 1837.28, changePct: -0.30, ytdPct: 24.5,
    currency: 'EUR', eurozone: true, region: 'cee', tier: 'small',
    mcapEurBn: 13.4, pe: 8.9, pb: 1.18, divYield: 5.8, hours: '09:00–15:30 CET',
    summaryDE: 'Alle 9 offiziellen SBITOP-Indexaktien der Börse Ljubljana (Krka, NLB, Petrol, Triglav, Sava Re, Telekom, Cinkarna, Luka Koper, Equinox).',
    summaryEN: 'All 9 official SBITOP index constituents on LJSE (Krka, NLB, Petrol, Triglav, Sava Re, Telekom, Cinkarna, Luka Koper, Equinox).',
    stocks: expandStocks([
      ['KRKG', 'KRK.WA', 'Krka d.d.', 'Gesundheit', 250.80, 0.36, 4.98, 12.1, 2.28, 5.1, 'PLN'],
      ['NLBR', 'NLB.L', 'NLB d.d. (GDR)', 'Finanzen', 11.20, 0.00, 2.72, 5.4, 0.88, 8.1, 'EUR'],
      ['PETG', null, 'Petrol d.d.', 'Energie', 36.40, 0.55, 1.51, 10.8, 1.48, 5.2],
      ['ZVTG', null, 'Zavarovalnica Triglav', 'Finanzen', 44.80, 0.67, 1.02, 9.6, 1.04, 5.6],
      ['POSR', null, 'Sava Re d.d.', 'Finanzen', 46.20, 0.87, 0.79, 9.1, 1.12, 4.5],
      ['TLSG', null, 'Telekom Slovenije', 'Telekom', 78.50, 0.38, 0.51, 10.2, 0.82, 7.9],
      ['CICG', null, 'Cinkarna Celje d.d.', 'Rohstoffe', 29.40, 0.51, 0.24, 11.4, 1.18, 6.4],
      ['LKPG', null, 'Luka Koper d.d.', 'Industrie', 44.20, 0.64, 0.62, 10.4, 1.02, 4.5],
      ['EQNX', null, 'Equinox Nepremičnine', 'Immobilien', 61.50, 0.22, 0.11, 14.8, 0.74, 3.1]
    ])
  },
  {
    code: 'BG', flag: '🇧🇬', nameDE: 'Bulgarien', nameEN: 'Bulgaria',
    exchange: 'Bulgarian Stock Exchange (BSE Sofia)', mic: 'XBUL', city: 'Sofia',
    indexName: 'SOFIX 15', yahooIndex: 'BGX.DE', indexMode: 'etf_proxy',
    indexValue: 957.20, changePct: -0.55, ytdPct: 17.8,
    currency: 'EUR', eurozone: true, region: 'cee', tier: 'small',
    mcapEurBn: 9.2, pe: 10.2, pb: 1.14, divYield: 3.6, hours: '08:30–16:00 CET',
    summaryDE: 'Alle 15 offiziellen SOFIX-Indexaktien der BSE Sofia (seit 01.01.2026 im Euro-Raum!).',
    summaryEN: 'All 15 official SOFIX constituents on BSE Sofia (Eurozone member since Jan 1, 2026!).',
    stocks: expandStocks([
      ['SLYG', 'SLYG.DE', 'Shelly Group SE', 'Technologie', 66.00, 0.00, 1.19, 28.4, 11.2, 0.7],
      ['SFA', null, 'Sopharma AD', 'Gesundheit', 3.18, 0.63, 0.57, 11.4, 1.42, 4.2],
      ['FIB', null, 'First Investment Bank', 'Finanzen', 2.34, 0.86, 0.35, 5.2, 0.44, 0.0],
      ['BSE', null, 'Bulgarian Stock Exchange', 'Finanzen', 4.28, 0.47, 0.06, 14.1, 2.35, 4.8],
      ['ATER', null, 'Advance Terrafund REIT', 'Immobilien', 1.72, 0.29, 0.15, 12.8, 0.88, 6.9],
      ['CCB', null, 'Central Cooperative Bank', 'Finanzen', 0.84, 0.42, 0.11, 4.6, 0.34, 0.0],
      ['CHIM', null, 'Chimimport AD', 'Finanzen', 0.38, 0.26, 0.09, 3.8, 0.14, 0.0],
      ['DUH', null, 'Doverie United Holding', 'Finanzen', 4.42, 0.54, 0.095, 4.2, 0.48, 2.2],
      ['EUBG', null, 'Eurohold Bulgaria', 'Finanzen', 0.88, 0.38, 0.23, 8.9, 0.92, 0.0],
      ['SFT', null, 'Sopharma Trading AD', 'Gesundheit', 3.04, 0.32, 0.10, 11.2, 1.98, 4.9],
      ['AGH', null, 'Agria Group Holding', 'Konsum', 10.60, 0.48, 0.072, 6.8, 0.58, 1.9],
      ['MSH', null, 'M+S Hydraulic AD', 'Industrie', 5.24, 0.22, 0.21, 14.6, 3.10, 4.2],
      ['BREF', null, 'Bulgarian Real Estate Fund', 'Immobilien', 1.84, 0.34, 0.064, 11.8, 0.86, 5.8],
      ['GR6', null, 'Gradus AD', 'Konsum', 0.72, 0.14, 0.17, 15.2, 0.94, 3.4],
      ['SGH', null, 'Sirma Group Holding', 'Technologie', 0.56, 0.72, 0.033, 12.4, 0.72, 2.1]
    ])
  },
  {
    code: 'EE', flag: '🇪🇪', nameDE: 'Estland', nameEN: 'Estonia',
    exchange: 'Nasdaq Tallinn', mic: 'XTAL', city: 'Tallinn',
    indexName: 'OMX Tallinn 15', yahooIndex: '^OMXTGI', indexMode: 'direct',
    indexValue: 2221.87, changePct: 0.45, ytdPct: 8.1,
    currency: 'EUR', eurozone: true, region: 'baltic', tier: 'small',
    mcapEurBn: 5.4, pe: 11.8, pb: 1.36, divYield: 4.1, hours: '09:00–15:00 CET',
    summaryDE: 'Alle 15 Hauptwerte der Nasdaq Tallinn (OMX Tallinn).',
    summaryEN: 'All 15 main list constituents on Nasdaq Tallinn (OMX Tallinn).',
    stocks: expandStocks([
      ['LHV1T', 'LHV1T.TL', 'LHV Group AS', 'Finanzen', 3.12, -0.16, 1.01, 8.4, 1.62, 4.1],
      ['CPA1T', 'CPA1T.TL', 'Coop Pank AS', 'Finanzen', 2.38, 0.63, 0.23, 7.9, 1.18, 3.8],
      ['TAL1T', 'TAL1T.TL', 'Tallink Grupp AS', 'Industrie', 0.602, 0.17, 0.45, 9.8, 0.58, 8.9],
      ['TSM1T', 'TSM1T.TL', 'Tallinna Sadam', 'Industrie', 1.226, -0.16, 0.32, 13.2, 0.84, 6.1],
      ['MRK1T', 'MRK1T.TL', 'Merko Ehitus AS', 'Industrie', 25.20, 0.40, 0.45, 8.9, 1.88, 5.5],
      ['TKM1T', 'TKM1T.TL', 'TKM Grupp AS', 'Konsum', 9.65, 0.24, 0.39, 11.4, 1.48, 7.4],
      ['TVE1T', 'TVE1T.TL', 'Tallinna Vesi AS', 'Versorger', 10.40, 0.18, 0.21, 14.6, 1.65, 6.2],
      ['HAE1T', 'HAE1T.TL', 'Harju Elekter Group', 'Industrie', 4.65, 0.42, 0.086, 15.8, 1.02, 2.8],
      ['ARC1T', 'ARC1T.TL', 'Arco Vara AS', 'Immobilien', 1.44, 0.28, 0.015, 11.2, 0.68, 4.2],
      ['EFT1T', 'EFT1T.TL', 'EfTEN Real Estate Fund', 'Immobilien', 19.50, 0.16, 0.21, 13.4, 0.94, 5.4],
      ['NCN1T', 'NCN1T.TL', 'Nordecon AS', 'Industrie', 0.58, 0.34, 0.018, 12.6, 0.64, 0.0],
      ['PRF1T', 'PRF1T.TL', 'PRFoods AS', 'Konsum', 0.05, -0.45, 0.009, 18.0, 0.52, 0.0],
      ['SFG1T', 'SFG1T.TL', 'Silvano Fashion Group', 'Konsum', 1.14, 0.26, 0.041, 6.4, 0.68, 0.0],
      ['INF1T', 'INF1T.TL', 'Infortar AS', 'Energie', 66.60, 0.52, 0.81, 8.6, 0.98, 7.8],
      ['BLC1T', null, 'Baltic Horizon Fund', 'Immobilien', 0.36, 0.18, 0.052, 14.0, 0.44, 0.0]
    ])
  },
  {
    code: 'LT', flag: '🇱🇹', nameDE: 'Litauen', nameEN: 'Lithuania',
    exchange: 'Nasdaq Vilnius', mic: 'XLIT', city: 'Vilnius',
    indexName: 'OMX Vilnius 15', yahooIndex: '^OMXVGI', indexMode: 'direct',
    indexValue: 1500.93, changePct: -0.03, ytdPct: 11.4,
    currency: 'EUR', eurozone: true, region: 'baltic', tier: 'small',
    mcapEurBn: 5.9, pe: 10.6, pb: 1.24, divYield: 5.3, hours: '09:00–15:00 CET',
    summaryDE: 'Alle 15 Hauptwerte der Nasdaq Vilnius (OMX Vilnius).',
    summaryEN: 'All 15 main list constituents on Nasdaq Vilnius (OMX Vilnius).',
    stocks: expandStocks([
      ['IGN1L', 'IGN1L.VS', 'Ignitis grupė AB', 'Versorger', 22.05, -0.45, 1.60, 8.2, 0.68, 6.1],
      ['ROE1L', 'ROE1L.VS', 'Artea Bankas AB', 'Finanzen', 0.831, 0.97, 0.62, 7.4, 0.98, 5.5],
      ['TEL1L', 'TEL1L.VS', 'Telia Lietuva AB', 'Telekom', 2.20, 0.00, 1.28, 14.8, 3.10, 4.8],
      ['APG1L', 'APG1L.VS', 'Apranga APB', 'Konsum', 3.97, 1.02, 0.22, 12.1, 2.45, 6.9],
      ['GRG1L', 'GRG1L.VS', 'Grigeo Group AB', 'Rohstoffe', 0.946, 0.85, 0.13, 9.5, 1.18, 4.2],
      ['IVL1L', 'IVL1L.VS', 'Invalda INVL AB', 'Finanzen', 29.00, 0.42, 0.34, 8.6, 1.58, 3.1],
      ['AMG1L', 'AMG1L.VS', 'Amber Grid AB', 'Versorger', 1.18, 0.18, 0.21, 13.6, 0.86, 5.1],
      ['AUG1L', 'AUG1L.VS', 'AUGA group AB', 'Konsum', 0.07, -0.42, 0.054, 16.4, 0.64, 0.0],
      ['KNF1L', null, 'KN Energies AB', 'Energie', 0.295, 0.34, 0.11, 11.2, 0.56, 3.8],
      ['LNA1L', null, 'Akola Group AB', 'Konsum', 1.38, 0.48, 0.23, 8.4, 0.84, 4.4],
      ['PZV1L', 'PZV1L.VS', 'Pieno žvaigždės AB', 'Konsum', 2.05, 0.27, 0.068, 9.2, 1.42, 5.8],
      ['RSU1L', 'RSU1L.VS', 'Rokiškio sūris AB', 'Konsum', 4.34, 0.36, 0.14, 7.8, 0.72, 4.2],
      ['VLP1L', 'VLP1L.VS', 'Vilkyškių pieninė', 'Konsum', 15.40, 0.54, 0.077, 8.6, 1.24, 3.9],
      ['ZMP1L', 'ZMP1L.VS', 'Žemaitijos pienas', 'Konsum', 2.72, 0.24, 0.10, 7.2, 0.88, 5.2],
      ['CTS1L', 'CTS1L.VS', 'City Service SE', 'Industrie', 0.28, 0.35, 0.01, 11.4, 0.76, 0.0]
    ])
  },
  {
    code: 'LV', flag: '🇱🇻', nameDE: 'Lettland', nameEN: 'Latvia',
    exchange: 'Nasdaq Riga', mic: 'XRIS', city: 'Riga',
    indexName: 'OMX Riga 9', yahooIndex: '^OMXRGI', indexMode: 'direct',
    indexValue: 1017.92, changePct: -0.06, ytdPct: 4.6,
    currency: 'EUR', eurozone: true, region: 'baltic', tier: 'small',
    mcapEurBn: 1.4, pe: 12.1, pb: 1.44, divYield: 3.4, hours: '09:00–15:00 CET',
    summaryDE: 'Alle 9 OMX-Riga-Aktien der Nasdaq Riga (Lettland).',
    summaryEN: 'All 9 OMX Riga listed equities on Nasdaq Riga (Latvia).',
    stocks: expandStocks([
      ['MDARA', 'MDARA.RG', 'Madara Cosmetics AS', 'Konsum', 10.35, -1.43, 0.039, 18.2, 3.65, 3.4],
      ['SAF1R', 'SAF1R.RG', 'SAF Tehnika AS', 'Technologie', 16.25, -0.31, 0.048, 16.6, 2.25, 3.2],
      ['DGR1R', 'DGR1R.RG', 'DelfinGroup AS', 'Finanzen', 1.905, 0.00, 0.086, 9.1, 2.48, 7.4],
      ['VIRSI', 'VIRSI.RG', 'Virši-A AS', 'Energie', 4.40, -0.23, 0.066, 11.0, 1.62, 2.5],
      ['IDX1R', 'IDX1R.RG', 'IPAS Indexo', 'Finanzen', 2.65, 0.38, 0.045, 19.4, 2.15, 0.0],
      ['BAL1R', 'BAL1R.RG', 'Amber Latvijas Balzams', 'Konsum', 7.45, 0.14, 0.056, 8.8, 0.42, 4.1],
      ['HMX1R', 'HMX1R.RG', 'HansaMatrix AS', 'Technologie', 8.20, 0.24, 0.015, 14.2, 1.18, 0.0],
      ['KA1R', 'KA1R.RG', 'Kurzemes Atslēga 1', 'Industrie', 0.48, 0.00, 0.004, 12.0, 0.54, 0.0],
      ['LJM1R', 'LJM1R.RG', 'Latvijas Jūras med.', 'Gesundheit', 3.40, 0.18, 0.003, 11.4, 0.72, 2.2]
    ])
  },
  {
    code: 'CY', flag: '🇨🇾', nameDE: 'Zypern', nameEN: 'Cyprus',
    exchange: 'Cyprus Stock Exchange (CSE)', mic: 'XCYS', city: 'Nikosia',
    indexName: 'CSE General 12', yahooIndex: null, indexMode: 'basket',
    indexValue: 227.96, changePct: -0.19, ytdPct: 23.1,
    currency: 'EUR', eurozone: true, region: 'south', tier: 'small',
    mcapEurBn: 7.1, pe: 6.9, pb: 0.92, divYield: 4.9, hours: '09:30–16:20 CET',
    summaryDE: 'Alle 12 Hauptmarkt-Werte der Cyprus Stock Exchange (CSE Nikosia).',
    summaryEN: 'All 12 Main Market constituents on the Cyprus Stock Exchange (CSE Nicosia).',
    stocks: expandStocks([
      ['BOCH', 'BOCHGR.AT', 'Bank of Cyprus', 'Finanzen', 10.40, -0.19, 4.62, 7.1, 1.24, 5.8],
      ['HB', null, 'Hellenic Bank plc', 'Finanzen', 4.76, 0.42, 1.97, 5.4, 0.94, 4.2],
      ['DEM', null, 'Demetra Holdings', 'Finanzen', 1.64, 0.61, 0.33, 5.1, 0.68, 3.1],
      ['LOG', null, 'Logicom Public Ltd', 'Technologie', 3.42, 0.59, 0.25, 8.4, 0.92, 3.5],
      ['VCW', null, 'Vassiliko Cement', 'Rohstoffe', 3.74, 0.27, 0.27, 9.8, 1.04, 5.9],
      ['KEO', null, 'KEO plc', 'Konsum', 2.18, 0.34, 0.092, 10.6, 0.76, 3.8],
      ['SALA', null, 'Salamis Tours Holdings', 'Industrie', 4.12, 0.48, 0.15, 7.8, 0.88, 3.4],
      ['LP', null, 'Lordos United Plastics', 'Industrie', 0.26, 0.00, 0.009, 9.4, 0.48, 2.4],
      ['PETRO', null, 'Petrolina Holdings', 'Energie', 0.96, 0.21, 0.084, 8.2, 0.64, 5.2],
      ['ATL', null, 'Atlantic Insurance', 'Finanzen', 2.08, 0.38, 0.081, 8.6, 1.08, 6.2],
      ['CCC', null, 'Cyprus Cement Public', 'Rohstoffe', 0.74, 0.27, 0.10, 9.2, 0.52, 4.1],
      ['WOOL', null, 'Woolworth Cyprus Prop.', 'Immobilien', 0.14, 0.00, 0.016, 11.4, 0.38, 0.0]
    ])
  },
  {
    code: 'MT', flag: '🇲🇹', nameDE: 'Malta', nameEN: 'Malta',
    exchange: 'Malta Stock Exchange (MSE)', mic: 'XMAL', city: 'Valletta',
    indexName: 'MSE Equity 15', yahooIndex: null, indexMode: 'reference',
    indexValue: 3892.15, changePct: 0.16, ytdPct: 4.2,
    currency: 'EUR', eurozone: true, region: 'south', tier: 'small',
    mcapEurBn: 4.6, pe: 11.4, pb: 1.06, divYield: 4.3, hours: '09:30–12:30 CET',
    summaryDE: 'Alle 15 Kernwerte des MSE Equity Price Index der Börse Malta (Valletta).',
    summaryEN: 'All 15 core constituents of the MSE Equity Price Index on the Malta Stock Exchange.',
    stocks: expandStocks([
      ['BOV', null, 'Bank of Valletta', 'Finanzen', 1.76, 0.57, 1.03, 6.2, 0.78, 5.4],
      ['MIA', null, 'Malta Int. Airport', 'Industrie', 6.15, 0.33, 0.83, 18.6, 4.15, 3.1],
      ['HSB', null, 'HSBC Bank Malta', 'Finanzen', 1.44, -0.35, 0.52, 5.8, 0.86, 7.2],
      ['GO', null, 'GO plc', 'Telekom', 2.86, 0.18, 0.29, 15.2, 2.45, 4.9],
      ['RS2', null, 'RS2 Software plc', 'Technologie', 0.58, 0.00, 0.14, 21.0, 2.85, 0.0],
      ['APS', null, 'APS Bank plc', 'Finanzen', 0.56, 0.36, 0.21, 9.8, 0.74, 4.6],
      ['FGL', null, 'Simonds Farsons Cisk', 'Konsum', 6.85, 0.22, 0.25, 16.4, 1.62, 2.4],
      ['IHI', null, 'Int. Hotel Investments', 'Konsum', 0.44, 0.00, 0.27, 19.2, 0.38, 0.0],
      ['LOM', null, 'Lombard Bank Malta', 'Finanzen', 0.78, 0.26, 0.12, 8.9, 0.62, 3.2],
      ['MDI', null, 'MIDI plc', 'Immobilien', 0.24, 0.00, 0.051, 14.6, 0.52, 0.0],
      ['BMIT', null, 'BMIT Technologies', 'Technologie', 0.36, 0.28, 0.074, 15.4, 4.60, 6.4],
      ['HLI', null, 'Harvest Technology', 'Technologie', 0.92, 0.00, 0.021, 11.8, 1.48, 4.3],
      ['PG', null, 'PG plc', 'Konsum', 1.92, 0.31, 0.21, 14.8, 3.10, 3.8],
      ['MLT', null, 'Malita Investments', 'Immobilien', 0.49, 0.20, 0.073, 12.2, 0.58, 5.6],
      ['VBL', null, 'VBL plc', 'Immobilien', 0.21, 0.00, 0.052, 16.8, 0.66, 1.8]
    ])
  },
  {
    code: 'SK', flag: '🇸🇰', nameDE: 'Slowakei', nameEN: 'Slovakia',
    exchange: 'Bratislava Stock Exchange (BSSE)', mic: 'XBRA', city: 'Bratislava',
    indexName: 'SAX 7', yahooIndex: null, indexMode: 'basket',
    indexValue: 333.04, changePct: 4.48, ytdPct: 5.1,
    currency: 'EUR', eurozone: true, region: 'cee', tier: 'small',
    mcapEurBn: 3.2, pe: 10.8, pb: 1.04, divYield: 4.4, hours: '11:00–15:30 CET',
    summaryDE: 'Alle 7 SAX- & BSSE-Kernaktien der Börse Bratislava (Tatra banka, TMR, Gevorkyan, Biotika, VIPO, Allianz SK, Zentiva).',
    summaryEN: 'All 7 SAX & BSSE core equities on the Bratislava Stock Exchange (Tatra banka, TMR, Gevorkyan, Biotika, VIPO, Allianz SK, Zentiva).',
    stocks: expandStocks([
      ['TMR', 'TMR.PR', 'Tatry Mountain Resorts', 'Konsum', 14.15, 6.13, 0.19, 18.4, 1.42, 0.0, 'CZK'],
      ['GVR', 'GEV.PR', 'GEVORKYAN a.s.', 'Industrie', 6.69, 2.83, 0.13, 16.2, 2.15, 1.2, 'CZK'],
      ['TAT', null, 'Tatra banka a.s.', 'Finanzen', 29400.00, 0.34, 2.34, 9.8, 1.18, 8.4],
      ['BSL', null, 'Biotika a.s.', 'Gesundheit', 12.40, 0.00, 0.015, 11.9, 0.64, 2.5],
      ['VIP', null, 'VIPO a.s.', 'Industrie', 68.50, 0.15, 0.007, 12.5, 0.72, 1.8],
      ['SLP', null, 'Allianz Slovenská poisť.', 'Finanzen', 330.00, 0.12, 1.90, 10.4, 1.85, 5.2],
      ['SKF', null, 'Zentiva a.s.', 'Gesundheit', 31.00, 0.00, 0.050, 11.2, 0.96, 3.4]
    ])
  }
];

// Extended EU-27 Mid-Cap & Prime Market Universe (MDAX/SDAX, ATX Prime, SBF 120, AMX, mWIG40, OMX Mid, CEE & Med)
const EXTRA_EU_MIDCAPS = {
  DE: [
    ['LHA', 'LHA.DE', 'Deutsche Lufthansa AG', 'Industrie', 6.85, 0.74, 8.2, 6.2, 0.78, 4.4],
    ['TKA', 'TKA.DE', 'thyssenkrupp AG', 'Industrie', 4.65, 1.12, 2.9, 8.5, 0.26, 3.2],
    ['EVK', 'EVK.DE', 'Evonik Industries AG', 'Rohstoffe', 19.40, 0.42, 9.0, 12.8, 0.94, 6.0],
    ['FPE3', 'FPE3.DE', 'FUCHS SE Vz.', 'Rohstoffe', 43.20, 0.35, 5.8, 18.4, 6.10, 2.6],
    ['LEG', 'LEG.DE', 'LEG Immobilien SE', 'Immobilien', 82.50, 0.61, 6.1, 14.5, 0.92, 3.0],
    ['PUM', 'PUM.DE', 'PUMA SE', 'Konsum', 42.80, -0.45, 6.4, 19.2, 2.45, 1.9],
    ['BOSS', 'BOSS.DE', 'HUGO BOSS AG', 'Konsum', 43.60, 0.58, 3.0, 12.1, 2.20, 3.1],
    ['KGX', 'KGX.DE', 'KION GROUP AG', 'Industrie', 36.40, 0.92, 4.8, 11.4, 0.84, 2.0],
    ['AFX', 'AFX.DE', 'Carl Zeiss Meditec', 'Gesundheit', 58.20, 0.44, 5.2, 24.5, 2.55, 1.8],
    ['NEM', 'NEM.DE', 'Nemetschek SE', 'Technologie', 102.40, 1.18, 11.8, 48.0, 14.20, 0.5],
    ['AIXA', 'AIXA.DE', 'AIXTRON SE', 'Technologie', 15.80, 1.45, 1.8, 14.2, 2.15, 2.5],
    ['NDA', 'NDA.DE', 'Aurubis AG', 'Rohstoffe', 78.60, 0.66, 3.5, 10.8, 0.82, 1.8],
    ['G1A', 'G1A.DE', 'GEA Group AG', 'Industrie', 48.90, 0.52, 8.4, 18.6, 3.25, 2.1],
    ['LXS', 'LXS.DE', 'LANXESS AG', 'Rohstoffe', 26.40, 0.78, 2.3, 15.2, 0.54, 0.4],
    ['FRA', 'FRA.DE', 'Fraport AG', 'Industrie', 58.40, 0.34, 5.4, 11.8, 1.25, 0.0],
    ['HAG', 'HAG.DE', 'HENSOLDT AG', 'Industrie', 42.50, 2.15, 4.9, 26.4, 5.80, 1.0],
    ['R3NK', 'R3NK.DE', 'RENK Group AG', 'Industrie', 26.80, 1.92, 2.7, 22.1, 4.90, 1.1],
    ['KTN', 'KTN.DE', 'Kontron AG', 'Technologie', 19.60, 0.85, 1.2, 13.4, 1.95, 2.6],
    ['BC8', 'BC8.DE', 'Bechtle AG', 'Technologie', 35.40, 0.48, 4.5, 16.8, 2.40, 2.0],
    ['GXI', 'GXI.DE', 'Gerresheimer AG', 'Gesundheit', 76.80, 0.31, 2.6, 17.5, 1.65, 1.6],
    ['KBX', 'KBX.DE', 'Knorr-Bremse AG', 'Industrie', 76.20, 0.55, 12.3, 19.4, 4.10, 2.2],
    ['TLX', 'TLX.DE', 'Talanx AG', 'Finanzen', 84.50, 0.72, 21.8, 11.6, 1.95, 2.8],
    ['8TRA', '8TRA.DE', 'TRATON SE', 'Industrie', 31.40, 0.64, 15.7, 5.6, 0.92, 4.8],
    ['EVD', 'EVD.DE', 'CTS Eventim AG', 'Konsum', 92.60, 0.88, 8.9, 28.4, 9.50, 1.6]
  ],
  AT: [
    ['FLU', 'FLU.VI', 'Flughafen Wien AG', 'Industrie', 52.80, 0.45, 4.4, 19.2, 2.75, 2.5],
    ['POS', 'POS.VI', 'PORR AG', 'Industrie', 18.40, 0.82, 0.72, 7.8, 0.88, 4.1],
    ['PAL', 'PAL.VI', 'PALFINGER AG', 'Industrie', 22.60, 0.54, 0.80, 8.2, 1.08, 4.6],
    ['FACC', 'FACC.VI', 'FACC AG', 'Industrie', 6.85, 0.73, 0.31, 16.4, 0.95, 0.0],
    ['AGR', 'AGR.VI', 'AGRANA Beteiligungs-AG', 'Konsum', 11.90, 0.17, 0.74, 11.4, 0.58, 7.6],
    ['SEM', 'SEM.VI', 'Semperit AG Holding', 'Industrie', 12.40, 0.32, 0.26, 13.8, 0.62, 4.0],
    ['ZAG', 'ZAG.VI', 'Zumtobel Group AG', 'Industrie', 5.45, 0.18, 0.24, 9.6, 0.56, 4.6],
    ['AMAG', 'AMAG.VI', 'AMAG Austria Metall AG', 'Rohstoffe', 25.80, 0.39, 0.91, 14.2, 1.22, 4.7],
    ['FQT', 'FQT.VI', 'Frequentis AG', 'Technologie', 29.40, 0.68, 0.39, 17.5, 2.45, 0.8],
    ['MMK', 'MMK.VI', 'Mayr-Melnhof Karton AG', 'Rohstoffe', 86.20, 0.41, 1.72, 15.8, 0.91, 1.8]
  ],
  FR: [
    ['AF', 'AF.PA', 'Air France-KLM SA', 'Industrie', 8.90, 0.68, 2.3, 4.8, 1.85, 0.0],
    ['ALO', 'ALO.PA', 'Alstom SA', 'Industrie', 21.40, 1.05, 9.8, 16.2, 1.04, 0.0],
    ['AMUN', 'AMUN.PA', 'Amundi SA', 'Finanzen', 66.80, 0.42, 13.6, 10.4, 1.18, 6.1],
    ['GTT', 'GTT.PA', 'Gaztransport & Technigaz', 'Energie', 138.40, 0.84, 5.1, 16.5, 11.40, 5.4],
    ['SPIE', 'SPIE.PA', 'SPIE SA', 'Industrie', 34.60, 0.52, 5.8, 14.8, 2.95, 2.6],
    ['NEX', 'NEX.PA', 'Nexans SA', 'Industrie', 114.20, 1.15, 5.0, 15.2, 2.65, 2.0],
    ['SOP', 'SOP.PA', 'Sopra Steria Group', 'Technologie', 194.50, 0.48, 4.0, 12.6, 1.95, 2.4],
    ['FDJ', 'FDJ.PA', 'FDJ United', 'Konsum', 37.80, 0.26, 7.0, 16.4, 5.90, 4.7],
    ['RXL', 'RXL.PA', 'Rexel SA', 'Industrie', 25.40, 0.51, 7.6, 10.2, 1.42, 4.7],
    ['ELIS', 'ELIS.PA', 'Elis SA', 'Industrie', 20.80, 0.34, 4.9, 12.1, 1.38, 2.1],
    ['BIM', 'BIM.PA', 'bioMérieux SA', 'Gesundheit', 106.50, 0.46, 12.6, 26.8, 3.15, 0.8],
    ['IPN', 'IPN.PA', 'Ipsen SA', 'Gesundheit', 112.80, 0.38, 9.4, 13.5, 2.40, 1.1]
  ],
  NL: [
    ['AALB', 'AALB.AS', 'Aalberts N.V.', 'Industrie', 36.20, 0.55, 4.0, 12.4, 1.52, 3.1],
    ['ARCAD', 'ARCAD.AS', 'Arcadis N.V.', 'Industrie', 58.60, 0.62, 5.3, 18.8, 3.90, 1.5],
    ['SBMO', 'SBMO.AS', 'SBM Offshore N.V.', 'Energie', 17.80, 0.79, 3.2, 8.9, 0.92, 4.5],
    ['BFIT', 'BFIT.AS', 'Basic-Fit N.V.', 'Konsum', 22.40, 0.91, 1.5, 24.0, 3.80, 0.0],
    ['FLOW', 'FLOW.AS', 'Flow Traders Ltd.', 'Finanzen', 21.80, 0.64, 0.95, 11.2, 1.48, 3.8],
    ['TWEKA', 'TWEKA.AS', 'TKH Group N.V.', 'Technologie', 37.40, 0.43, 1.5, 12.6, 1.85, 4.0],
    ['VPK', 'VPK.AS', 'Koninklijke Vopak N.V.', 'Energie', 42.60, 0.38, 5.2, 12.1, 1.62, 3.5],
    ['LIGHT', 'LIGHT.AS', 'Signify N.V.', 'Industrie', 22.80, 0.29, 2.9, 9.4, 1.02, 6.8]
  ],
  IT: [
    ['DLG', 'DLG.MI', "De'Longhi S.p.A.", 'Konsum', 31.40, 0.64, 4.7, 15.8, 2.45, 2.2],
    ['TGYM', 'TGYM.MI', 'Technogym S.p.A.', 'Konsum', 10.60, 0.52, 2.1, 21.4, 5.60, 2.5],
    ['REY', 'REY.MI', 'Reply S.p.A.', 'Technologie', 152.80, 0.88, 5.7, 25.4, 4.85, 0.7],
    ['DAN', 'DAN.MI', 'Danieli & C. S.p.A.', 'Industrie', 28.40, 0.42, 2.2, 9.6, 0.85, 1.1],
    ['BGN', 'BGN.MI', 'Banca Generali S.p.A.', 'Finanzen', 44.80, 0.56, 5.2, 12.8, 4.10, 5.2],
    ['LTMC', 'LTMC.MI', 'Lottomatica Group S.p.A.', 'Konsum', 13.80, 0.74, 3.5, 13.4, 6.20, 2.2],
    ['CRL', 'CRL.MI', 'Carel Industries S.p.A.', 'Industrie', 19.20, 0.35, 2.2, 26.2, 5.90, 1.0],
    ['SOL', 'SOL.MI', 'SOL S.p.A.', 'Rohstoffe', 37.60, 0.28, 3.4, 21.8, 3.40, 1.0]
  ],
  ES: [
    ['VID', 'VID.MC', 'Vidrala S.A.', 'Rohstoffe', 98.40, 0.42, 3.3, 12.6, 2.45, 1.5],
    ['CIE', 'CIE.MC', 'CIE Automotive S.A.', 'Industrie', 25.60, 0.38, 3.1, 9.2, 2.15, 3.6],
    ['CAF', 'CAF.MC', 'Construcciones y Auxiliar', 'Industrie', 36.20, 0.65, 1.2, 11.4, 1.48, 3.1],
    ['VIS', 'VIS.MC', 'Viscofan S.A.', 'Konsum', 61.80, 0.24, 2.9, 18.2, 2.95, 4.8],
    ['EBRO', 'EBRO.MC', 'Ebro Foods S.A.', 'Konsum', 16.40, 0.18, 2.5, 12.4, 1.12, 4.0],
    ['MEL', 'MEL.MC', 'Meliá Hotels International', 'Konsum', 7.25, 0.56, 1.6, 12.1, 2.60, 1.3],
    ['ALM', 'ALM.MC', 'Almirall S.A.', 'Gesundheit', 9.15, 0.34, 1.9, 28.4, 1.32, 2.1],
    ['FAE', 'FAE.MC', 'Faes Farma S.A.', 'Gesundheit', 3.62, 0.28, 1.1, 11.6, 1.65, 4.3]
  ],
  SE: [
    ['LUND-B', 'LUND-B.ST', 'L E Lundbergföretagen', 'Finanzen', 518.00, 0.38, 11.4, 14.2, 1.12, 0.9],
    ['HOLM-B', 'HOLM-B.ST', 'Holmen AB', 'Rohstoffe', 416.00, 0.42, 5.9, 17.8, 1.18, 2.1],
    ['CAST', 'CAST.ST', 'Castellum AB', 'Immobilien', 124.50, 0.64, 5.4, 15.2, 0.78, 2.0],
    ['AAK', 'AAK.ST', 'AAK AB', 'Konsum', 312.00, 0.48, 7.2, 22.4, 4.25, 1.2],
    ['TREL-B', 'TREL-B.ST', 'Trelleborg AB', 'Industrie', 388.00, 0.56, 8.2, 19.6, 2.35, 1.8],
    ['SWEC-B', 'SWEC-B.ST', 'Sweco AB', 'Industrie', 168.00, 0.62, 5.4, 26.8, 5.10, 1.9],
    ['SSAB-B', 'SSAB-B.ST', 'SSAB AB', 'Rohstoffe', 52.40, 0.84, 4.7, 7.8, 0.72, 6.2],
    ['SECT-B', 'SECT-B.ST', 'Sectra AB', 'Gesundheit', 278.00, 0.95, 4.8, 68.0, 24.50, 0.4]
  ],
  DK: [
    ['ALK-B', 'ALK-B.CO', 'ALK-Abelló A/S', 'Gesundheit', 164.00, 0.72, 4.9, 36.2, 7.40, 0.0],
    ['CHEMM', 'CHEMM.CO', 'ChemoMetec A/S', 'Gesundheit', 442.00, 0.85, 1.0, 42.5, 15.20, 1.6],
    ['NETC', 'NETC.CO', 'Netcompany Group A/S', 'Technologie', 328.00, 0.64, 2.2, 24.8, 4.10, 0.0],
    ['DFDS', 'DFDS.CO', 'DFDS A/S', 'Industrie', 142.00, 0.42, 1.1, 8.4, 0.62, 2.1],
    ['SCHO', 'SCHO.CO', 'Schouw & Co. A/S', 'Industrie', 562.00, 0.36, 1.9, 13.8, 1.18, 2.8],
    ['SYDB', 'SYDB.CO', 'Sydbank A/S', 'Finanzen', 376.00, 0.54, 2.7, 7.6, 1.32, 6.4]
  ],
  PL: [
    ['XTB', 'XTB.WA', 'XTB S.A.', 'Finanzen', 72.40, 1.35, 1.9, 8.8, 4.40, 7.1],
    ['ING', 'ING.WA', 'ING Bank Śląski S.A.', 'Finanzen', 284.00, 0.62, 8.3, 8.6, 2.10, 8.2],
    ['MIL', 'MIL.WA', 'Bank Millennium S.A.', 'Finanzen', 9.45, 0.85, 2.6, 11.4, 1.48, 0.0],
    ['ENA', 'ENA.WA', 'ENEA S.A.', 'Versorger', 12.80, 0.78, 1.5, 5.2, 0.44, 0.0],
    ['TPE', 'TPE.WA', 'TAURON Polska Energia', 'Versorger', 4.12, 0.96, 1.6, 4.9, 0.41, 0.0],
    ['ASB', 'ASB.WA', 'ASBISc Enterprises Plc', 'Technologie', 21.80, 0.54, 0.27, 5.8, 1.15, 8.8],
    ['GPW', 'GPW.WA', 'Warsaw Stock Exchange', 'Finanzen', 44.60, 0.34, 0.42, 11.8, 1.75, 6.7],
    ['DOM', 'DOM.WA', 'Dom Development S.A.', 'Immobilien', 198.00, 0.68, 1.1, 9.4, 3.25, 6.3]
  ],
  BE: [
    ['BEKB', 'BEKB.BR', 'NV Bekaert SA', 'Rohstoffe', 36.80, 0.48, 2.0, 8.4, 0.88, 4.9],
    ['BAR', 'BAR.BR', 'Barco NV', 'Technologie', 11.40, 0.62, 1.0, 14.8, 1.32, 4.2],
    ['COLR', 'COLR.BR', 'Colruyt Group NV', 'Konsum', 40.60, 0.24, 5.2, 12.2, 1.68, 3.4],
    ['FAGR', 'FAGR.BR', 'Fagron NV', 'Gesundheit', 18.90, 0.53, 1.4, 16.5, 2.95, 1.6]
  ],
  FI: [
    ['FSKRS', 'FSKRS.HE', 'Fiskars Oyj Abp', 'Konsum', 15.20, 0.32, 1.2, 18.4, 1.52, 5.4],
    ['HARVIA', 'HARVIA.HE', 'Harvia Oyj', 'Konsum', 42.60, 0.78, 0.80, 26.4, 6.80, 1.6],
    ['KOJAMO', 'KOJAMO.HE', 'Kojamo Oyj', 'Immobilien', 9.65, 0.45, 2.4, 16.2, 0.64, 0.0],
    ['PIHLIS', 'PIHLIS.HE', 'Pihlajalinna Oyj', 'Gesundheit', 10.40, 0.38, 0.24, 14.6, 1.72, 2.8]
  ],
  IE: [
    ['UNVR', 'UPR.IR', 'Uniphar plc', 'Gesundheit', 2.45, 0.41, 0.67, 13.8, 1.85, 0.8],
    ['CAKE', 'YZA.IR', 'Cairn Homes plc', 'Immobilien', 2.08, 0.58, 1.3, 11.4, 1.62, 3.8],
    ['GW3', 'GVR.IR', 'Glenveagh Properties', 'Immobilien', 1.64, 0.49, 0.94, 10.8, 1.28, 0.0]
  ],
  GR: [
    ['KRI', 'KRI.AT', 'Kri-Kri Milk Industry', 'Konsum', 14.80, 0.68, 0.49, 13.6, 4.10, 2.4],
    ['EXAE', 'EXAE.AT', 'Hellenic Exchanges', 'Finanzen', 4.82, 0.42, 0.29, 14.8, 2.35, 5.0],
    ['QUEST', 'QUEST.AT', 'Quest Holdings S.A.', 'Technologie', 5.95, 0.51, 0.64, 13.2, 2.20, 3.7]
  ],
  PT: [
    ['SNC', 'SNC.LS', 'Sonaecom SGPS S.A.', 'Telekom', 2.38, 0.25, 0.74, 11.2, 0.62, 2.4],
    ['IBS2', 'IBS.LS', 'Ibersol SGPS S.A.', 'Konsum', 7.45, 0.34, 0.32, 12.8, 0.88, 6.7]
  ],
  HU: [
    ['AKKO', 'AKKO.BD', 'AKKO Invest Nyrt.', 'Immobilien', 248.00, 0.41, 0.022, 10.4, 0.92, 0.0],
    ['CIGP', 'CIGPANNONIA.BD', 'CIG Pannónia Biztosító', 'Finanzen', 376.00, 0.53, 0.096, 11.2, 1.65, 8.8]
  ],
  RO: [
    ['BNET', 'BNET.RO', 'Bittnet Systems S.A.', 'Technologie', 0.245, 0.82, 0.031, 14.8, 1.35, 0.0],
    ['AROBS', 'AROBS.RO', 'AROBS Transilvania Soft.', 'Technologie', 0.82, 0.61, 0.16, 18.4, 2.65, 0.0]
  ]
};

for (const m of RAW_MARKETS) {
  const extras = EXTRA_EU_MIDCAPS[m.code];
  if (!extras || !extras.length) continue;
  const existingTickers = new Set(m.stocks.map(s => s.t.toUpperCase()));
  const existingY = new Set(m.stocks.map(s => (s.y || '').toUpperCase()).filter(Boolean));
  const fresh = expandStocks(extras).filter(st => {
    const tKey = st.t.toUpperCase();
    const yKey = (st.y || '').toUpperCase();
    if (existingTickers.has(tKey) || (yKey && existingY.has(yKey))) return false;
    existingTickers.add(tKey);
    if (yKey) existingY.add(yKey);
    return true;
  });
  m.stocks.push(...fresh);
}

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
    m.liveStatus = 'reference';
    m.liveUpdatedAt = null;
    // Generate deep 260-day daily baseline so true SMA-180 works immediately even offline
    const fullDaily260 = generateSeries(m.indexValue, m.ytdPct * 1.18 + 2.5, 260, m.seed + 5);
    m.dailyBaseline260 = fullDaily260;
    m.history = {
      '15m': generateSeries(m.indexValue, m.changePct * 0.85, 220, m.seed + 15),
      '1D': generateSeries(m.indexValue, m.changePct, 28, m.seed + 1),
      '1W': generateSeries(m.indexValue, m.changePct * 2.1 + (idx % 3 - 1) * 0.7, 30, m.seed + 2),
      '1M': fullDaily260.slice(-24),
      '3M': fullDaily260.slice(-65),
      'YTD': fullDaily260.slice(-190),
      '1Y': fullDaily260,
      '5Y': generateSeries(m.indexValue, m.ytdPct * 2.4 + 12, 220, m.seed + 50)
    };
    m.candles = {};
    m.stocks = m.stocks.map((st, sIdx) => {
      const sDaily260 = generateSeries(st.p, st.c * 4.2 + ((sIdx % 7) - 3) * 3.1, 260, m.seed + sIdx * 131);
      return {
        ...st,
        id: `${m.code}:${st.t}`,
        marketCode: m.code,
        currency: m.currency,
        liveStatus: 'reference',
        liveUpdatedAt: null,
        basePrice: st.p / (1 + st.c / 100),
        dailyBaseline260: sDaily260,
        history: sDaily260.slice(-24),
        historyByTf: {
          '15m': generateSeries(st.p, st.c * 0.9, 220, m.seed + sIdx * 131 + 15),
          '1D': generateSeries(st.p, st.c, 26, m.seed + sIdx * 131 + 1),
          '1W': generateSeries(st.p, st.c * 1.8, 28, m.seed + sIdx * 131 + 2),
          '1M': sDaily260.slice(-24),
          '3M': sDaily260.slice(-65),
          '1Y': sDaily260
        },
        candles: {}
      };
    });
    return m;
  });

  const allStocks = markets.flatMap(m => m.stocks);
  const marketByCode = Object.fromEntries(markets.map(m => [m.code, m]));
  const stockById = Object.fromEntries(allStocks.map(s => [s.id, s]));
  return { markets, allStocks, marketByCode, stockById };
}
