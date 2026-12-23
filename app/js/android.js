// Things Android's built-in web view leaves out, filled in so the rest of the app needn't care:
// saving files the app makes, and speech (read aloud, and the novel's voices).
(function () {
  if (EB.PLATFORM !== "android") return;
  const T = window.__TAURI__, esc = EB.esc;

  // ---------- Saving files ----------
  // Downloads of files the app makes are ignored, so save them to the Download folder natively (sync.rs).
  // The security policy blocks fetch() on blob: links, so remember what each one holds.
  const blobs = new Map(), make = URL.createObjectURL;
  URL.createObjectURL = (b) => { const u = make.call(URL, b); blobs.set(u, b); setTimeout(() => blobs.delete(u), 60000); return u; };
  async function bytes(href) {
    if (blobs.has(href)) return new Uint8Array(await blobs.get(href).arrayBuffer());
    const m = href.match(/^data:[^,]*;base64,(.*)$/); if (!m) throw new Error("Can't read that file");
    return Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0));
  }
  if (T && T.core) document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[download]");
    if (!a || !/^(blob|data):/.test(a.href)) return;
    e.preventDefault(); e.stopPropagation();
    const name = a.download.replace(/[^\w.-]+/g, "-");
    bytes(a.href).then((u) => T.core.invoke("save_download", { name, data: [...u] }))
      .then((f) => EB.toast(`Saved to your Download folder as <b>${esc(f)}</b>`), () => EB.toast("Couldn't save the file. A transfer code (Settings) works instead."));
  }, true);

  // ---------- Speech ----------
  // The standard speechSynthesis, on top of the phone's own voices (native/android/Voice.kt).
  const V = window.SparkVoice;
  if (!V || "speechSynthesis" in window) return;
  let queue = [], now = null, list = [], id = 0;
  const on = new EventTarget();
  const voices = () => {
    if (!list.length) try { list = JSON.parse(V.voices()).map((v) => ({ name: v.name, voiceURI: v.name, lang: v.lang, localService: v.local, default: false })); } catch (e) { /* not ready yet */ }
    return list;
  };
  const fire = (u, type, more) => { const f = u["on" + type]; if (f) f.call(u, Object.assign({ type, utterance: u }, more)); };
  function next() {
    if (now || !queue.length) return;
    const u = now = queue.shift(); u.key = String(++id);
    if (!V.speak(u.key, u.text, u.voice ? u.voice.name : "", u.lang || "en-GB", u.rate, u.pitch)) window.sparkVoice(u.key, "error");
  }
  // Called from Voice.kt: start, end or error for one piece of speech; "ready" when the voices are known.
  window.sparkVoice = (key, what) => {
    if (what === "ready") { list = []; on.dispatchEvent(new Event("voiceschanged")); if (synth.onvoiceschanged) synth.onvoiceschanged(new Event("voiceschanged")); return; }
    if (!now || now.key !== key) return;
    if (what === "start") { fire(now, "start"); return; }
    const u = now; now = null;
    fire(u, what === "end" ? "end" : "error", what === "end" ? {} : { error: "synthesis-failed" });
    next();
  };
  const synth = {
    onvoiceschanged: null, getVoices: voices,
    get speaking() { return !!now; }, get pending() { return queue.length > 0; }, paused: false,
    speak(u) { queue.push(u); next(); },
    cancel() { const old = now; now = null; queue = []; V.stop(); if (old) fire(old, "error", { error: "canceled" }); },
    pause() { /* the app stops and starts again instead */ }, resume() {},
    addEventListener: (...a) => on.addEventListener(...a), removeEventListener: (...a) => on.removeEventListener(...a)
  };
  Object.defineProperty(window, "speechSynthesis", { value: synth });
  window.SpeechSynthesisUtterance = function (text) { this.text = String(text || ""); this.lang = ""; this.voice = null; this.rate = 1; this.pitch = 1; this.volume = 1; };
})();
