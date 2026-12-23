package io.github.quorrauk.sparkbench

import android.app.Activity
import android.os.Bundle
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice as TtsVoice
import android.webkit.JavascriptInterface
import android.webkit.WebView
import java.util.Locale
import org.json.JSONArray
import org.json.JSONObject

// Lets the app speak with the phone's own voices, because Android's web view has no speechSynthesis.
// The JavaScript half is app/js/android.js. It can only speak, stop and list voices.
class Voice(private val activity: Activity, private val web: WebView) {
  @Volatile private var ready = false
  private val tts: TextToSpeech = TextToSpeech(activity.applicationContext) { status ->
    ready = status == TextToSpeech.SUCCESS
    if (ready) tell("", "ready")
  }

  init {
    tts.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
      override fun onStart(id: String) = tell(id, "start")
      override fun onDone(id: String) = tell(id, "end")
      @Deprecated("Deprecated in Java")
      override fun onError(id: String) = tell(id, "error")
      override fun onError(id: String, code: Int) = tell(id, "error")
    })
  }

  private fun tell(id: String, what: String) {
    activity.runOnUiThread { web.evaluateJavascript("window.sparkVoice && window.sparkVoice(${JSONObject.quote(id)}, ${JSONObject.quote(what)})", null) }
  }

  private fun usable(): List<TtsVoice> = try {
    tts.voices.orEmpty().filter { it.locale.language == "en" && !it.features.orEmpty().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED) }.sortedBy { it.name }
  } catch (e: RuntimeException) { emptyList() }

  @JavascriptInterface
  fun voices(): String {
    val out = JSONArray()
    if (ready) for (v in usable()) out.put(JSONObject().put("name", v.name).put("lang", v.locale.toLanguageTag()).put("local", !v.isNetworkConnectionRequired))
    return out.toString()
  }

  @JavascriptInterface
  fun speak(id: String, text: String, voice: String, lang: String, rate: Float, pitch: Float): Boolean {
    if (!ready) return false
    val v = usable().find { it.name == voice }
    if (v != null) tts.voice = v else tts.language = Locale.forLanguageTag(lang)
    tts.setSpeechRate(rate.coerceIn(0.3f, 3f))
    tts.setPitch(pitch.coerceIn(0.3f, 2f))
    return tts.speak(text.take(TextToSpeech.getMaxSpeechInputLength()), TextToSpeech.QUEUE_FLUSH, Bundle(), id) == TextToSpeech.SUCCESS
  }

  @JavascriptInterface
  fun stop() { tts.stop() }

  fun close() { tts.stop(); tts.shutdown() }
}
