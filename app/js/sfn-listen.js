// Sparkfall, the novel, read aloud. Each main character gets a voice of their own
// (js/sfn-voice.js works out who says what). Scenes run on by themselves; at every
// puzzle, lesson or choice the reading stops, and starts again once you've done it.
// Uses the voices installed on the device, so it works offline and costs nothing.
EB.sfListen = (function () {
  const { $, $$, esc } = EB;
  const V = EB.SFV, N = EB.SFN;
  const canSpeak = "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";
  const MAIN = ["narr", "juno", "ohmi", "mags", "lodestar", "rook", "atlas", "kestrel", "spectra", "anvil", "vesper", "relay", "wren", "brandt", "null", "latch", "vik", "thistle", "woman", "man", "girl", "boy"];
  const FROM_STORY = { dez: "man", patch: "wren", radio: "woman" };

  // ---------- Voices ----------
  // Browsers don't say whether a voice sounds male or female, so go by the usual names.
  const F = /female|hazel|susan|zira|heera|catherine|linda|sonia|libby|maisie|abbi|bella|hollie|olivia|kate|serena|stephanie|samantha|karen|moira|tessa|fiona|victoria|allison|ava|jenny|aria|michelle|ana\b|emma|natasha|clara|neerja|emily|martha/i;
  const MALE = /\bmale|george|david|mark|ravi|james|richard|sean|ryan|thomas|alfie|elliot|ethan|noah|oliver|daniel|arthur|alex|fred|guy|eric|christopher|roger|steffan|brian|andrew|william|liam|connor|rishi|aaron|gordon/i;
  const genderOf = (v) => (F.test(v.name) ? "f" : MALE.test(v.name) ? "m" : "");
  function voices() {
    const all = (canSpeak ? speechSynthesis.getVoices() : []).filter((v) => /^en/i.test(v.lang));
    const score = (v) => (/en.GB/i.test(v.lang) ? 4 : 0) + (/natural|neural|premium|enhanced/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0);
    return all.map((v, i) => [v, score(v), i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map((x) => x[0]);
  }
  const picked = () => EB.get("castVoices", {});
  function voiceFor(id) {
    const all = voices(), mine = all.find((v) => v.voiceURI === picked()[id]);
    if (mine || !all.length) return mine || null;
    const c = V.CAST[id] || V.CAST.narr, narr = all.find((v) => genderOf(v) === "f") || all[0];
    if (id === "narr") return narr;
    // Nobody shares the narrator's voice unless there's no other.
    const others = all.filter((v) => v !== narr), same = others.filter((v) => genderOf(v) === c.g);
    const pool = c.g !== "n" && same.length ? same : others.length ? others : all;
    return pool[c.turn % pool.length];
  }

  // Symbols the voices read badly.
  const say = (t) => t.replace(/<\/?\w+>/g, "").replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, " ")
    .replace(/\bOHMI\b/g, "Ohmee").replace(/(\d)\s*kΩ/g, "$1 kilohms").replace(/(\d)\s*MΩ/g, "$1 megohms").replace(/(\d)\s*Ω/g, "$1 ohms").replace(/Ω/g, "ohms")
    .replace(/(\d)\s*mA\b/g, "$1 milliamps").replace(/(\d)\s*mW\b/g, "$1 milliwatts").replace(/(\d)\s*ms\b/g, "$1 milliseconds").replace(/(\d)\s*V\b/g, "$1 volts").replace(/(\d)\s*W\b/g, "$1 watts")
    .replace(/×/g, " times ").replace(/÷/g, " divided by ").replace(/\s+/g, " ").trim();
  // Short pieces: some browsers cut a long utterance off part-way.
  function pieces(text) {
    const out = [];
    for (const s of say(text).match(/[^.!?…]+(?:[.!?…]+|$)/g) || []) {
      const last = out[out.length - 1];
      if (last && last.length + s.length < 180) out[out.length - 1] = last + s;
      else if (s.length < 240) out.push(s);
      else out.push(...(s.match(/.{1,200}(?:[,;:]|\s|$)/g) || [s]));
    }
    return out.filter((s) => /[a-z0-9]/i.test(s));
  }

  // ---------- What there is to read ----------
  let ch = null;             // the chapter on the page
  const novel = () => (EB.get("sf", {}).novel || {});
  const prog = () => ((novel().ch || {})[ch.n]) || {};
  const plain = (el) => el.textContent.trim();
  const castId = (who) => (V.CAST[who] ? who : FROM_STORY[who] || "narr");
  const TURN = { choice: "Your choice", lesson: "A lesson", concept: "A new idea", bench: "Over to the Bench", diagram: "Something to look at" };

  // Every readable paragraph on the page, in order. stop: wait here for the reader.
  function items() {
    const out = [], p = prog();
    const line = (el, who, block, more) => { if (el && plain(el)) out.push(Object.assign({ el, block, segs: [{ who: castId(who), text: plain(el) }] }, more)); };
    const prose = (els, block) => { const ss = V.script(els.map(plain), ch.n); els.forEach((el, i) => out.push({ el, block, segs: ss[i] })); };
    line($(".nv-head h1"), "narr", -1, { segs: [{ who: "narr", text: `Chapter ${ch.n}. ${ch.title}.` }] });
    line($(".nv-recap p:last-child"), "narr", -1);
    ch.blocks.forEach((b, i) => {
      const el = $("#nv-b" + i); if (!el || el.hidden) return;
      const done = !!p.done || (p.at || 0) > i;
      if (b.k === "scene") {
        line($(".nv-scene", el), "narr", i); prose($$(".nv-prose p", el), i);
        if (!done && out.length) out[out.length - 1].on = true;
        return;
      }
      const lead = $(".sf-panel p", el) || $(".nv-choice > p:not(.hint)", el);
      if (b.k === "choice") {
        if (b.who) line(lead, b.who, i); else if (lead) prose([lead], i);
        $$(".nv-opt", el).forEach((o, k) => out.push({ el: o, block: i, segs: [{ who: "narr", text: `${k + 1}. ${b.options[k].label}${b.options[k].sub ? ". " + b.options[k].sub : ""}` }] }));
        prose($$(".nv-chosen .nv-prose p", el), i);
      } else if (!done) {
        const title = b.title || TURN[b.k];
        if (b.k === "concept") $$(".card h3, .card > p:not(.hint), .card li", el).forEach((x) => line(x, "narr", i));
        else if (lead) line(lead, b.who, i);
        else if (b.lead && $(".card > p:not(.hint)", el)) prose([$(".card > p:not(.hint)", el)], i);
        else line(el, "narr", i, { segs: [{ who: "narr", text: title || "Your turn" }] });
      }
      if (!done && out.length) out[out.length - 1].stop = true;
    });
    const tr = $("#nv-end .nv-trans");
    if (tr) {
      const t = typeof ch.transmission === "function" ? ch.transmission(novel().flags || {}) : ch.transmission;
      line($("#nv-end .nv-done h2"), "narr", 999, { segs: [{ who: "narr", text: `End of chapter ${ch.n}. A transmission, intercepted.` }] });
      line($(".sf-panel p, pre", tr), t[0], 999, { last: true });
    }
    return out;
  }

  // ---------- Playing ----------
  let mode = "off";          // off, play, pause, turn (waiting for the reader), end
  let list = [], at = 0, bit = 0, run = 0, keep = null, lock = null;
  const show = (el) => { const r = el.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight - 170) el.scrollIntoView({ behavior: "smooth", block: r.height > innerHeight * 0.6 ? "start" : "center" }); };
  const mark = (el) => { $$(".nv-saying").forEach((x) => x.classList.remove("nv-saying")); if (el) el.classList.add("nv-saying"); };
  const hush = () => { run++; if (canSpeak) speechSynthesis.cancel(); };
  function speak(text, who, then) {
    const u = keep = new SpeechSynthesisUtterance(text), v = voiceFor(who), c = V.CAST[who] || V.CAST.narr, mine = run;
    if (v) u.voice = v;
    u.lang = v ? v.lang : "en-GB"; u.pitch = c.pitch; u.rate = Math.min(2, c.rate * (EB.prefs().rate || 1));
    u.onend = () => { if (mine === run) then(); };
    u.onerror = (e) => { if (mine === run && !/interrupted|canceled/.test(e.error || "")) { mode = "pause"; bar("This device couldn't play its voice. Try another one in Voices."); } };
    speechSynthesis.speak(u);
  }
  const queue = (it) => it.segs.flatMap((s) => pieces(s.text).map((t) => [s.who, t]));
  function step() {
    const it = list[at];
    if (!it) { mode = "pause"; bar(); return; }
    const q = queue(it);
    if (bit === 0) { mark(it.el); show(it.el); EB.set("listen", { n: ch.n, block: it.block, i: list.filter((x, k) => k < at && x.block === it.block).length }); }
    if (bit < q.length) { bar(null, q[bit][0]); speak(q[bit][1], q[bit][0], () => { bit++; step(); }); return; }
    bit = 0;
    if (it.stop) { mode = "turn"; mark(null); hold(false); bar(); return; }
    if (it.last) { mode = "end"; mark(null); hold(false); bar(); return; }
    at++;
    // The end of a scene opens the next part, the same as pressing Read on.
    if (it.on) { const b = $("#nv-b" + it.block + " .nv-on"); if (b) { b.click(); return; } }
    step();
  }
  function hold(on) {
    if (!on) { if (lock) lock.release().catch(() => {}); lock = null; return; }
    if (navigator.wakeLock && !lock) navigator.wakeLock.request("screen").then((l) => { if (mode === "play") lock = l; else l.release(); }).catch(() => {});
  }
  function play(i) { hush(); if (i != null) { list = items(); at = i; bit = 0; } else refresh(); mode = "play"; hold(true); step(); }
  function pause() { hush(); mode = "pause"; hold(false); bar(); }
  function stop() { hush(); mode = "off"; mark(null); hold(false); const b = $("#nv-bar"); if (b) b.remove(); document.body.classList.remove("listening"); $$("#nv-listen").forEach((x) => { x.hidden = false; }); }

  // Where to begin: where you left off if the page is at the top, else the first paragraph on screen.
  function start() {
    if (!ch) return;
    list = items();
    const saved = EB.get("listen", {}), here = list.filter((x) => x.block === saved.block);
    let i = list.findIndex((x) => x.el.getBoundingClientRect().bottom > 110);
    if (scrollY < 80 && saved.n === ch.n) {
      if (here.length) i = list.indexOf(here[Math.min(saved.i || 0, here.length - 1)]);
    }
    EB.bump("readAloud"); document.body.classList.add("listening"); $$("#nv-listen").forEach((x) => { x.hidden = true; });
    play(Math.max(0, i));
  }
  const toggle = () => (mode === "off" ? start() : mode === "play" ? pause() : mode === "turn" ? play(Math.max(0, list.findIndex((x) => x.block === list[at].block))) : mode === "end" ? play(0) : play());
  function jump(d) { const was = mode; if (was === "off") return; list = items(); play(Math.min(list.length - 1, Math.max(0, (was === "turn" ? at + 1 : at) + d))); }

  // The page changes as parts open and puzzles are solved: find our place again.
  function refresh() {
    const was = list[at], lastBlock = list.length ? list[list.length - 1].block : -1;
    list = items();
    let i = was ? list.findIndex((x) => x.el === was.el) : -1;
    if (i >= 0 && mode !== "turn") { at = i; return true; }
    bit = 0;
    // After a choice, read what came of it; after anything else, the next part.
    if (was) i = list.findIndex((x) => x.block === was.block && x.el.closest(".nv-chosen"));
    if (!was || i < 0) i = list.findIndex((x) => x.block > (was ? was.block : lastBlock));
    at = i < 0 ? list.length : i;
    return false;
  }
  let soon = 0;
  function opened() {
    if (mode !== "play" && mode !== "turn") return;
    clearTimeout(soon);
    soon = setTimeout(() => {
      if (!ch || (mode !== "play" && mode !== "turn")) return;
      if (refresh() || !list[at]) return;     // still reading the same paragraph
      hush(); mode = "play"; hold(true); step();
    }, 450);
  }

  // ---------- The bar ----------
  function bar(msg, who) {
    let b = $("#nv-bar");
    if (!b) {
      b = document.createElement("div"); b.id = "nv-bar"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Read aloud");
      b.innerHTML = `<div class="nv-now"><b></b><small></small></div><div class="nv-ctl"><button class="btn small ghost" data-l="back" aria-label="Back a paragraph" title="Back a paragraph">⏮</button><button class="btn small" data-l="play"></button><button class="btn small ghost" data-l="next" aria-label="Skip a paragraph" title="Skip a paragraph">⏭</button><button class="btn small ghost" data-l="voices">🎭 Voices</button><button class="btn small ghost" data-l="stop" aria-label="Stop reading" title="Stop reading">✕</button></div><div class="nv-cast" hidden></div>`;
      document.body.appendChild(b);
      const on = (k, f) => { $(`[data-l="${k}"]`, b).onclick = f; };
      on("back", () => jump(-1)); on("next", () => jump(1)); on("play", toggle); on("stop", stop); on("voices", cast);
    }
    const label = who ? V.CAST[who].label : "", now = $(".nv-now b", b), sub = $(".nv-now small", b);
    now.textContent = mode === "turn" ? "⏸ Your turn" : mode === "end" ? "✅ End of the chapter" : mode === "pause" ? "Paused" : "🔊 " + label;
    const nx = N.byN[ch.n + 1];
    if (mode === "end" && nx) sub.innerHTML = `<a href="#sparkfall/ch/${nx.n}">Chapter ${nx.n}: ${esc(nx.title)} →</a>`;
    else sub.textContent = msg || (mode === "turn" ? "The story carries on when you've done this part." : mode === "play" ? "Tap any paragraph to hear it from there." : "");
    const pb = $('[data-l="play"]', b); pb.textContent = mode === "play" ? "⏸" : "▶"; pb.setAttribute("aria-label", mode === "play" ? "Pause" : mode === "turn" ? "Hear this part again" : "Play"); pb.title = pb.getAttribute("aria-label");
  }
  // Choose who sounds like what.
  function cast() {
    const box = $("#nv-bar .nv-cast"); box.hidden = !box.hidden; if (box.hidden) return;
    if (mode === "play") pause();
    const all = voices(), my = picked(), rate = String(EB.prefs().rate || 1);
    const rates = [["0.8", "Slower"], ["1", "Normal"], ["1.2", "Faster"]];
    box.innerHTML = `<label class="nv-voice"><span>Speed</span><select id="nv-rate">${rates.map(([v, l]) => `<option value="${v}"${v === rate ? " selected" : ""}>${l}</option>`).join("")}</select><i></i></label>
      <p class="hint">${all.length ? `${all.length} English voice${all.length === 1 ? "" : "s"} on this device. ${all.length < 4 ? "Characters share them at different pitches. Add more English voices in your device's speech settings and they'll appear here." : "Automatic gives each character a different one where it can."}` : "No English voices found on this device yet."}</p>
      ${MAIN.map((id) => `<div class="nv-voice"><span>${esc(V.CAST[id].label)}</span><select data-who="${id}" aria-label="Voice for ${esc(V.CAST[id].label)}"><option value="">Automatic</option>${all.map((v) => `<option value="${esc(v.voiceURI)}"${my[id] === v.voiceURI ? " selected" : ""}>${esc(v.name.replace(/^Microsoft /, "").replace(/ - English.*$/, ""))} (${esc(v.lang)})</option>`).join("")}</select><button class="btn small ghost" data-try="${id}" aria-label="Hear ${esc(V.CAST[id].label)}">▶</button></div>`).join("")}`;
    $("#nv-rate").onchange = (e) => EB.setPref("rate", +e.target.value);
    const test = (id) => { hush(); if (mode === "play") mode = "pause"; const names = V.CAST[id].names; speak(id === "narr" ? "At nine forty-one on a Tuesday in October, the lights went out." : names.length ? `I'm ${say(names[names.length > 1 && id === "lodestar" ? 1 : 0])}. This is how I sound.` : "This is how I sound.", id, () => {}); };
    $$("[data-who]", box).forEach((s) => s.onchange = () => { const m = Object.assign({}, picked()); if (s.value) m[s.dataset.who] = s.value; else delete m[s.dataset.who]; EB.set("castVoices", m); test(s.dataset.who); });
    $$("[data-try]", box).forEach((x) => x.onclick = () => test(x.dataset.try));
  }

  // Called by the novel each time it draws a chapter.
  function mount(c) {
    if (mode !== "off") stop();
    ch = c; if (!canSpeak) return;
    $(".nv-head").insertAdjacentHTML("beforeend", `<button class="btn small ghost" id="nv-listen">🎧 Listen to this chapter</button>`);
    $("#nv-listen").onclick = start;
    $("#nv-blocks").addEventListener("click", (e) => {
      const p = e.target.closest(".nv-prose p"); if (!p || mode === "off" || String(getSelection())) return;
      list = items(); const i = list.findIndex((x) => x.el === p); if (i >= 0) play(i);
    });
  }
  window.addEventListener("hashchange", () => { if (!ch || location.hash !== "#sparkfall/ch/" + ch.n) { if (mode !== "off") stop(); ch = null; } });
  window.addEventListener("pagehide", () => { if (mode !== "off") hush(); });

  return { mount, opened, toggle, stop, voiceFor, pieces, here: () => !!ch && canSpeak, get mode() { return mode; } };
})();
