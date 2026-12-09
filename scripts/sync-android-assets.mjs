import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAW_MARKETS, FX_PER_EUR } from '../data/eu-markets.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const targetWww = path.join(rootDir, 'android', 'app', 'src', 'main', 'assets', 'www');

await fs.mkdir(path.join(targetWww, 'data'), { recursive: true });

for (const rel of ['index.html', 'styles.css', 'app.js', 'data/eu-markets.js']) {
  await fs.copyFile(path.join(rootDir, rel), path.join(targetWww, rel));
}

// Generate compact JSON metadata for the native Android Kotlin LiveMarketApi
const nativeConfig = {
  fxFallback: FX_PER_EUR,
  markets: RAW_MARKETS.map(m => ({
    code: m.code,
    currency: m.currency,
    indexValue: m.indexValue,
    yahooIndex: m.yahooIndex || null,
    indexMode: m.indexMode || 'direct',
    stocks: m.stocks.map(s => ({
      id: `${m.code}:${s.t}`,
      y: s.y || null,
      yCurr: s.yCurr || null
    }))
  }))
};

await fs.writeFile(
  path.join(targetWww, 'data', 'native-symbols.json'),
  JSON.stringify(nativeConfig),
  'utf8'
);

console.log(`Synced web assets + native-symbols.json (${nativeConfig.markets.length} EU markets) -> ${targetWww}`);
