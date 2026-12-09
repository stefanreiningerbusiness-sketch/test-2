# EuroBörse 27 — Live EU-27 Aktienmärkte

Eine interaktive Börsen-App mit **Live-Marktdaten** für **alle 27 nationalen Aktienmärkte der Europäischen Union** — ausdrücklich inklusive kleinerer und mittel-/osteuropäischer Märkte wie Ungarn (`BÉT / BUX`), Rumänien (`BVB / BET`), Kroatien (`ZSE / CROBEX`), Slowenien (`LJSE / SBITOP`), Bulgarien (`BSE / SOFIX`), Slowakei (`BSSE / SAX`), Zypern (`CSE`), Malta (`MSE`) sowie Estland, Litauen und Lettland (`Nasdaq Baltic`).

## Live-Datenquellen (ohne API-Key direkt startbar)

- **Börsenkurse, OHLC-Kerzen & SMA-180:** Live-Abruf über `server.js` (und auf Android nativ über `LiveMarketApi.kt`) via **Yahoo Finance API** (`/api/live`, `/api/market-live` & `/api/chart`):
  - **Alle 554 Leitindex-Aktien der 27 EU-Börsen** (DAX 40, CAC 40, AEX 25, FTSE MIB 40, IBEX 35, OMXS30, OMXC25, BEL 20, OMXH25, ISEQ 20, WIG20, ATX 20, PSI 16, ATHEX 25, PX 11, BUX 16, BET 20, LuxX 9, CROBEX 20, SBITOP 9, SOFIX 15, OMX Tallinn 15, OMX Vilnius 15, OMX Riga 9, CSE 12, MSE 15, SAX 7)
  - **Kurs-Buchwert-Verhältnis (KBV / P/B)** für alle 27 Indizes & 554 Aktien (inkl. `Under Book < 1,2`-Filter im Screener & `KBV`-Ansicht in der Heatmap)
  - **Echter SMA-180** (180-Perioden-Durchschnitt + %-Abstand) sowie **15m Candlestick-Charts** & 8 Zeiträume (`15m`, `1T`, `1W`, `1M`, `3M`, `YTD`, `1J`, `5J`) + horizontale Wisch-Navigation
- **Live-Wechselkurse (FX):** Offizielle EZB-Referenzkurse über die kostenlose **Frankfurter API** (`api.frankfurter.dev`) für `HUF`, `RON`, `PLN`, `CZK`, `SEK`, `DKK` gegen `EUR`.

## Starten

Voraussetzung: **Node.js 20+** (keine `npm install`-Abhängigkeiten erforderlich!).

```bash
npm start
```

Die App läuft anschließend auf `http://localhost:8080`.

## API-Endpunkte

- `GET /api/live` (`?refresh=1` für sofortigen Neuabruf) – Schneller Live-Snapshot aller 27 EU-Märkte, Leitwerte & EZB-FX-Kurse
- `GET /api/market-live?code=HU` – On-Demand Live-Kurse für alle Index-Aktien eines EU-Landes (z. B. alle 40 DAX-, 16 BUX- oder 20 BET-Titel)
- `GET /api/chart?symbol=^GDAXI&tf=1M` – Echte historische OHLC-Kerzen & **SMA-180** (`15m`, `1D`, `1W`, `1M`, `3M`, `YTD`, `1Y`, `5Y`)

## Android APK (direkt über GitHub)

Die App enthält ein vollständiges natives Android-Projekt (`android/`) mit eingebautem Kotlin-Live-Daten-Bridge (`LiveMarketApi.kt` + `WebViewAssetLoader`), sodass alle 27 EU-Märkte inkl. Live-Kurse direkt auf dem Smartphone ohne eigenen Server funktionieren.

- **Fertige APK herunterladen:** Unter **Releases** auf GitHub (`EuroBoerse27-android.apk`).
- **Selbst bauen (Android SDK + Gradle):**
  ```bash
  npm run android:sync
  gradle -p android assembleRelease
  ```
- **Automatischer Build:** `.github/workflows/build-apk.yml` baut bei jedem Push auf `main` eine neue APK und veröffentlicht sie als Release & Workflow-Artifact.
