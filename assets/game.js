// XP, levels, unlocks and colour themes. Works on every page, using only what this
// browser has saved, so it needs no account. Also registers the offline app (PWA).
window.Game = (function () {
  const P = "electronics-roadmap-";
  const get = (k, d) => { try { const v = localStorage.getItem(P + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => localStorage.setItem(P + k, JSON.stringify(v));

  // How much each thing is worth.
  const XP = { build: 100, step: 10, quiz: 5, log: 25, fault: 20 };

  // Level L needs 50 × L × (L − 1) XP in total: 100 to reach level 2, then 200 more, 300 more...
  const need = (L) => 50 * L * (L - 1);
  const levelOf = (xp) => { let L = 1; while (xp >= need(L + 1)) L++; return L; };

  const TITLES = [[1, "Spark"], [3, "Tinkerer"], [5, "Circuit Wrangler"], [8, "Firmware Mage"], [12, "Board Smith"], [16, "Armour Tech"], [20, "Mega Hero"]];
  const titleOf = (L) => TITLES.filter((t) => L >= t[0]).pop()[1];

  const THEMES = [
    { id: "arc", name: "Arc blue", level: 1, accent: "#4fd1ff", accent2: "#ffb547", glow: "#12304a" },
    { id: "ember", name: "Ember", level: 3, accent: "#ff8a3d", accent2: "#ffd166", glow: "#3a1f10" },
    { id: "goth", name: "Goth violet", level: 5, accent: "#b38cff", accent2: "#ff4d8d", glow: "#25143d" },
    { id: "toxic", name: "Toxic green", level: 7, accent: "#7dff6b", accent2: "#d7ff3d", glow: "#143318" },
    { id: "sunset", name: "Fursona sunset", level: 9, accent: "#ff7ab6", accent2: "#ffc15e", glow: "#3d1530" },
    { id: "gold", name: "Hot-rod armour", level: 12, accent: "#ffcc4d", accent2: "#ff5a4d", glow: "#3a2a0c" },
    { id: "holo", name: "Hologram", level: 15, accent: "#5effe3", accent2: "#ff6bff", glow: "#0f3438" }
  ];
  const UNLOCKS = [
    { level: 6, icon: "🦸", name: "Mega hero builds", how: "The design-it-yourself projects at the end of Zero to mega hero" },
    { level: 10, icon: "🧠", name: "Hard daily challenges", how: "Two-step circuit maths in the daily challenge" }
  ].concat(THEMES.filter((t) => t.level > 1).map((t) => ({ level: t.level, icon: "🎨", name: t.name + " theme", how: "A new colour scheme for the whole site" })))
    .sort((a, b) => a.level - b.level);

  function dailyStreak(daily) {
    const day = (d) => d.toISOString().slice(0, 10);
    const d = new Date();
    if (!daily[day(d)]) d.setDate(d.getDate() - 1); // today not played yet: the streak can still run from yesterday
    let n = 0;
    while (daily[day(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function state() {
    let steps = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(P + "steps-")) steps += (get(k.slice(P.length), []) || []).length;
    }
    const built = get("done", []).length, quiz = get("quiz", []).length;
    const daily = get("daily", {}), log = get("log", []), faults = get("faults", []), parts = get("parts", []);
    const dailyXp = Object.values(daily).reduce((a, b) => a + (b || 0), 0);
    const xp = built * XP.build + steps * XP.step + quiz * XP.quiz + log.length * XP.log + faults.length * XP.fault + dailyXp;
    const level = levelOf(xp);
    return { xp, level, title: titleOf(level), into: xp - need(level), span: need(level + 1) - need(level), next: need(level + 1),
      built, steps, quiz, log: log.length, faults: faults.length, parts: parts.length, daily, dailyDays: Object.keys(daily).length, streak: dailyStreak(daily) };
  }

  function toast(html) {
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = html;
    document.body.appendChild(t);
    setTimeout(() => t.classList.add("show"), 20);
    setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 400); }, 2400);
  }
  let queue = 0;
  const say = (html) => { setTimeout(() => toast(html), queue * 2600); queue++; setTimeout(() => queue--, 2600); };

  // Compare with what we showed last time, and celebrate any gain.
  function check(quiet) {
    const s = state();
    const last = get("xp-last", null);
    set("xp-last", { xp: s.xp, level: s.level });
    renderChips();
    applyLocks();
    if (quiet || last === null) return s;
    if (s.xp > last.xp) say(`✨ <strong>+${s.xp - last.xp} XP</strong> · Level ${s.level}`);
    if (s.level > last.level) {
      say(`⬆️ <strong>Level ${s.level}: ${s.title}</strong>!`);
      UNLOCKS.filter((u) => u.level > last.level && u.level <= s.level).forEach((u) => say(`${u.icon} Unlocked: <strong>${u.name}</strong>`));
    }
    return s;
  }

  // Colour themes: saved choice, used only if unlocked.
  function applyTheme() {
    const id = get("theme", "arc");
    const t = THEMES.find((x) => x.id === id) || THEMES[0];
    const r = document.documentElement.style;
    r.setProperty("--accent", t.accent);
    r.setProperty("--accent-2", t.accent2);
    r.setProperty("--glow", t.glow);
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = "#161a1f";
  }
  function setTheme(id) {
    const t = THEMES.find((x) => x.id === id);
    if (!t || state().level < t.level) return false;
    set("theme", id); applyTheme(); return true;
  }

  // Anything with data-unlock="N" is covered until Level N. "Peek anyway" lifts the cover.
  function applyLocks() {
    const L = state().level;
    document.querySelectorAll("[data-unlock]").forEach((el) => {
      const n = +el.dataset.unlock;
      const locked = L < n && !sessionStorage.getItem("peek-" + n);
      el.classList.toggle("locked", locked);
      let cover = el.querySelector(":scope > .lock-cover");
      if (locked && !cover) {
        cover = document.createElement("div");
        cover.className = "lock-cover";
        cover.innerHTML = `<div class="lock-box">🔒 <strong>${el.dataset.unlockName || "Locked"}</strong> unlock at <strong>Level ${n}</strong>.<br>You're Level ${L}. Earn XP by ticking steps, finishing builds and doing the daily challenge.<br><a href="hq.html">🎮 Open Player HQ</a> · <button type="button" class="btn ghost peek">Peek anyway</button></div>`;
        cover.querySelector(".peek").onclick = () => { sessionStorage.setItem("peek-" + n, "1"); applyLocks(); };
        el.prepend(cover);
      } else if (!locked && cover) cover.remove();
    });
  }

  function chipHtml(s) {
    const pct = Math.round(100 * s.into / s.span);
    return `<a class="xp-chip" href="hq.html" title="${s.xp} XP · ${s.next - s.xp} to Level ${s.level + 1}">🎮 Lv ${s.level} · ${s.title}<span class="xp-bar"><span style="width:${pct}%"></span></span>${s.xp} XP${s.streak ? ` · 🔥${s.streak}` : ""}</a>`;
  }
  function renderChips() {
    const s = state();
    let el = document.getElementById("xp-chip");
    if (!el) {
      const meta = document.querySelector(".guide-head .meta");
      if (!meta) return;
      el = document.createElement("div");
      el.id = "xp-chip";
      meta.after(el);
    }
    el.innerHTML = chipHtml(s);
  }

  // On a build page, show which Code the chips lessons teach its code (data/code-links.js, made by tools/exact/codetrack.py).
  function codeLinks() {
    const m = location.pathname.match(/build-([\w-]+)\.html$/);
    if (!m) return;
    const sc = document.createElement("script");
    sc.src = "data/code-links.js";
    sc.onload = () => {
      const hits = (window.CODE_LINKS || {})[m[1]];
      const at = document.querySelector("main .howto") || document.querySelector("main h1");
      if (!hits || !at || document.getElementById("code-links")) return;
      let p = {}; try { p = JSON.parse(localStorage.getItem("electronics-roadmap-code-track")) || {}; } catch (e) { p = {}; }
      const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
      const sec = document.createElement("section");
      sec.className = "card howto"; sec.id = "code-links";
      sec.innerHTML = `<h2>💻 Learn the code first</h2><p class="muted">These <a href="code.html">Code the chips</a> lessons teach the code in this build, one idea at a time, all in Wokwi.</p><ul>${hits.map((h) => {
        const done = h.k === "lesson" ? (p[h.id] || 0) >= 7 : !!p["boss:" + h.id];
        return `<li>${done ? "✅" : "○"} <a href="code.html#${h.k === "lesson" ? "lesson" : "boss"}/${esc(h.id)}">${esc(h.t)}</a> <span class="muted">(${esc(h.lv)}: ${esc(h.why)})</span></li>`;
      }).join("")}</ul>`;
      at.after(sec);
    };
    document.head.appendChild(sc);
  }

  function init() {
    applyTheme();
    check();
    codeLinks();
    // Ticks and quiz answers are saved on click/change; look a moment later.
    let t;
    const later = () => { clearTimeout(t); t = setTimeout(() => check(), 150); };
    document.addEventListener("change", later);
    document.addEventListener("click", later);
    window.addEventListener("storage", later);
    if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  applyTheme();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();

  return { XP, THEMES, UNLOCKS, state, check, toast: say, setTheme, need, get, set, levelOf };
})();
