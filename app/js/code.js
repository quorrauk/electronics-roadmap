// Code the chips: the microcontroller coding track. Lessons are drawn by js/code-core.js (shared with the website's code.html).
// Routes: #code (levels), #code/lesson/<id>, #code/boss/<level id>. Strict order: each lesson opens when the one before is done.
// Sparkfall missions that a coding lesson turns into a smarter gadget. Shown on the mission's debrief, and on the lesson.
const SF_LINKS = {
  wake: { lesson: "c0-1", story: "OHMI's core wakes with a blink: that's setup() and loop().", ask: "OHMI's core is awake. Next, give it a heartbeat in code: setup() once, loop() forever." },
  torch: { lesson: "c1-1", story: "Juno's wrist torch, switched by a pin instead of a wire.", ask: "Your torch has a switch. Put a microcontroller pin in charge of it instead." },
  beacon: { lesson: "c0-4", story: "Kestrel's beacon flashes a pattern so it can't be mistaken for a street light.", ask: "Kestrel says a steady light looks like a street lamp. Make the beacon flash a pattern with a for loop." },
  wings: { lesson: "c2-2", story: "Kestrel's wing lights: steady red and green, white strobe, all at once.", ask: "Real planes strobe the tail light while the wing lights stay on. That needs several timers at once." }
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

EB.screen("code", function (root) {
  const { esc } = EB, C = window.CTCore;
  const host = {
    getProgress: () => EB.get("codeTrack", {}),
    setProgress: (p) => EB.set("codeTrack", p),
    buildHref: (id) => (window.BUILDS && BUILDS[id]) ? "#build/" + encodeURIComponent(id) : EB.CONFIG.SITE_URL + "build-" + id + ".html",
    xp: (n, why) => EB.addXP(n, why),
    extraWrap: (id) => {
      const m = Object.entries(SF_LINKS).find(([, v]) => v.lesson === id);
      return m ? `<p>⚡ <strong>In Sparkfall:</strong> ${esc(m[1].story)} <a href="#sparkfall/m/${m[0]}">Open the mission</a></p>` : "";
    },
    afterBoss: (lv) => { const i = C.all().indexOf(lv), nx = C.all()[i + 1]; return nx ? `Level ${esc(nx.title)} is open.` : "More levels are on the way."; }
  };
  const COMING = [
    ["🧩", "C3 · Talking to parts", "Libraries, servos, NeoPixels, I²C screens and sensors, SPI displays, sound modules."],
    ["📄", "C4 · Read a datasheet, drive a new chip", "Registers, bits and masks, and your own driver for a chip you've never used."],
    ["📡", "C5 · ESP32 and wireless", "Your XIAO ESP32-S3: Wi-Fi, a phone page for a prop, ESP-NOW, Bluetooth."],
    ["🏗️", "C6 · Bigger code", "Classes, multiple files, PlatformIO with Wokwi, git and debugging."],
    ["🚀", "C7 · Pro firmware", "Interrupts, FreeRTOS, deep sleep, over-the-air updates."]
  ];

  function home() {
    const p = host.getProgress(), nx = C.next(p), c = C.counts(p);
    root.innerHTML = `<h1>💻 Code the chips</h1>
      <p class="lead">Program Arduino and ESP32 boards properly, one small idea at a time. Every lesson runs in Wokwi first: no board or parts needed.</p>
      ${EB.meter(c.done, c.total, { segments: 21 })}<p class="hint sb-mono">${c.done} of ${c.total} lessons and boss challenges</p>
      ${nx ? `<a class="card nextstep" href="#code/${nx.kind === "lesson" ? "lesson/" + nx.l.id : "boss/" + nx.lv.id}"><small>${c.done ? "Carry on" : "Start here"}</small><b>${esc(nx.kind === "lesson" ? nx.l.title : nx.lv.boss.title)}</b><span class="hint">${esc(nx.lv.icon + " " + nx.lv.title)}</span><span class="btn">${c.done ? "Continue →" : "Start →"}</span></a>` : `<p class="card">🏆 Every level so far is done. More are on the way.</p>`}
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
