// Sparkbench core: storage, XP, levels, badges, routing and small helpers.
window.EB = (function () {
  const P = "ebench.";
  const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(P + k)); return v == null ? d : v; } catch (e) { return d; } };
  const set = (k, v) => localStorage.setItem(P + k, JSON.stringify(v));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Levels ----------
  // Each level needs a little more XP than the last: level n starts at 50 * n * (n - 1).
  const TITLES = ["Spark", "Tinkerer", "Wire Wrangler", "Breadboarder", "Fixer", "Circuit Smith",
    "Board Designer", "Engineer", "Senior Engineer", "Chief Engineer", "Bench Legend"];
  const levelStart = (n) => 50 * n * (n - 1);
  function levelOf(xp) {
    let n = 1;
    while (xp >= levelStart(n + 1)) n++;
    return { n, title: TITLES[Math.min(n - 1, TITLES.length - 1)], from: levelStart(n), to: levelStart(n + 1) };
  }

  // ---------- Badges ----------
  // test(s) gets the stats object; badges are checked whenever a stat or XP changes.
  const BADGES = [
    { id: "first-scan", icon: "📷", name: "First look", how: "Scan or decode your first resistor", test: (s) => s.scans >= 1 },
    { id: "colour-reader", icon: "🌈", name: "Colour reader", how: "Decode 10 resistors in the scanner", test: (s) => s.scans >= 10 },
    { id: "code-cracker", icon: "🔢", name: "Code cracker", how: "Decode an SMD or capacitor code", test: (s) => s.codes >= 1 },
    { id: "field-guide", icon: "🔍", name: "Field naturalist", how: "Read 8 part field guide cards", test: (s) => (s.cards || []).length >= 8 },
    { id: "ai-eyes", icon: "🤖", name: "Second opinion", how: "Ask the AI to identify a part", test: (s) => s.ai >= 1 },
    { id: "streak-5", icon: "🎯", name: "Band master", how: "Get 5 colour trainer answers right in a row", test: (s) => s.bestStreak >= 5 },
    { id: "streak-15", icon: "🏅", name: "Colour savant", how: "Get 15 right in a row", test: (s) => s.bestStreak >= 15 },
    { id: "first-light", icon: "💡", name: "First light", how: "Light an LED safely in the sandbox", test: (s) => s.lit >= 1 },
    { id: "magic-smoke", icon: "💨", name: "Magic smoke", how: "Blow up an LED in the sandbox (we all do it once)", test: (s) => s.blown >= 1 },
    { id: "short", icon: "⚠️", name: "Sparks fly", how: "Make (and spot) a short circuit", test: (s) => s.shorts >= 1 },
    { id: "divider", icon: "➗", name: "Divide and rule", how: "Measure a voltage between two points with the meter", test: (s) => s.probes >= 1 },
    { id: "fault-1", icon: "🩺", name: "Fault finder", how: "Diagnose your first broken circuit", test: (s) => s.faults >= 1 },
    { id: "sharp-eye", icon: "👁️", name: "Sharp eye", how: "Diagnose a fault using 2 probes or fewer", test: (s) => s.sharp >= 1 },
    { id: "clinic-chief", icon: "🏥", name: "Clinic chief", how: "Fix every case in the fault clinic", test: (s) => s.clinicAll },
    { id: "scope-1", icon: "📈", name: "Scope whisperer", how: "Pass a scope challenge", test: (s) => s.scope >= 1 },
    { id: "scope-5", icon: "📡", name: "Waveform wizard", how: "Pass 5 scope challenges", test: (s) => s.scope >= 5 },
    { id: "built-1", icon: "🛠️", name: "Maker", how: "Mark a pathway project as built", test: (s) => s.built >= 1 },
    { id: "stage-1", icon: "⚡", name: "Foundations done", how: "Build every Step 1 project", test: (s) => s.stage1 },
    { id: "streak-3", icon: "🔥", name: "Three-day spark", how: "Use the app on 3 days in a row", test: (s) => s.dayStreak >= 3 },
    { id: "streak-7", icon: "🌟", name: "Week of sparks", how: "Use the app on 7 days in a row", test: (s) => s.dayStreak >= 7 },
    { id: "learn-1", icon: "📘", name: "First lesson", how: "Master your first lesson in Learn", test: (s) => s.learnMastered >= 1 },
    { id: "learn-zero", icon: "🌱", name: "Out of zero", how: "Master every lesson in the Zero tier", test: (s) => (s.tiersDone || []).includes("zero") },
    { id: "learn-basics", icon: "⚡", name: "Ohm's apprentice", how: "Master every Basics lesson", test: (s) => (s.tiersDone || []).includes("basics") },
    { id: "learn-10", icon: "📚", name: "Ten down", how: "Master 10 lessons", test: (s) => s.learnMastered >= 10 },
    { id: "learn-deg", icon: "🎓", name: "Degree level", how: "Master a degree-level lesson", test: (s) => s.degMastered >= 1 },
    { id: "learn-deg10", icon: "🧑‍🔬", name: "Undergraduate", how: "Master 10 degree-level lessons", test: (s) => s.degMastered >= 10 },
    { id: "learn-hero", icon: "🦸", name: "Zero to hero", how: "Master every lesson in the course", test: (s) => s.hero },
    { id: "mix-10", icon: "🎲", name: "Perfect ten", how: "Get 10/10 in mixed practice", test: (s) => s.perfectMix >= 1 },
    { id: "board", icon: "✏️", name: "Show your working", how: "Open the whiteboard", test: (s) => s.boardUses >= 1 },
    { id: "level-5", icon: "🚀", name: "Level 5", how: "Reach level 5", test: (s) => levelOf(get("xp", 0)).n >= 5 }
  ];

  function stats() { return get("stats", {}); }
  function bump(k, n) {
    const s = stats();
    s[k] = (s[k] || 0) + (n == null ? 1 : n);
    set("stats", s);
    checkBadges();
    return s[k];
  }
  function setStat(k, v) { const s = stats(); s[k] = v; set("stats", s); checkBadges(); }

  function checkBadges() {
    const have = get("badges", {});
    const s = stats();
    s.dayStreak = dayStreak();
    for (const b of BADGES) {
      if (!have[b.id] && b.test(s)) {
        have[b.id] = new Date().toISOString().slice(0, 10);
        set("badges", have);
        toast(`${b.icon} Badge earned: <b>${esc(b.name)}</b>`, "badge");
        addXP(25, null, true);
      }
    }
  }

  function addXP(n, why, quiet) {
    if (!n) return;
    const before = levelOf(get("xp", 0)).n;
    const xp = get("xp", 0) + n;
    set("xp", xp);
    if (why && !quiet) toast(`+${n} XP · ${esc(why)}`);
    const after = levelOf(xp);
    if (after.n > before) toast(`⬆️ Level ${after.n}: <b>${after.title}</b>`, "badge");
    renderBar();
    if (!quiet) checkBadges();
  }

  // ---------- Daily streak ----------
  const today = () => new Date().toISOString().slice(0, 10);
  function markDay() {
    const days = get("days", []);
    if (!days.includes(today())) { days.push(today()); set("days", days.slice(-60)); addXP(10, "Daily visit"); }
  }
  function dayStreak() {
    const days = new Set(get("days", []));
    let n = 0; const d = new Date();
    while (days.has(d.toISOString().slice(0, 10))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  // ---------- Toasts ----------
  function toast(html, kind) {
    let box = $("#toasts");
    if (!box) { box = document.createElement("div"); box.id = "toasts"; document.body.appendChild(box); }
    const t = document.createElement("div");
    t.className = "toast " + (kind || "");
    t.innerHTML = html;
    box.appendChild(t);
    setTimeout(() => t.classList.add("out"), kind === "badge" ? 3500 : 2200);
    setTimeout(() => t.remove(), kind === "badge" ? 4000 : 2700);
  }

  function renderBar() {
    const xp = get("xp", 0), L = levelOf(xp);
    const el = $("#xpbar");
    if (!el) return;
    el.innerHTML = `<span class="lvl">Lv ${L.n}</span><span class="bar"><i style="width:${Math.round(100 * (xp - L.from) / (L.to - L.from))}%"></i></span><span class="xpn">${xp} XP</span>`;
  }

  // ---------- Routing ----------
  const screens = {};
  function screen(name, init) { screens[name] = { init, ready: false }; }
  function route() {
    const name = (location.hash.slice(1) || "home").split("/")[0];
    const s = screens[name] ? name : "home";
    $$(".screen").forEach((el) => el.hidden = el.id !== "s-" + s);
    $$(".tabs a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + s));
    const sc = screens[s];
    if (sc && !sc.ready) { sc.ready = true; sc.init($("#s-" + s)); }
    if (sc && sc.show) sc.show();
    window.scrollTo(0, 0);
  }
  function onShow(name, fn) { screens[name].show = fn; }

  function start() {
    window.addEventListener("hashchange", route);
    markDay();
    renderBar();
    checkBadges();
    route();
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(() => {});
    }
  }

  return { get, set, $, $$, esc, levelOf, BADGES, stats, bump, setStat, addXP, toast, screen, onShow, start, dayStreak, renderBar };
})();
