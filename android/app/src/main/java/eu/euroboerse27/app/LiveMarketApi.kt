package eu.euroboerse27.app

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.time.Instant
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors

class LiveMarketApi(context: Context) {

    private val configJson: JSONObject
    private val cacheTtlMs = 60_000L
    private val chartTtlMs = 120_000L

    @Volatile
    private var snapshotTs = 0L
    @Volatile
    private var snapshotJson: String? = null
    private val snapshotLock = Any()

    @Volatile
    private var latestFxRates: Map<String, Double> = mapOf("EUR" to 1.0)

    private val marketLiveCache = ConcurrentHashMap<String, Pair<Long, String>>()
    private val chartCache = ConcurrentHashMap<String, Pair<Long, String>>()

    init {
        val raw = context.assets.open("www/data/native-symbols.json")
            .bufferedReader(Charsets.UTF_8).use { it.readText() }
        configJson = JSONObject(raw)
        val ratesMap = mutableMapOf("EUR" to 1.0)
        val fb = configJson.optJSONObject("fxFallback")
        if (fb != null) {
            val keys = fb.keys()
            while (keys.hasNext()) {
                val k = keys.next()
                ratesMap[k] = fb.optDouble(k, 1.0)
            }
        }
        latestFxRates = ratesMap
    }

    private fun httpGet(urlStr: String, timeoutMs: Int = 8000): String {
        val conn = (URL(urlStr).openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = timeoutMs
            readTimeout = timeoutMs
            setRequestProperty("User-Agent", "Mozilla/5.0")
            setRequestProperty("Accept", "application/json")
        }
        try {
            val code = conn.responseCode
            if (code !in 200..299) {
                throw IllegalStateException("HTTP $code")
            }
            BufferedReader(InputStreamReader(conn.inputStream, Charsets.UTF_8)).use { reader ->
                return reader.readText()
            }
        } finally {
            conn.disconnect()
        }
    }

    private fun fetchLiveFx(): Pair<JSONObject, Map<String, Double>> {
        val ratesMap = latestFxRates.toMutableMap()
        try {
            val body = httpGet("https://api.frankfurter.dev/v1/latest?base=EUR&symbols=HUF,RON,PLN,CZK,SEK,DKK", 5000)
            val data = JSONObject(body)
            val rates = data.optJSONObject("rates")
            if (rates != null) {
                val keys = rates.keys()
                while (keys.hasNext()) {
                    val k = keys.next()
                    ratesMap[k] = rates.optDouble(k, ratesMap[k] ?: 1.0)
                }
                latestFxRates = ratesMap.toMap()
                val fxObj = JSONObject().apply {
                    put("source", "ECB / Frankfurter (Live)")
                    put("date", data.optString("date", ""))
                    val rJson = JSONObject()
                    for ((k, v) in ratesMap) rJson.put(k, v)
                    put("rates", rJson)
                }
                return Pair(fxObj, ratesMap)
            }
        } catch (_: Exception) {
        }

        val fxFallback = JSONObject().apply {
            put("source", "Referenz-FX")
            put("date", JSONObject.NULL)
            val rJson = JSONObject()
            for ((k, v) in ratesMap) rJson.put(k, v)
            put("rates", rJson)
        }
        return Pair(fxFallback, ratesMap)
    }

    private data class QuoteData(
        val symbol: String,
        val price: Double,
        val changePct: Double,
        val marketTime: String,
        val series1M: List<Double>?
    )

    private fun fetchYahooSparkBatch(symbols: List<String>): Map<String, QuoteData> {
        if (symbols.isEmpty()) return emptyMap()
        val joined = symbols.joinToString(",") { URLEncoder.encode(it, "UTF-8") }
        val hosts = listOf("query2.finance.yahoo.com", "query1.finance.yahoo.com")

        for (host in hosts) {
            try {
                val url = "https://$host/v8/finance/spark?symbols=$joined&range=1mo&interval=1d"
                val data = JSONObject(httpGet(url, 8000))
                val out = mutableMapOf<String, QuoteData>()
                for (sym in symbols) {
                    val item = data.optJSONObject(sym) ?: continue
                    val closeArr = item.optJSONArray("close")
                    val closes = mutableListOf<Double>()
                    if (closeArr != null) {
                        for (i in 0 until closeArr.length()) {
                            val v = closeArr.optDouble(i, Double.NaN)
                            if (!v.isNaN() && v.isFinite() && v > 0.0) closes.add(v)
                        }
                    }
                    val fulldayPrice = item.optDouble("fulldayPrice", Double.NaN)
                    val price = when {
                        !fulldayPrice.isNaN() && fulldayPrice > 0.0 -> fulldayPrice
                        closes.isNotEmpty() -> closes.last()
                        else -> Double.NaN
                    }
                    if (price.isNaN() || !price.isFinite()) continue

                    val prevClose = if (closes.size >= 2) {
                        closes[closes.size - 2]
                    } else {
                        val cp = item.optDouble("chartPreviousClose", price)
                        if (cp.isNaN() || cp <= 0.0) price else cp
                    }
                    val fdPct = item.optDouble("fulldayChangePercent", Double.NaN)
                    val changePct = if (!fdPct.isNaN() && fdPct.isFinite()) {
                        fdPct
                    } else if (prevClose > 0.0) {
                        ((price - prevClose) / prevClose) * 100.0
                    } else {
                        0.0
                    }

                    val tsArr = item.optJSONArray("timestamp")
                    val lastTs = if (tsArr != null && tsArr.length() > 0) tsArr.optLong(tsArr.length() - 1, 0L) else 0L
                    val marketTime = if (lastTs > 0L) Instant.ofEpochSecond(lastTs).toString() else Instant.now().toString()

                    out[sym] = QuoteData(
                        symbol = sym,
                        price = price,
                        changePct = changePct,
                        marketTime = marketTime,
                        series1M = if (closes.size >= 4) closes else null
                    )
                }
                if (out.isNotEmpty()) return out
            } catch (_: Exception) {
            }
        }
        return emptyMap()
    }

    private fun convertCurrency(amount: Double, fromCurr: String?, toCurr: String, fxRates: Map<String, Double>): Double {
        if (fromCurr.isNullOrEmpty() || fromCurr == toCurr) return amount
        val fromRate = fxRates[fromCurr] ?: 1.0
        val toRate = fxRates[toCurr] ?: 1.0
        return (amount / fromRate) * toRate
    }

    private fun fetchBatchMap(uniqueSymbols: Collection<String>): Map<String, QuoteData> {
        val chunks = uniqueSymbols.toList().chunked(10)
        val yahooBySym = ConcurrentHashMap<String, QuoteData>()
        val pool = Executors.newFixedThreadPool(2)
        try {
            val futures = chunks.map { chunk ->
                pool.submit {
                    val res = fetchYahooSparkBatch(chunk)
                    yahooBySym.putAll(res)
                    try { Thread.sleep(100) } catch (_: InterruptedException) {}
                }
            }
            futures.forEach { it.get() }
        } finally {
            pool.shutdown()
        }
        return yahooBySym
    }

    fun getLiveSnapshot(forceRefresh: Boolean): String {
        val now = System.currentTimeMillis()
        val cached = snapshotJson
        if (!forceRefresh && cached != null && now - snapshotTs < cacheTtlMs) {
            return cached
        }

        synchronized(snapshotLock) {
            val recheck = snapshotJson
            if (!forceRefresh && recheck != null && System.currentTimeMillis() - snapshotTs < cacheTtlMs) {
                return recheck
            }

            val (fxObj, fxRates) = fetchLiveFx()
            val marketsArr = configJson.getJSONArray("markets")
            val uniqueSymbols = LinkedHashSet<String>()
            for (i in 0 until marketsArr.length()) {
                val m = marketsArr.getJSONObject(i)
                val yi = m.optString("yahooIndex", "")
                if (yi.isNotEmpty() && yi != "null") uniqueSymbols.add(yi)
                val stocks = m.getJSONArray("stocks")
                val limit = minOf(5, stocks.length())
                for (j in 0 until limit) {
                    val y = stocks.getJSONObject(j).optString("y", "")
                    if (y.isNotEmpty() && y != "null") uniqueSymbols.add(y)
                }
            }

            val yahooBySym = fetchBatchMap(uniqueSymbols)

            val marketsOut = JSONObject()
            val stocksOut = JSONObject()
            var liveMarketsCount = 0
            var liveStocksCount = 0
            var totalStocks = 0

            for (i in 0 until marketsArr.length()) {
                val m = marketsArr.getJSONObject(i)
                val code = m.getString("code")
                val currency = m.getString("currency")
                val baseIdxVal = m.getDouble("indexValue")
                val yahooIndex = m.optString("yahooIndex", "")
                val indexMode = m.optString("indexMode", "direct")
                val stocks = m.getJSONArray("stocks")
                totalStocks += stocks.length()
                val liveStockChanges = mutableListOf<Double>()

                val limit = minOf(5, stocks.length())
                for (j in 0 until limit) {
                    val st = stocks.getJSONObject(j)
                    val stockId = st.getString("id")
                    val ySym = st.optString("y", "")
                    val yCurr = st.optString("yCurr", "").ifEmpty { currency }
                    val yq = if (ySym.isNotEmpty() && ySym != "null") yahooBySym[ySym] else null

                    if (yq != null) {
                        val priceInCurr = convertCurrency(yq.price, yCurr, currency, fxRates)
                        val sObj = JSONObject().apply {
                            put("p", priceInCurr)
                            put("c", yq.changePct)
                            put("liveStatus", "live")
                            put("sourceSymbol", yq.symbol)
                            put("updatedAt", yq.marketTime)
                            if (yq.series1M != null) {
                                val arr = JSONArray()
                                yq.series1M.forEach { v -> arr.put(convertCurrency(v, yCurr, currency, fxRates)) }
                                put("series1M", arr)
                            }
                        }
                        stocksOut.put(stockId, sObj)
                        liveStocksCount++
                        liveStockChanges.add(yq.changePct)
                    }
                }

                val idxQuote = if (yahooIndex.isNotEmpty() && yahooIndex != "null") yahooBySym[yahooIndex] else null
                if (idxQuote != null) {
                    liveMarketsCount++
                    val mObj = JSONObject()
                    if (indexMode == "etf_proxy") {
                        val pct = idxQuote.changePct
                        val seriesScale = if (code == "RO") 1.0 else (baseIdxVal / idxQuote.price)
                        mObj.put("indexValue", if (code == "RO") idxQuote.price else baseIdxVal * (1.0 + pct / 100.0))
                        mObj.put("changePct", pct)
                        mObj.put("liveStatus", "live_etf")
                        mObj.put("sourceSymbol", idxQuote.symbol)
                        mObj.put("updatedAt", idxQuote.marketTime)
                        if (idxQuote.series1M != null) {
                            val arr = JSONArray()
                            idxQuote.series1M.forEach { v -> arr.put(v * seriesScale) }
                            mObj.put("series1M", arr)
                        }
                    } else {
                        mObj.put("indexValue", idxQuote.price)
                        mObj.put("changePct", idxQuote.changePct)
                        mObj.put("liveStatus", "live")
                        mObj.put("sourceSymbol", idxQuote.symbol)
                        mObj.put("updatedAt", idxQuote.marketTime)
                        if (idxQuote.series1M != null) {
                            val arr = JSONArray()
                            idxQuote.series1M.forEach { v -> arr.put(v) }
                            mObj.put("series1M", arr)
                        }
                    }
                    marketsOut.put(code, mObj)
                } else if (liveStockChanges.isNotEmpty()) {
                    liveMarketsCount++
                    val avgChg = liveStockChanges.average()
                    val mObj = JSONObject().apply {
                        put("indexValue", baseIdxVal * (1.0 + avgChg / 100.0))
                        put("changePct", avgChg)
                        put("liveStatus", "live_basket")
                        put("sourceSymbol", "${liveStockChanges.size} Live-Werte")
                        put("updatedAt", Instant.now().toString())
                    }
                    marketsOut.put(code, mObj)
                }
            }

            val payload = JSONObject().apply {
                put("fetchedAt", Instant.now().toString())
                put("fx", fxObj)
                put("stats", JSONObject().apply {
                    put("totalMarkets", marketsArr.length())
                    put("liveMarkets", liveMarketsCount)
                    put("totalStocks", totalStocks)
                    put("liveStocks", liveStocksCount)
                    put("eodhdEnabled", false)
                })
                put("markets", marketsOut)
                put("stocks", stocksOut)
            }.toString()

            snapshotJson = payload
            snapshotTs = System.currentTimeMillis()
            return payload
        }
    }

    fun getMarketConstituentsLive(code: String): String {
        val now = System.currentTimeMillis()
        marketLiveCache[code]?.let { (ts, cached) ->
            if (now - ts < cacheTtlMs) return cached
        }

        val marketsArr = configJson.getJSONArray("markets")
        var target: JSONObject? = null
        for (i in 0 until marketsArr.length()) {
            val m = marketsArr.getJSONObject(i)
            if (m.getString("code") == code) {
                target = m
                break
            }
        }
        val m = target ?: return JSONObject().put("error", "Unknown market").toString()
        val currency = m.getString("currency")
        val stocks = m.getJSONArray("stocks")
        val syms = LinkedHashSet<String>()
        for (j in 0 until stocks.length()) {
            val y = stocks.getJSONObject(j).optString("y", "")
            if (y.isNotEmpty() && y != "null") syms.add(y)
        }

        val yahooBySym = fetchBatchMap(syms)
        val fxRates = latestFxRates
        val stocksOut = JSONObject()
        var liveCount = 0
        for (j in 0 until stocks.length()) {
            val st = stocks.getJSONObject(j)
            val stockId = st.getString("id")
            val ySym = st.optString("y", "")
            val yCurr = st.optString("yCurr", "").ifEmpty { currency }
            val yq = if (ySym.isNotEmpty() && ySym != "null") yahooBySym[ySym] else null
            if (yq != null) {
                val priceInCurr = convertCurrency(yq.price, yCurr, currency, fxRates)
                stocksOut.put(stockId, JSONObject().apply {
                    put("p", priceInCurr)
                    put("c", yq.changePct)
                    put("liveStatus", "live")
                    put("sourceSymbol", yq.symbol)
                    put("updatedAt", yq.marketTime)
                    if (yq.series1M != null) {
                        val arr = JSONArray()
                        yq.series1M.forEach { v -> arr.put(convertCurrency(v, yCurr, currency, fxRates)) }
                        put("series1M", arr)
                    }
                })
                liveCount++
            }
        }

        val out = JSONObject().apply {
            put("code", code)
            put("fetchedAt", Instant.now().toString())
            put("liveCount", liveCount)
            put("total", stocks.length())
            put("stocks", stocksOut)
        }.toString()
        marketLiveCache[code] = Pair(System.currentTimeMillis(), out)
        return out
    }

    private fun computeSma(values: List<Double>, period: Int): List<Double> {
        val out = ArrayList<Double>(values.size)
        var sum = 0.0
        for (i in values.indices) {
            sum += values[i]
            if (i >= period) sum -= values[i - period]
            out.add(sum / minOf(i + 1, period))
        }
        return out
    }

    fun getLiveChart(symbol: String, tf: String): String {
        val key = "$symbol:$tf"
        val now = System.currentTimeMillis()
        chartCache[key]?.let { (ts, cached) ->
            if (now - ts < chartTtlMs) return cached
        }

        val (range, interval, keepSlice) = when (tf) {
            "15m" -> Triple("1mo", "15m", 64)
            "1D" -> Triple("1d", "15m", 60)
            "1W" -> Triple("1mo", "1h", 45)
            "1M" -> Triple("2y", "1d", 24)
            "3M" -> Triple("2y", "1d", 65)
            "YTD" -> Triple("2y", "1d", 230)
            "1Y" -> Triple("2y", "1d", 252)
            "5Y" -> Triple("5y", "1wk", 260)
            else -> Triple("2y", "1d", 24)
        }

        val enc = URLEncoder.encode(symbol, "UTF-8")
        for (host in listOf("query2.finance.yahoo.com", "query1.finance.yahoo.com")) {
            try {
                val url = "https://$host/v8/finance/chart/$enc?range=$range&interval=$interval"
                val json = JSONObject(httpGet(url, 8000))
                val res = json.optJSONObject("chart")?.optJSONArray("result")?.optJSONObject(0) ?: continue
                val q = res.optJSONObject("indicators")?.optJSONArray("quote")?.optJSONObject(0) ?: continue
                val closeArr = q.optJSONArray("close") ?: continue
                val openArr = q.optJSONArray("open")
                val highArr = q.optJSONArray("high")
                val lowArr = q.optJSONArray("low")
                val volArr = q.optJSONArray("volume")
                val tsArr = res.optJSONArray("timestamp")

                val allValues = mutableListOf<Double>()
                val allTs = mutableListOf<Long>()
                val allCandles = mutableListOf<JSONObject>()
                for (i in 0 until closeArr.length()) {
                    val c = closeArr.optDouble(i, Double.NaN)
                    if (c.isNaN() || !c.isFinite() || c <= 0.0) continue
                    val rawO = openArr?.optDouble(i, Double.NaN) ?: Double.NaN
                    val o = if (!rawO.isNaN() && rawO.isFinite() && rawO > 0.0) rawO else c
                    val rawH = highArr?.optDouble(i, Double.NaN) ?: Double.NaN
                    val h = if (!rawH.isNaN() && rawH.isFinite() && rawH > 0.0) maxOf(rawH, o, c) else maxOf(o, c)
                    val rawL = lowArr?.optDouble(i, Double.NaN) ?: Double.NaN
                    val l = if (!rawL.isNaN() && rawL.isFinite() && rawL > 0.0) minOf(rawL, o, c) else minOf(o, c)
                    val v = (volArr?.optLong(i, 0L) ?: 0L).coerceAtLeast(0L)
                    val t = tsArr?.optLong(i, 0L) ?: 0L

                    allValues.add(c)
                    allTs.add(t)
                    allCandles.add(JSONObject().apply {
                        put("t", t); put("o", o); put("h", h); put("l", l); put("c", c); put("v", v)
                    })
                }

                val fullSma180 = computeSma(allValues, 180)
                val start = maxOf(0, allValues.size - keepSlice)

                val values = JSONArray()
                val timestamps = JSONArray()
                val candles = JSONArray()
                val sma180 = JSONArray()
                for (i in start until allValues.size) {
                    values.put(allValues[i])
                    timestamps.put(allTs[i])
                    candles.put(allCandles[i])
                    sma180.put(fullSma180[i])
                }

                val out = JSONObject().apply {
                    put("symbol", symbol)
                    put("tf", tf)
                    put("currency", res.optJSONObject("meta")?.optString("currency", "EUR") ?: "EUR")
                    put("values", values)
                    put("timestamps", timestamps)
                    put("candles", candles)
                    put("sma180", sma180)
                }.toString()
                chartCache[key] = Pair(System.currentTimeMillis(), out)
                return out
            } catch (_: Exception) {
            }
        }
        return JSONObject().put("error", "Chart unavailable").toString()
    }

    private val searchCache = ConcurrentHashMap<String, Pair<Long, String>>()
    private val euSuffixMap = mapOf(
        ".DE" to Pair("DE", "EUR"), ".F" to Pair("DE", "EUR"), ".HM" to Pair("DE", "EUR"),
        ".SG" to Pair("DE", "EUR"), ".MU" to Pair("DE", "EUR"), ".VI" to Pair("AT", "EUR"),
        ".PA" to Pair("FR", "EUR"), ".AS" to Pair("NL", "EUR"), ".MI" to Pair("IT", "EUR"),
        ".MC" to Pair("ES", "EUR"), ".ST" to Pair("SE", "SEK"), ".CO" to Pair("DK", "DKK"),
        ".BR" to Pair("BE", "EUR"), ".HE" to Pair("FI", "EUR"), ".IR" to Pair("IE", "EUR"),
        ".WA" to Pair("PL", "PLN"), ".LS" to Pair("PT", "EUR"), ".AT" to Pair("GR", "EUR"),
        ".PR" to Pair("CZ", "CZK"), ".BD" to Pair("HU", "HUF"), ".RO" to Pair("RO", "RON"),
        ".TL" to Pair("EE", "EUR"), ".VS" to Pair("LT", "EUR"), ".RG" to Pair("LV", "EUR")
    )

    fun searchLiveEquities(query: String): String {
        val clean = query.trim().take(50)
        if (clean.length < 2) {
            return JSONObject().put("query", clean).put("results", JSONArray()).toString()
        }
        val key = clean.lowercase()
        val now = System.currentTimeMillis()
        searchCache[key]?.let { (ts, cached) ->
            if (now - ts < chartTtlMs) return cached
        }

        val matched = mutableListOf<Pair<JSONObject, Pair<String, String>>>()
        val enc = URLEncoder.encode(clean, "UTF-8")
        for (host in listOf("query2.finance.yahoo.com", "query1.finance.yahoo.com")) {
            try {
                val url = "https://$host/v1/finance/search?q=$enc&quotesCount=14&newsCount=0"
                val json = JSONObject(httpGet(url, 6000))
                val quotes = json.optJSONArray("quotes") ?: continue
                for (i in 0 until quotes.length()) {
                    val q = quotes.optJSONObject(i) ?: continue
                    val sym = q.optString("symbol", "")
                    val qType = q.optString("quoteType", "")
                    if (sym.isEmpty() || (qType != "EQUITY" && qType != "ETF")) continue
                    val dot = sym.lastIndexOf('.')
                    if (dot < 0) continue
                    val eu = euSuffixMap[sym.substring(dot).uppercase()] ?: continue
                    matched.add(Pair(q, eu))
                    if (matched.size >= 8) break
                }
                if (matched.isNotEmpty()) break
            } catch (_: Exception) {
            }
        }

        val syms = matched.map { it.first.getString("symbol") }
        val sparkMap = if (syms.isNotEmpty()) fetchYahooSparkBatch(syms) else emptyMap()
        val results = JSONArray()
        for ((q, eu) in matched) {
            val sym = q.getString("symbol")
            val sp = sparkMap[sym] ?: continue
            val obj = JSONObject().apply {
                put("symbol", sym)
                put("ticker", sym.substringBefore('.'))
                put("name", q.optString("shortname", "").ifEmpty { q.optString("longname", sym) })
                put("exchange", q.optString("exchDisp", "").ifEmpty { q.optString("exchange", "") })
                put("sector", q.optString("sectorDisp", "").ifEmpty { q.optString("sector", "EU-Aktie") })
                put("countryCode", eu.first)
                put("currency", eu.second)
                put("p", sp.price)
                put("c", sp.changePct)
                if (sp.series1M != null) {
                    val arr = JSONArray()
                    sp.series1M.forEach { v -> arr.put(v) }
                    put("series1M", arr)
                }
            }
            results.put(obj)
        }

        val out = JSONObject().put("query", clean).put("results", results).toString()
        searchCache[key] = Pair(System.currentTimeMillis(), out)
        return out
    }
}
