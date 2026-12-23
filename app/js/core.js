// Sparkbench core: storage, XP, levels, badges, routing and small helpers.
window.EB = (function () {
  // ---------- Config ----------
  const CONFIG = Object.freeze({
    VERSION: "1.20.0",
    SITE_URL: "https://quorrauk.github.io/electronics-roadmap/",
    // Set this to your deployed AI proxy (see server/ai-proxy) to turn on AI identify
    // for everyone without shipping an API key. Empty = learners can paste their own key.
    AI_PROXY_URL: "",
    STORAGE_SCHEMA: 2
  });
  // Where the app is running: "desktop" (Tauri), "android" (Tauri mobile) or "web".
  const PLATFORM = window.__TAURI_INTERNALS__ ? (/android/i.test(navigator.userAgent) ? "android" : "desktop") : "web";

  // ---------- Storage and profiles ----------
  // Everything lives in localStorage on this device only. Each learner profile has its
  // own space ("ebench.p.<id>.<key>"); a few keys belong to the device as a whole.
  const P = "ebench.";
  const DEVICE_KEYS = new Set(["key", "profiles", "profile", "schema"]);
  const raw = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  let PROFILE = raw(P + "profile") || "main";
  const fullKey = (k) => DEVICE_KEYS.has(k) ? P + k : P + "p." + PROFILE + "." + k;
  const get = (k, d) => { const v = raw(fullKey(k)); return v == null ? d : v; };
  const set = (k, v) => { try { localStorage.setItem(fullKey(k), JSON.stringify(v)); } catch (e) { toast("Couldn't save: storage is full."); } };
  const del = (k) => localStorage.removeItem(fullKey(k));
  const keysOf = (prefix) => { const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(prefix)) ks.push(k); } return ks; };

  // Upgrade saved data when its shape changes between versions.
  function migrate() {
    const v = raw(P + "schema") || 0;
    if (v < 2) {
      // v1 kept one learner's data directly under "ebench."; move it into the first profile.
      for (const k of keysOf(P)) {
        const rest = k.slice(P.length);
        if (DEVICE_KEYS.has(rest) || rest.startsWith("p.")) continue;
        localStorage.setItem(P + "p.main." + rest, localStorage.getItem(k));
        localStorage.removeItem(k);
      }
    }
    if (!Array.isArray(raw(P + "profiles")) || !raw(P + "profiles").length) {
      localStorage.setItem(P + "profiles", JSON.stringify([{ id: "main", name: "Me", avatar: "🧑‍🔧" }]));
    }
    const ps = raw(P + "profiles");
    if (!ps.some((p) => p.id === PROFILE)) { PROFILE = ps[0].id; localStorage.setItem(P + "profile", JSON.stringify(PROFILE)); }
    localStorage.setItem(P + "schema", JSON.stringify(CONFIG.STORAGE_SCHEMA));
  }
  const profiles = () => raw(P + "profiles") || [];
  const profile = () => profiles().find((p) => p.id === PROFILE) || { id: PROFILE, name: "Me", avatar: "🧑‍🔧" };
  function saveProfiles(list) { localStorage.setItem(P + "profiles", JSON.stringify(list)); }
  function addProfile(name, avatar) {
    const id = "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    saveProfiles([...profiles(), { id, name: String(name).slice(0, 24) || "Learner", avatar: avatar || "🙂" }]);
    return id;
  }
  function updateProfile(id, patch) { saveProfiles(profiles().map((p) => p.id === id ? { ...p, ...patch, name: String(patch.name ?? p.name).slice(0, 24) } : p)); }
  function switchProfile(id) { if (!profiles().some((p) => p.id === id)) return; localStorage.setItem(P + "profile", JSON.stringify(id)); location.hash = "#home"; location.reload(); }
  function removeProfile(id) {
    if (id === PROFILE || profiles().length < 2) return false;
    keysOf(P + "p." + id + ".").forEach((k) => localStorage.removeItem(k));
    saveProfiles(profiles().filter((p) => p.id !== id));
    return true;
  }
  // Peek at another profile's XP without switching (for the profile list).
  const xpOf = (id) => raw(P + "p." + id + ".xp") || 0;

  migrate(); // run as soon as the app loads, before any screen reads its data

  // Backups hold one profile's progress. The API key is never included.
  function exportData() {
    const out = { app: "sparkbench", version: CONFIG.VERSION, schema: CONFIG.STORAGE_SCHEMA, exported: new Date().toISOString(), profile: profile().name, data: {} };
    const pre = P + "p." + PROFILE + ".";
    for (const k of keysOf(pre)) out.data[k.slice(pre.length)] = localStorage.getItem(k);
    return out;
  }
  function importData(obj) {
    if (!obj || obj.app !== "sparkbench" || typeof obj.data !== "object" || !obj.data) throw new Error("That isn't a Sparkbench backup file.");
    if (obj.schema > CONFIG.STORAGE_SCHEMA) throw new Error("That backup is from a newer version of the app. Update first.");
    for (let [k, v] of Object.entries(obj.data)) {
      if (k.startsWith(P)) k = k.slice(P.length);          // version 1 backups used full keys
      if (!/^[a-zA-Z][\w-]{0,40}$/.test(k) || DEVICE_KEYS.has(k) || typeof v !== "string" || v.length > 2e6) continue;
      try { JSON.parse(v); localStorage.setItem(P + "p." + PROFILE + "." + k, v); } catch (e) { /* skip anything that isn't valid JSON */ }
    }
  }
  // Deletes the current profile's progress.
  function deleteAll() { keysOf(P + "p." + PROFILE + ".").forEach((k) => localStorage.removeItem(k)); }
  // Links out of the app open in the system browser.
  function openExternal(url) {
    if (!/^https:\/\//.test(url)) return;
    const op = window.__TAURI__ && window.__TAURI__.opener;
    const fail = () => { if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {}); toast("Couldn't open your browser. The link is copied: paste it into your browser."); };
    if (op && op.openUrl) Promise.resolve().then(() => op.openUrl(url)).catch(fail);
    else if (!window.open(url, "_blank", "noopener")) fail();
  }
  const guideUrl = (id) => CONFIG.SITE_URL + "guide.html?p=" + encodeURIComponent(id);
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
    { id: "learn-1", icon: "📘", name: "First lesson", how: "Finish your first lesson in the guide", test: (s) => s.learnMastered >= 1 },
    { id: "learn-zero", icon: "🌱", name: "Out of zero", how: "Master every lesson in the Zero tier", test: (s) => (s.tiersDone || []).includes("zero") },
    { id: "learn-basics", icon: "⚡", name: "Ohm's apprentice", how: "Master every Basics lesson", test: (s) => (s.tiersDone || []).includes("basics") },
    { id: "learn-10", icon: "📚", name: "Ten down", how: "Master 10 lessons", test: (s) => s.learnMastered >= 10 },
    { id: "learn-deg", icon: "🎓", name: "Degree level", how: "Master a degree-level lesson", test: (s) => s.degMastered >= 1 },
    { id: "learn-deg10", icon: "🧑‍🔬", name: "Undergraduate", how: "Master 10 degree-level lessons", test: (s) => s.degMastered >= 10 },
    { id: "deg-unit", icon: "📐", name: "Fresher", how: "Finish a unit of the degree syllabus", test: (s) => s.degUnits >= 1 },
    { id: "learn-hero", icon: "🦸", name: "Zero to hero", how: "Finish every lesson in the guide", test: (s) => s.hero },
    { id: "sim-5", icon: "🖥️", name: "Simulator pilot", how: "Finish 5 Tinkercad or Wokwi steps", test: (s) => s.simSteps >= 5 },
    { id: "sim-all", icon: "🛰️", name: "Tool master", how: "Finish every Tinkercad and Wokwi step", test: (s) => s.simSteps >= 27 },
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
    // No repeats, and at most three at once, so toasts never bury what's on screen.
    if ([...box.children].some((x) => x.innerHTML === html && !x.classList.contains("out"))) return;
    while (box.children.length >= 3) box.firstElementChild.remove();
    const t = document.createElement("div");
    t.className = "toast " + (kind || "");
    t.innerHTML = html;
    box.appendChild(t);
    setTimeout(() => t.classList.add("out"), kind === "badge" ? 3500 : 2200);
    setTimeout(() => t.remove(), kind === "badge" ? 4000 : 2700);
  }

  // Segmented level meter. Cyan fills the first part, orange the rest, so a glance shows how full the level is.
  function meter(value, max, opts) {
    opts = opts || {};
    const segments = Math.max(4, Math.min(32, opts.segments || 16));
    const splitAt = opts.splitAt == null ? Math.round(segments * 0.4) : opts.splitAt;
    const hi = Math.max(+max || 0, 0);
    const v = Math.max(0, +value || 0);
    const activeCount = hi <= 0 ? 0 : Math.round((Math.min(v, hi) / hi) * segments);
    let segs = "";
    for (let i = 0; i < segments; i++) {
      const tone = i < activeCount ? (i < splitAt ? " is-on-cyan" : " is-on-orange") : "";
      segs += `<span class="sb-meter__seg${tone}"></span>`;
    }
    const shown = hi <= 0 ? 0 : Math.min(v, hi);
    return `<span class="sb-meter" role="meter" aria-valuemin="0" aria-valuemax="${hi}" aria-valuenow="${shown}">${segs}</span>`;
  }

  function renderBar() {
    const xp = get("xp", 0), L = levelOf(xp);
    const el = $("#xpbar");
    if (!el) return;
    el.innerHTML = `<span class="lvl sb-mono">Lv ${L.n}</span>${meter(xp - L.from, Math.max(1, L.to - L.from), { segments: 10 })}<span class="xpn sb-mono">${xp} XP</span>`;
  }

  // ---------- Routing ----------
  const screens = {};
  function screen(name, init) { screens[name] = { init, ready: false }; }
  function route() {
    const name = (location.hash.slice(1) || "home").split("/")[0];
    const s = screens[name] ? name : "home";
    $$(".screen").forEach((el) => el.hidden = el.id !== "s-" + s);
    $$(".tabs a").forEach((a) => {
      const on = a.getAttribute("href") === "#" + s;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    document.documentElement.dataset.route = s;
    const sc = screens[s];
    if (sc && !sc.ready) { sc.ready = true; sc.init($("#s-" + s)); }
    if (sc && sc.show) sc.show();
    window.scrollTo(0, 0);
  }
  function onShow(name, fn) { screens[name].show = fn; }
  // Set a screen up without showing it, so other screens can use what it provides (e.g. the guide's steps).
  function ensure(name) { const sc = screens[name], el = $("#s-" + name); if (sc && !sc.ready && el) { sc.ready = true; sc.init(el); } }

  function start() {
    migrate();
    document.documentElement.dataset.platform = PLATFORM;
    const who = $("#who"); if (who) { const pr = profile(); who.textContent = pr.avatar; who.title = pr.name; }
    // Never let one broken screen take the whole app down; tell the learner instead.
    window.addEventListener("error", (e) => toast("Something went wrong: " + esc(e.message || "error")));
    window.addEventListener("unhandledrejection", (e) => toast("Something went wrong: " + esc((e.reason && e.reason.message) || "error")));
    document.addEventListener("click", (e) => {
      // Links to other websites (in steps and guides too) open in the browser, never inside the app.
      const a = e.target.closest && e.target.closest("a[href]");
      if (a && (a.hasAttribute("data-ext") || (/^https:\/\//.test(a.href) && new URL(a.href).origin !== location.origin))) { e.preventDefault(); openExternal(a.href); return; }
      // "Copy" buttons on code in the Tinkercad and Wokwi steps.
      const c = e.target.closest && e.target.closest("button.copy");
      if (c) {
        const pre = c.parentElement.querySelector("pre");
        if (pre && navigator.clipboard) navigator.clipboard.writeText(pre.innerText).then(() => toast("Copied"), () => toast("Couldn't copy: select the code and copy it instead"));
      }
    });
    window.addEventListener("hashchange", route);
    markDay();
    renderBar();
    checkBadges();
    route();
    if (PLATFORM === "web" && "serviceWorker" in navigator && location.protocol === "https:") {
      navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(() => {});
    }
  }

  return { CONFIG, PLATFORM, guideUrl, openExternal, exportData, importData, deleteAll, profiles, profile, addProfile, updateProfile, switchProfile, removeProfile, xpOf, del, migrate, get, set, $, $$, esc, levelOf, BADGES, stats, bump, setStat, addXP, toast, screen, onShow, ensure, start, dayStreak, renderBar, meter };
})();
