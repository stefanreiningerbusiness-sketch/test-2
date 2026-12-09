# EuroBörse 27 — Live EU-27 Aktienmärkte

Eine interaktive Börsen-App mit **Live-Marktdaten** für **alle 27 nationalen Aktienmärkte der Europäischen Union** — ausdrücklich inklusive kleinerer und mittel-/osteuropäischer Märkte wie Ungarn (`BÉT / BUX`), Rumänien (`BVB / BET`), Kroatien (`ZSE / CROBEX`), Slowenien (`LJSE / SBITOP`), Bulgarien (`BSE / SOFIX`), Slowakei (`BSSE / SAX`), Zypern (`CSE`), Malta (`MSE`) sowie Estland, Litauen und Lettland (`Nasdaq Baltic`).

## Live-Datenquellen (ohne API-Key direkt startbar)

- **Börsenkurse & historische Charts:** Live-Abruf über `server.js` via **Yahoo Finance Chart API** (`/api/live` & `/api/chart` mit 60s/120s Server-Cache):
  - **Direkte Live-Indizes (18):** DAX 40, CAC 40, AEX, FTSE MIB, IBEX 35, OMXS30, OMXC25, BEL 20, OMXH25, ISEQ 20, WIG20, ATX, PSI, ATG, BUX (Ungarn), OMX Tallinn, OMX Vilnius, OMX Riga
  - **Live Index-ETF-Tracker (4):** Rumänien BET (`TVBETETF.RO`), Kroatien CROBEX (`ECDC.DE`), Slowenien SBITOP (`ICSLOETF.RO`), Bulgarien SOFIX (`BGX.DE`)
  - **Live-Aktienkorb-Indizes (4):** Tschechien PX, Luxemburg LuxX, Zypern CSE, Slowakei SAX (berechnet aus echten Live-Aktien)
  - **100+ Live-Einzelaktien** quer durch die EU (inkl. `OTP.BD`, `MOL.BD`, `H2O.RO`, `TLV.RO`, `SNP.RO`, `CEZ.PR`, `COLT.PR`, `KRK.WA`, `NLB.L`, `SLYG.DE`, `3HT.F`, `BOCHGR.AT`, `TMR.PR`, `GEV.PR` u. v. m.)
- **Live-Wechselkurse (FX):** Offizielle EZB-Referenzkurse über die kostenlose **Frankfurter API** (`api.frankfurter.dev`) für `HUF`, `RON`, `PLN`, `CZK`, `SEK`, `DKK` gegen `EUR`.
- **Optional (100% Lokalabdeckung inkl. Malta & kleiner lokaler Titel):** Setze `EODHD_API_KEY` als Umgebungsvariable, um zusätzlich lokale Einzeltitel aus Malta (`*.MT`), Kroatien (`*.ZSE`), Slowenien (`*.LJSE`), Bulgarien (`*.SOF`) und Zypern (`*.CY`) live über EODHD zu laden.

## Starten

Voraussetzung: **Node.js 20+** (keine `npm install`-Abhängigkeiten erforderlich!).

```bash
npm start
# oder mit optionalem EODHD-Key für zusätzliche kleine Lokalmärkte:
EODHD_API_KEY=dein_key npm start
```

Die App läuft anschließend auf `http://localhost:8080`.

## API-Endpunkte

- `GET /api/live` (`?refresh=1` für sofortigen Neuabruf) – Live-Snapshot aller 27 EU-Märkte, 135 Aktien & EZB-FX-Kurse
- `GET /api/chart?symbol=^BUX.BD&tf=1M` – Echte historische Chartdaten (`1D`, `1W`, `1M`, `YTD`, `1Y`)

## Android APK (direkt über GitHub)

Die App enthält ein vollständiges natives Android-Projekt (`android/`) mit eingebautem Kotlin-Live-Daten-Bridge (`LiveMarketApi.kt` + `WebViewAssetLoader`), sodass alle 27 EU-Märkte inkl. Live-Kurse direkt auf dem Smartphone ohne eigenen Server funktionieren.

- **Fertige APK herunterladen:** Unter **Releases** auf GitHub (`EuroBoerse27-android.apk`).
- **Selbst bauen (Android SDK + Gradle):**
  ```bash
  npm run android:sync
  gradle -p android assembleRelease
  ```
- **Automatischer Build:** `.github/workflows/build-apk.yml` baut bei jedem Push auf `main` eine neue APK und veröffentlicht sie als Release & Workflow-Artifact.
