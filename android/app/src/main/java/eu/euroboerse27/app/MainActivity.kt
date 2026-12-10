package eu.euroboerse27.app

import android.annotation.SuppressLint
import android.graphics.Color
import android.os.Bundle
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewClientCompat
import java.io.ByteArrayInputStream

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var liveApi: LiveMarketApi

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        liveApi = LiveMarketApi(applicationContext)

        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#151922"))
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                cacheMode = WebSettings.LOAD_NO_CACHE
                useWideViewPort = true
                loadWithOverviewMode = true
                builtInZoomControls = false
                displayZoomControls = false
                textZoom = 100
            }
            clearCache(true)

            webViewClient = object : WebViewClientCompat() {
                override fun shouldInterceptRequest(
                    view: WebView,
                    request: WebResourceRequest
                ): WebResourceResponse? {
                    val uri = request.url
                    if (uri.host == "appassets.androidplatform.net") {
                        when (uri.path) {
                            "/api/live" -> {
                                val force = uri.getQueryParameter("refresh") == "1"
                                val json = try {
                                    liveApi.getLiveSnapshot(force)
                                } catch (e: Exception) {
                                    """{"error":"${e.message ?: "Live fetch failed"}"}"""
                                }
                                return jsonResponse(json)
                            }
                            "/api/market-live" -> {
                                val code = (uri.getQueryParameter("code") ?: "").uppercase()
                                val json = if (code.matches(Regex("^[A-Z]{2}$"))) {
                                    liveApi.getMarketConstituentsLive(code)
                                } else {
                                    """{"error":"Invalid code"}"""
                                }
                                return jsonResponse(json)
                            }
                            "/api/search" -> {
                                val q = uri.getQueryParameter("q") ?: ""
                                val json = try {
                                    liveApi.searchLiveEquities(q)
                                } catch (_: Exception) {
                                    """{"query":"","results":[]}"""
                                }
                                return jsonResponse(json)
                            }
                            "/api/chart" -> {
                                val sym = uri.getQueryParameter("symbol") ?: ""
                                val tf = uri.getQueryParameter("tf") ?: "1M"
                                val json = if (sym.matches(Regex("^[A-Za-z0-9^._-]{1,20}$"))) {
                                    liveApi.getLiveChart(sym, tf)
                                } else {
                                    """{"error":"Invalid symbol"}"""
                                }
                                return jsonResponse(json)
                            }
                        }
                    }
                    return assetLoader.shouldInterceptRequest(uri)
                }
            }
        }

        setContentView(webView)
        ViewCompat.setOnApplyWindowInsetsListener(webView) { v, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }
        webView.loadUrl("https://appassets.androidplatform.net/assets/www/index.html")

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                webView.evaluateJavascript("window.__euroboerseHandleBack && window.__euroboerseHandleBack()") { result ->
                    if (result != "true") {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                    }
                }
            }
        })
    }

    private fun jsonResponse(body: String): WebResourceResponse {
        val headers = mapOf(
            "Cache-Control" to "no-store",
            "Access-Control-Allow-Origin" to "*"
        )
        return WebResourceResponse(
            "application/json",
            "utf-8",
            200,
            "OK",
            headers,
            ByteArrayInputStream(body.toByteArray(Charsets.UTF_8))
        )
    }

    override fun onDestroy() {
        webView.destroy()
        super.onDestroy()
    }
}
