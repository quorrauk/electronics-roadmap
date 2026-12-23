package io.github.quorrauk.sparkbench

import android.content.Context
import android.net.wifi.WifiManager
import android.os.Bundle
import android.view.View
import android.webkit.WebView
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

class MainActivity : TauriActivity() {
  private var voice: Voice? = null
  private var wifiLock: WifiManager.MulticastLock? = null

  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)
    // Keep the app clear of the status bar, camera cut-out, navigation bar and keyboard.
    val content = findViewById<View>(android.R.id.content)
    content.setBackgroundColor(0xFF161A1F.toInt())
    ViewCompat.setOnApplyWindowInsetsListener(content) { v, insets ->
      val b = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime())
      v.setPadding(b.left, b.top, b.right, b.bottom)
      WindowInsetsCompat.CONSUMED
    }
    // Phones ignore "is anyone there?" calls on Wi-Fi unless an app asks to hear them (used by device sync).
    val wifi = applicationContext.getSystemService(Context.WIFI_SERVICE) as? WifiManager
    wifiLock = wifi?.createMulticastLock("sparkbench-sync")?.apply { setReferenceCounted(false) }
  }

  // Read aloud uses the phone's voices (Voice.kt). Only the app's own pages ever load in this view.
  override fun onWebViewCreate(webView: WebView) {
    super.onWebViewCreate(webView)
    voice?.close()
    voice = Voice(this, webView).also { webView.addJavascriptInterface(it, "SparkVoice") }
  }

  override fun onDestroy() {
    voice?.close()
    super.onDestroy()
  }

  override fun onResume() {
    super.onResume()
    try { wifiLock?.acquire() } catch (e: RuntimeException) { /* sync still works through GitHub */ }
  }

  override fun onPause() {
    try { wifiLock?.release() } catch (e: RuntimeException) { /* wasn't held */ }
    super.onPause()
  }
}
