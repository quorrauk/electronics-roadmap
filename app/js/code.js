// Code the chips: the microcontroller coding track. Lessons are drawn by js/code-core.js (shared with the website's code.html).
// Routes: #code (levels), #code/lesson/<id>, #code/boss/<level id>. Strict order: each lesson opens when the one before is done.
// Sparkfall missions that a coding lesson turns into a smarter gadget. Shown on the mission's debrief, and on the lesson.
const SF_LINKS = {
  wake: { lesson: "c0-1", story: "OHMI's core wakes with a blink: that's setup() and loop().", ask: "OHMI's core is awake. Next, give it a heartbeat in code: setup() once, loop() forever." },
  torch: { lesson: "c1-1", story: "Juno's wrist torch, switched by a pin instead of a wire.", ask: "Your torch has a switch. Put a microcontroller pin in charge of it instead." },
  beacon: { lesson: "c0-4", story: "Kestrel's beacon flashes a pattern so it can't be mistaken for a street light.", ask: "Kestrel says a steady light looks like a street lamp. Make the beacon flash a pattern with a for loop." },
  wings: { lesson: "c2-2", story: "Kestrel's wing lights: steady red and green, white strobe, all at once.", ask: "Real planes strobe the tail light while the wing lights stay on. That needs several timers at once." }
};
// Where each lesson happens in the Sparkfall novel (chapter numbers from the novel plan). Chapters that are written link
// straight to the chapter; the rest say which part they're coming in.
const NOVEL = {
  "c0-1": [4, "First Words"], "c0-2": [4, "First Words"], "c0-3": [5, "Kestrel"], "c0-4": [5, "Kestrel"], "c0-5": [6, "Wing Lights"], "c0-6": [7, "The Visor"], "boss:c0": [8, "The Signal"],
  "c1-1": [9, "Ghost Presses"], "c1-2": [9, "Ghost Presses"], "c1-3": [9, "Ghost Presses"], "c1-4": [9, "Ghost Presses"], "c1-5": [10, "The Long Night"], "c1-6": [11, "Rook's Cards"], "boss:c1": [11, "Rook's Cards"],
  "c2-1": [13, "Frozen"], "c2-2": [13, "Frozen"], "c2-3": [14, "Truth"], "c2-4": [15, "The Gauntlet"], "c2-5": [15, "The Gauntlet"], "c2-6": [16, "Latch Locks the Doors"], "boss:c2": [15, "The Gauntlet"],
  "c3-1": [17, "Many Voices"], "c3-2": [17, "Many Voices"], "c3-3": [17, "Many Voices"], "c3-4": [18, "Flux"], "c3-5": [19, "Balance"], "c3-6": [20, "The Watcher"], "boss:c3": [20, "The Watcher"],
  "c4-1": [21, "Eight Switches"], "c4-2": [22, "The Stopped Clock"], "c4-3": [22, "The Stopped Clock"], "c4-4": [22, "The Stopped Clock"], "c4-5": [23, "Patch"], "c4-6": [24, "Write the Book"], "boss:c4": [24, "Write the Book"],
  "c5-1": [25, "New Brain"], "c5-2": [25, "New Brain"], "c5-3": [25, "New Brain"], "c5-4": [25, "New Brain"], "c5-5": [26, "Whisper Net"], "c5-6": [26, "Whisper Net"], "boss:c5": [26, "Whisper Net"]
};
const NOVEL_PART = (n) => ["I", "I", "I", "I", "II", "II", "II", "II", "III", "III", "III", "III", "IV", "IV", "IV", "IV", "V", "V", "V", "V", "VI", "VI", "VI", "VI", "VII", "VII", "VII", "VII", "VIII", "VIII", "VIII", "VIII", "VIII"][n - 1];
// Where the novel actually uses a lesson: the chapter with a lesson block for it (bosses: the
// last chapter that uses that level). Falls back to the planned map above.
const novelChapter = (key) => {
  const CH = (EB.SFN && EB.SFN.CH) || [];
  const uses = (c, test) => c.blocks.some((b) => b.k === "lesson" && b.track === "code" && test(b.id));
  const boss = /^boss:(c\d)$/.exec(key);
  const hits = CH.filter((c) => uses(c, boss ? (id) => id.startsWith(boss[1] + "-") : (id) => id === key));
  if (!hits.length) { const m = NOVEL[key], c = m && EB.SFN && EB.SFN.byN && EB.SFN.byN[m[0]]; return c ? [c.n, c.title] : m; }
  const c = boss ? hits[hits.length - 1] : hits[0];
  return [c.n, c.title];
};
EB.codeNovelLine = (key) => {
  const m = novelChapter(key);
  if (!m) return "";
  const live = EB.SFN && EB.SFN.byN && EB.SFN.byN[m[0]];
  return live ? `<p>📖 <strong>In the novel:</strong> chapter ${m[0]}, <a href="#sparkfall/ch/${m[0]}">${EB.esc(m[1])}</a>. This is the code Juno writes there.</p>`
    : `<p>📖 <strong>In the novel:</strong> chapter ${m[0]}, "${EB.esc(m[1])}" (Part ${NOVEL_PART(m[0])}, still being written).</p>`;
};
EB.codeLinks = (projectId) => {
  if (!window.CTCore) return "";
  const hits = CTCore.forProject(projectId);
  if (!hits.length) return "";
  const p = EB.get("codeTrack", {});
  return `<div class="card"><p><b>💻 The code skills for this build</b></p><ul>${hits.map((h) => {
    const href = h.kind === "lesson" ? "#code/lesson/" + h.l.id : "#code/boss/" + h.lv.id;
    const done = h.kind === "lesson" ? CTCore.lessonDone(p, h.l.id) : CTCore.bossDone(p, h.lv);
    const name = h.kind === "lesson" ? h.l.title : h.lv.boss.title;
    return `<li>${done ? "✅" : "○"} <a href="${href}">${EB.esc(name)}</a> <small class="hint">(${EB.esc(h.lv.title.split(" · ")[0])}: ${EB.esc(h.why)})</small></li>`;
  }).join("")}</ul><p class="hint">Do these in Code the chips and you'll understand every line of this project's code.</p></div>`;
};
EB.codeForMission = (missionId) => {
  const m = SF_LINKS[missionId], f = m && window.CTCore && CTCore.find(m.lesson);
  if (!f) return "";
  const done = CTCore.lessonDone(EB.get("codeTrack", {}), m.lesson);
  return `<a class="card" href="#code/lesson/${m.lesson}"><small>💻 Code side quest</small><b>${EB.esc(f.l.title)}</b><span class="hint">${EB.esc(m.ask)}</span><span class="btn small${done ? " ghost" : ""}">${done ? "✅ Done. Open again" : "Open the lesson →"}</span></a>`;
};

// OHMI code review panel (Claude): what works, one question, one hint. Never the fix. Text is kept per task while the app is open.
const CT_REVIEW = {};
EB.codeReviewPanel = (key, task) => {
  const r = CT_REVIEW[key] || {}, on = EB.AI && EB.AI.available();
  return `<details class="ct-more ct-review" data-key="${EB.esc(key)}" data-task="${EB.esc(task)}"${r.out ? " open" : ""}><summary>🤖 Ask OHMI to review my code</summary>
    ${on ? `<p class="ct-small">Paste your whole sketch. OHMI says what works, asks one question about the most important problem, and gives one hint. It never writes the fix for you.</p>
      <textarea class="ct-rv-code" rows="8" spellcheck="false" placeholder="Paste your sketch.ino here">${EB.esc(r.code || "")}</textarea>
      <label class="ct-small">Explain it back (optional): in a sentence or two, how does your code work?</label>
      <textarea class="ct-rv-explain" rows="2" placeholder="e.g. loop() checks how long it's been since the last blink, and only then flips the LED">${EB.esc(r.explain || "")}</textarea>
      <div class="ct-row"><button type="button" class="btn ct-rv-go">Review my code</button></div>
      <div class="ct-rv-out">${r.out || ""}</div>`
    : `<p class="ct-small">Code review uses Claude. Turn the AI on first: add your key in the scanner's AI identify section. Everything else here works without it.</p>`}</details>`;
};
EB.bindCodeReview = (el) => {
  if (el.dataset.rvBound) return;
  el.dataset.rvBound = "1";
  el.addEventListener("input", (e) => {
    const box = e.target.closest(".ct-review"); if (!box) return;
    const r = CT_REVIEW[box.dataset.key] || (CT_REVIEW[box.dataset.key] = {});
    if (e.target.classList.contains("ct-rv-code")) r.code = e.target.value;
    if (e.target.classList.contains("ct-rv-explain")) r.explain = e.target.value;
  });
  el.addEventListener("click", async (e) => {
    const b = e.target.closest(".ct-rv-go"); if (!b) return;
    const box = b.closest(".ct-review"), out = box.querySelector(".ct-rv-out");
    const code = box.querySelector(".ct-rv-code").value.trim(), explain = box.querySelector(".ct-rv-explain").value.trim();
    if (code.length < 20) { out.innerHTML = `<p class="ct-result bad">Paste your whole sketch first.</p>`; return; }
    b.disabled = true; out.innerHTML = `<p class="ct-small">OHMI is reading your code…</p>`;
    const r = CT_REVIEW[box.dataset.key] || (CT_REVIEW[box.dataset.key] = {});
    try { r.out = `<div class="ai">${EB.AI.md(await EB.AI.review(code, box.dataset.task, explain))}</div>`; EB.addXP(5, "Code reviewed"); }
    catch (err) { r.out = `<p class="ct-result bad">${EB.AI.errorText(err)}</p>`; }
    out.innerHTML = r.out; b.disabled = false;
  });
};

EB.screen("code", function (root) {
  const { esc } = EB, C = window.CTCore;
  const host = {
    getProgress: () => EB.get("codeTrack", {}),
    setProgress: (p) => EB.set("codeTrack", p),
    buildHref: (id) => (window.BUILDS && BUILDS[id]) ? "#build/" + encodeURIComponent(id) : EB.CONFIG.SITE_URL + "build-" + id + ".html",
    xp: (n, why) => EB.addXP(n, why),
    extraWrap: (id) => {
      const m = Object.entries(SF_LINKS).find(([, v]) => v.lesson === id);
      return EB.codeNovelLine(id) + (m ? `<p>⚡ <strong>Story mission:</strong> ${esc(m[1].story)} <a href="#sparkfall/m/${m[0]}">Open the mission</a></p>` : "");
    },
    review: (key, task) => EB.codeReviewPanel(key, task),
    extraBoss: (lv) => EB.codeNovelLine("boss:" + lv.id),
    afterBoss: (lv) => { const i = C.all().indexOf(lv), nx = C.all()[i + 1]; return nx ? `Level ${esc(nx.title)} is open.` : "More levels are on the way."; }
  };
  const COMING = [
    ["🏗️", "C6 · Bigger code", "Classes, multiple files, PlatformIO with Wokwi, git and debugging."],
    ["🚀", "C7 · Pro firmware", "Interrupts, FreeRTOS, deep sleep, Bluetooth LE, over-the-air updates."]
  ];

  function home() {
    const p = host.getProgress(), nx = C.next(p), c = C.counts(p);
    root.innerHTML = `<h1>💻 Code the chips</h1>
      <p class="lead">Program Arduino and ESP32 boards properly, one small idea at a time. Every lesson runs in Wokwi first: no board or parts needed.</p>
      ${EB.meter(c.done, c.total, { segments: Math.min(32, c.total) })}<p class="hint sb-mono">${c.done} of ${c.total} lessons and boss challenges</p>
      ${nx ? `<a class="card nextstep" href="#code/${nx.kind === "lesson" ? "lesson/" + nx.l.id : "boss/" + nx.lv.id}"><small>${c.done ? "Carry on" : "Start here"}</small><b>${esc(nx.kind === "lesson" ? nx.l.title : nx.lv.boss.title)}</b><span class="hint">${esc(nx.lv.icon + " " + nx.lv.title)}</span><span class="btn">${c.done ? "Continue →" : "Start →"}</span></a>` : `<p class="card">🏆 Every level so far is done. More are on the way.</p>`}
      ${c.done ? `<div class="card"><p><b>🧠 Keep it sharp</b></p><div class="row"><a class="btn ghost" href="#check/drill">🖨️ What does this print? (daily drill)</a><a class="btn ghost" href="#check/code">🔁 Review code you've learned</a></div><p class="hint">The drill uses only what you've finished. The review brings back questions and bug hunts just before you'd forget them.</p></div>` : ""}
      <div class="ct-levels">${C.all().map((lv) => `<section class="card ct-level"><h3>${esc(lv.icon + " " + lv.title)}</h3><p class="hint">${esc(lv.blurb)}</p>
        <ul class="ct-items">${lv.lessons.map((l, k) => {
          const open = C.unlocked(p, l.id), d = C.lessonDone(p, l.id), s = C.stepsDone(p, l.id);
          const inner = `<span class="st">${d ? "✅" : open ? (s ? "◐" : "○") : "🔒"}</span><span>${k + 1}. ${esc(l.title)}</span><small>${s}/${C.N}</small>`;
          return `<li>${open ? `<a href="#code/lesson/${l.id}">${inner}</a>` : `<span class="ct-lock">${inner}</span>`}</li>`;
        }).join("")}
        <li>${C.bossUnlocked(p, lv) ? `<a href="#code/boss/${lv.id}">` : `<span class="ct-lock">`}<span class="st">${C.bossDone(p, lv) ? "🏆" : C.bossUnlocked(p, lv) ? "👾" : "🔒"}</span><span>${esc(lv.boss.title)}</span><small>boss</small>${C.bossUnlocked(p, lv) ? "</a>" : "</span>"}</li></ul></section>`).join("")}
        ${COMING.map(([ic, t, b]) => `<section class="card ct-level"><h3>${ic} ${t} <small>· coming next</small></h3><p class="hint">${b}</p></section>`).join("")}</div>
      <p class="hint">New to Wokwi itself? The first three steps of <a href="#tutorials/wokwi">the Wokwi tutorial</a> show you around.</p>`;
  }

  function order() {
    const o = [];
    C.all().forEach((lv) => { lv.lessons.forEach((l) => o.push("lesson/" + l.id)); o.push("boss/" + lv.id); });
    return o;
  }
  function view(kind, id) {
    const p = host.getProgress();
    const ok = kind === "lesson" ? C.unlocked(p, id) : C.bossUnlocked(p, C.all().find((x) => x.id === id) || { lessons: [{ id: "?" }] });
    if (!ok) { EB.toast("Finish the lesson before it first"); location.hash = "code"; return; }
    const o = order(), i = o.indexOf(kind + "/" + id);
    root.innerHTML = `<a class="btn small ghost" href="#code">← Code the chips</a><div id="ct-view"></div>
      <div class="stepbar">${i > 0 ? `<a class="btn small ghost" href="#code/${o[i - 1]}">← Back</a>` : `<a class="btn small ghost" href="#code">← Levels</a>`}
        <span class="sb-n">${i + 1} / ${o.length}</span><div class="sb-r" id="ct-fwd"></div></div>`;
    const fwd = () => {
      const q = host.getProgress(), el = root.querySelector("#ct-fwd"); if (!el) return;
      const nxt = o[i + 1], [k2, id2] = nxt ? nxt.split("/") : [];
      const can = nxt && (k2 === "lesson" ? C.unlocked(q, id2) : C.bossUnlocked(q, C.all().find((x) => x.id === id2)));
      el.innerHTML = can ? `<a class="btn" href="#code/${nxt}">Next →</a>` : nxt ? `<span class="hint">Finish this to unlock the next</span>` : "";
    };
    host.onChange = fwd;
    const v = root.querySelector("#ct-view");
    EB.bindCodeReview(v);
    if (kind === "lesson") C.lesson(v, id, host); else C.boss(v, id, host);
    fwd();
  }

  function show() {
    const bits = location.hash.slice(1).split("/");
    if ((bits[1] === "lesson" || bits[1] === "boss") && bits[2]) view(bits[1], bits[2]); else home();
  }
  EB.onShow("code", show);
  show();
});
