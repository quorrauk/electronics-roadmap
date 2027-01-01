// Quality of life: look and feel (theme, text size, easy-read, read aloud), resume,
// search, keyboard shortcuts, bookmarks, the step notebook, pop-out whiteboard,
// backup and moving to another device, update check, offline notice, the Wokwi
// wiring checker, weekly recap, "find it at home" tasks and teach mode.
(function () {
  const { $, $$, esc } = EB;
  const today = () => new Date().toISOString().slice(0, 10);
  const daysAgo = (d) => Math.floor((Date.now() - new Date(d + "T12:00:00").getTime()) / 864e5);
  const html = document.documentElement;
  const POPOUT = location.hash === "#wb";
  if (POPOUT) html.classList.add("popout");

  // ---------- Look and feel ----------
  EB.prefs = () => Object.assign({ theme: "dark", size: "m", easy: false, rate: 1 }, EB.get("prefs", {}));
  EB.setPref = (k, v) => { const p = EB.prefs(); p[k] = v; EB.set("prefs", p); applyPrefs(); };
  function applyPrefs() {
    const p = EB.prefs();
    const light = p.theme === "light" || (p.theme === "system" && matchMedia("(prefers-color-scheme: light)").matches);
    html.dataset.theme = light ? "light" : "dark";
    html.dataset.size = p.size;
    html.classList.toggle("easyread", !!p.easy);
    const mc = $('meta[name="theme-color"]'); if (mc) mc.content = light ? "#f4f1ea" : "#161a1f";
  }
  EB.applyPrefs = applyPrefs;
  applyPrefs();

  // ---------- Read aloud ----------
  const canSpeak = "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";
  let speaking = false;
  function screenText() {
    const sel = String(window.getSelection ? window.getSelection() : "").trim();
    if (sel) return sel;
    const sc = EB.Board && EB.Board.isOpen() ? null : $(".screen:not([hidden])");
    if (!sc) return "";
    const c = sc.cloneNode(true);
    $$("button, input, textarea, select, svg, canvas, .row.crumbs, script, style, [hidden], details:not([open]) > :not(summary)", c).forEach((x) => x.remove());
    return c.innerText.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, " ").replace(/\s+\n/g, "\n").trim();
  }
  EB.sayToggle = function () {
    if (!canSpeak) return;
    // In the novel, 🔊 is the cast reading (unless some text is selected).
    if (!speaking && EB.sfListen && EB.sfListen.here() && !String(getSelection()).trim()) { EB.sfListen.toggle(); return; }
    if (EB.sfListen && EB.sfListen.mode !== "off") EB.sfListen.stop();
    if (speaking) { speechSynthesis.cancel(); speaking = false; sayBtn(); return; }
    const text = screenText(); if (!text) return;
    const parts = text.match(/[^.!?\n]+[.!?\n]*/g) || [text];
    const voices = speechSynthesis.getVoices(), v = voices.find((x) => /en-GB/i.test(x.lang)) || voices.find((x) => /^en/i.test(x.lang));
    speechSynthesis.cancel(); speaking = true; sayBtn();
    parts.slice(0, 200).forEach((t, i) => {
      const u = new SpeechSynthesisUtterance(t.trim()); if (v) u.voice = v; u.lang = v ? v.lang : "en-GB"; u.rate = EB.prefs().rate || 1;
      if (i === Math.min(parts.length, 200) - 1) u.onend = () => { speaking = false; sayBtn(); };
      speechSynthesis.speak(u);
    });
    EB.bump("readAloud");
  };
  function sayBtn() { const b = $("#hdr-say"); if (b) { b.textContent = speaking ? "⏹" : "🔊"; b.title = speaking ? "Stop reading" : "Read aloud (r)"; } }

  // ---------- Resume where you left off ----------
  const STEP_RE = /^#(learn\/(?!$|start$|mix$|shop|cert|review$)[^/]+.*|howto\/.+|workshop|encyclopedia|datasheet|symbols|solder|briefs|challenges|wiring|hunt)$/;
  function pageTitle() { const h = $(".screen:not([hidden]) h1"); return h ? h.textContent.trim() : ""; }
  function remember() {
    const h = location.hash;
    if (!STEP_RE.test(h)) return;
    const title = pageTitle(); if (!title) return;
    EB.set("resume", { hash: h, title, at: new Date().toISOString() });
    if (/^#learn\//.test(h)) EB.set("lastStep", title);
  }

  // ---------- Bookmarks ----------
  const NO_STAR = /^#?(home|search|bookmarks|settings|profiles|badges|notebook|teach|recap|wb)?$/;
  const marks = () => EB.get("bookmarks", []);
  const isMarked = (h) => marks().some((b) => b.hash === h);
  EB.toggleBookmark = function (h) {
    h = h || location.hash;
    if (NO_STAR.test(h.split("/")[0])) return;
    let m = marks();
    if (m.some((b) => b.hash === h)) { m = m.filter((b) => b.hash !== h); EB.toast("Bookmark removed"); }
    else { m.unshift({ hash: h, title: pageTitle() || h, at: today() }); EB.toast("⭐ Bookmarked"); EB.bump("bookmarks"); }
    EB.set("bookmarks", m.slice(0, 200)); starBtn();
  };
  function starBtn() {
    const b = $("#hdr-star"); if (!b) return;
    const h = location.hash || "#home";
    b.hidden = NO_STAR.test(h.split("/")[0]);
    b.textContent = isMarked(h) ? "★" : "☆";
    b.classList.toggle("on", isMarked(h));
  }
  document.addEventListener("click", (e) => {
    const f = e.target.closest && e.target.closest("[data-fstar]");
    if (!f) return;
    const s = new Set(EB.get("fstars", [])), k = f.dataset.fstar;
    if (s.has(k)) s.delete(k); else s.add(k);
    EB.set("fstars", [...s]); f.textContent = s.has(k) ? "★" : "☆";
    if (EB.Board && EB.Board.refresh) setTimeout(EB.Board.refresh, 0);
    if (location.hash === "#bookmarks") showBookmarks();
  });
  let showBookmarks = () => {};
  EB.screen("bookmarks", function (root) {
    showBookmarks = () => {
      const m = marks(), stars = EB.get("fstars", []);
      const refs = (EB.Board ? EB.Board.REF : []).filter((r) => stars.includes(r[1]));
      root.innerHTML = `<h1>⭐ Bookmarks</h1><p class="lead">Tap ☆ at the top of any step, how-to or tool to save it here. Star formulas in the whiteboard's 📖 Formulas.</p>
        <h2>Pages</h2>${m.length ? `<div class="list">${m.map((b) => `<div class="card bm"><a href="${esc(b.hash)}"><b>${esc(b.title)}</b></a><small class="hint">${esc(b.at)}</small><button class="btn small ghost" data-unmark="${esc(b.hash)}" aria-label="Remove">✕</button></div>`).join("")}</div>` : `<p class="hint">Nothing yet.</p>`}
        <h2>Formulas</h2>${refs.length ? refs.map((r) => `<div class="formula"><button class="fstar" data-fstar="${esc(r[1])}">★</button><b>${esc(r[1])}</b><small>${esc(r[2])}</small></div>`).join("") : `<p class="hint">No starred formulas yet.</p>`}`;
      $$("[data-unmark]", root).forEach((b) => b.onclick = () => { EB.set("bookmarks", marks().filter((x) => x.hash !== b.dataset.unmark)); showBookmarks(); });
    };
    EB.onShow("bookmarks", showBookmarks);
  });

  // ---------- Notebook ----------
  const notes = () => EB.get("notes", {});
  const noteKey = () => (location.hash === "#wb" ? (EB.get("resume", {}).hash || "#home") : location.hash || "#home");
  const picHtml = (k, pics, del) => (pics || []).length ? `<div class="nb-pics">${pics.map((p, i) => `<figure><a href="${p.img}" target="_blank" rel="noopener" data-nbpic><img src="${p.img}" alt="Picture in your notes"></a>${del ? `<button class="btn small ghost" data-delpic="${esc(k)}|${i}" aria-label="Remove picture">✕</button>` : ""}</figure>`).join("")}</div>` : "";
  EB.notesHtml = function () {
    const k = noteKey(), n = notes()[k] || {};
    return `<details class="card notebook"${n.text || (n.boards || []).length || (n.pics || []).length ? " open" : ""}><summary>📓 My notes for this step</summary>
      <textarea data-note="${esc(k)}" rows="3" maxlength="4000" placeholder="Anything worth remembering: values you used, what went wrong, what you'd change… Paste a screenshot here too (Ctrl+V).">${esc(n.text || "")}</textarea>
      ${picHtml(k, n.pics, true)}
      <label class="btn small ghost nb-addpic">📷 Add a picture<input type="file" accept="image/*" data-notepic="${esc(k)}" hidden></label>
      ${(n.boards || []).map((b, i) => `<div class="nb-board">${b.img ? `<img src="${b.img}" alt="Whiteboard working">` : ""}${(b.calc || []).length ? `<pre>${esc(b.calc.join("\n"))}</pre>` : ""}<small class="hint">${esc(b.at)}</small></div>`).join("")}
      <p class="hint">Saved automatically. Paste, drop or add pictures (screenshots, photos of your build). Use 📓 Save in the whiteboard to keep your working here too. <a href="#notebook">All notes</a></p></details>`;
  };
  // Pictures are shrunk (longest side 1200 px, JPEG) so lots of them fit in the app's storage.
  const PIC_MAX = 8;
  function shrink(file) {
    return new Promise((ok, bad) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const sc = Math.min(1, 1200 / Math.max(im.naturalWidth, im.naturalHeight));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(im.naturalWidth * sc)); c.height = Math.max(1, Math.round(im.naturalHeight * sc));
        const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", 0.8));
      };
      im.onerror = () => { URL.revokeObjectURL(url); bad(new Error("That file isn't a picture I can read.")); };
      im.src = url;
    });
  }
  function refreshNotes(k) {
    $$(".notebook").forEach((d) => { const t = d.querySelector("textarea[data-note]"); if (t && t.dataset.note === k) { const w = document.createElement("div"); w.innerHTML = EB.notesHtml(); const nd = w.firstElementChild; nd.open = true; d.replaceWith(nd); } });
    if (location.hash === "#notebook" && EB.renderNotebook) EB.renderNotebook();
  }
  EB.notePic = async function (k, files) {
    const imgs = [...files].filter((f) => /^image\//.test(f.type)); if (!imgs.length) return;
    let added = 0;
    for (const f of imgs) {
      let img; try { img = await shrink(f); } catch (e) { EB.toast(esc(e.message)); continue; }
      const all = notes(), n = all[k] || { text: "", boards: [] };
      n.pics = n.pics || [];
      if (n.pics.length >= PIC_MAX) { EB.toast(`Up to ${PIC_MAX} pictures per step. Remove one to add another.`); break; }
      n.pics.push({ img, at: today() }); n.title = n.title || pageTitle() || "General notes"; n.at = today(); all[k] = n;
      EB.set("notes", all);
      if (((notes()[k] || {}).pics || []).length !== n.pics.length) break; // storage full (set() already said so)
      added++;
    }
    if (added) { EB.toast(added > 1 ? `📷 ${added} pictures added to your notes` : "📷 Picture added to your notes"); EB.bump("notebook"); }
    refreshNotes(k);
  };
  document.addEventListener("change", (e) => { const t = e.target; if (t.matches && t.matches("input[data-notepic]") && t.files.length) { EB.notePic(t.dataset.notepic, t.files); t.value = ""; } });
  document.addEventListener("paste", (e) => {
    const t = e.target; if (!t.matches || !t.matches("textarea[data-note]")) return;
    const files = [...(e.clipboardData ? e.clipboardData.items : [])].filter((i) => i.kind === "file" && /^image\//.test(i.type)).map((i) => i.getAsFile());
    if (files.length) { e.preventDefault(); EB.notePic(t.dataset.note, files); }
  });
  document.addEventListener("dragover", (e) => { if (e.target.closest && e.target.closest(".notebook")) e.preventDefault(); });
  document.addEventListener("drop", (e) => {
    const d = e.target.closest && e.target.closest(".notebook"); if (!d || !e.dataTransfer || !e.dataTransfer.files.length) return;
    e.preventDefault(); const t = d.querySelector("textarea[data-note]"); if (t) EB.notePic(t.dataset.note, e.dataTransfer.files);
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-delpic]"); if (!b) return;
    const [k, i] = [b.dataset.delpic.slice(0, b.dataset.delpic.lastIndexOf("|")), +b.dataset.delpic.split("|").pop()];
    const all = notes(), n = all[k]; if (!n || !n.pics) return;
    n.pics.splice(i, 1);
    if (!n.text && !(n.boards || []).length && !n.pics.length) delete all[k];
    EB.set("notes", all); refreshNotes(k);
  });
  // Open a picture full size inside the app instead of a new window.
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("[data-nbpic]"); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    const v = document.createElement("div"); v.className = "nb-view"; v.innerHTML = `<img src="${a.getAttribute("href")}" alt="Picture from your notes"><button class="btn small" aria-label="Close">✕ Close</button>`;
    v.onclick = () => v.remove(); document.body.appendChild(v);
  }, true);
  let noteTimer = 0;
  document.addEventListener("input", (e) => {
    const t = e.target; if (!t.matches || !t.matches("textarea[data-note]")) return;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => {
      const all = notes(), k = t.dataset.note, n = all[k] || { boards: [] };
      n.text = t.value.slice(0, 4000); n.title = n.title || pageTitle(); n.at = today();
      if (!n.text && !(n.boards || []).length && !(n.pics || []).length) delete all[k]; else all[k] = n;
      EB.set("notes", all);
    }, 400);
  });
  EB.notebookAdd = function (entry) {
    if (!entry.img && !(entry.calc || []).length) { EB.toast("Draw or calculate something first"); return; }
    const all = notes(), k = noteKey();
    const n = all[k] || { text: "", boards: [] };
    n.title = n.title || (location.hash === "#wb" ? EB.get("resume", {}).title : pageTitle()) || "General notes";
    n.boards = (n.boards || []).concat([{ img: entry.img, calc: entry.calc, at: today() }]).slice(-5);
    n.at = today(); all[k] = n; EB.set("notes", all);
    EB.toast(`📓 Saved to your notes for “${esc(n.title)}”`);
    EB.bump("notebook");
  };
  EB.screen("notebook", function (root) {
    function render() {
      EB.renderNotebook = render;
      const all = Object.entries(notes()).sort((a, b) => (a[1].at < b[1].at ? 1 : -1));
      root.innerHTML = `<h1>📓 Notebook</h1><p class="lead">Your notes, pictures and whiteboard working, kept with the step they belong to.</p>
        ${all.length ? all.map(([k, n]) => `<div class="card nb"><h3><a href="${esc(k)}">${esc(n.title || k)}</a> <small>${esc(n.at || "")}</small></h3>
          ${n.text ? `<p class="nb-text">${esc(n.text).replace(/\n/g, "<br>")}</p>` : ""}
          ${picHtml(k, n.pics, false)}
          ${(n.boards || []).map((b) => `<div class="nb-board">${b.img ? `<img src="${b.img}" alt="Whiteboard working">` : ""}${(b.calc || []).length ? `<pre>${esc(b.calc.join("\n"))}</pre>` : ""}</div>`).join("")}
          <button class="btn small ghost" data-delnote="${esc(k)}">🗑 Delete</button></div>`).join("") : `<p class="hint">No notes yet. Every guide step has a 📓 notes box, and the whiteboard has a 📓 Save button.</p>`}`;
      $$("[data-delnote]", root).forEach((b) => b.onclick = () => { const a = notes(); delete a[b.dataset.delnote]; EB.set("notes", a); render(); });
    }
    EB.onShow("notebook", render);
  });

  // ---------- Pop-out whiteboard ----------
  EB.popBoard = function () {
    const T = window.__TAURI__;
    if (T && T.webviewWindow && T.webviewWindow.WebviewWindow) {
      try { new T.webviewWindow.WebviewWindow("board", { url: "index.html#wb", title: "Sparkbench whiteboard", width: 820, height: 760 }); return; } catch (e) { /* fall through */ }
    }
    const w = window.open(location.pathname + "#wb", "sparkbench-board", "popup,width=820,height=760");
    if (!w) EB.toast("Your browser blocked the pop-out window. Allow pop-ups for this page.");
  };
  // Keep the two windows in step: the board, notes and stars are shared through storage.
  window.addEventListener("storage", (e) => {
    if (!e.key) return;
    if (/\.board$/.test(e.key) && EB.Board) EB.Board.reload();
    if (/\.fstars$/.test(e.key) && EB.Board && EB.Board.refresh) EB.Board.refresh();
  });

  // ---------- Search ----------
  function searchIndex() {
    EB.ensure("learn"); EB.ensure("workshop");
    const R = window.ROADMAP || { projects: [] }, out = [];
    (EB.guideSteps ? EB.guideSteps() : []).forEach((s) => out.push({ t: s.title, d: `${s.kind} · ${s.tier}`, x: s.text, h: "#learn/" + s.route, i: s.icon, k: "Guide step" }));
    (EB.HOWTO || []).forEach((h) => out.push({ t: h.title, d: "How do I…?", x: (h.steps || []).join(" ") + " " + (h.formula || "") + " " + (h.example || ""), h: "#howto/" + h.id, i: h.icon || "🛟", k: "How-to" }));
    (EB.GLOSSARY || []).forEach((g) => out.push({ t: g[0], d: g[1], x: g[1], h: g[2] ? "#learn/" + g[2] : null, i: "💬", k: "Word" }));
    (EB.ENCYCLOPEDIA || []).forEach((p) => out.push({ t: p.name, d: p.what, x: [p.pins, p.uses, p.mistake].join(" "), h: "#encyclopedia", i: "📚", k: "Part" }));
    (EB.Board ? EB.Board.REF : []).forEach((r) => out.push({ t: r[1], d: r[2], x: r[0], h: null, f: r[0], i: "📐", k: "Formula" }));
    (R.projects || []).forEach((p) => out.push({ t: p.title, d: p.summary || "", x: (p.parts || []).join(" ") + " " + (p.tags || []).join(" "), h: "#paths", i: "🔧", k: "Project" }));
    (EB.BRIEFS || []).forEach((b) => out.push({ t: b.title, d: b.brief, x: b.parts.join(" "), h: "#briefs", i: "📝", k: "Design brief" }));
    HUNT.forEach((h) => out.push({ t: h.title, d: h.task, x: h.q || "", h: "#hunt", i: "🏠", k: "Find it at home" }));
    (EB.BOOK ? EB.BOOK.EX : []).forEach((e) => out.push({ t: `Experiment ${e.n}: ${e.t}`, d: e.short, x: EB.BOOK.title + " book " + e.parts.map(([k]) => EB.BOOK.PARTS[k].n).join(" "), h: "#book/" + e.n, i: "📗", k: "Book" }));
    out.push({ t: "Learning check", d: "Predictions, reviews, stage quizzes and a redo without the worked example", x: "learning check predictions reviews quiz redo", h: "#check", i: "✅", k: "Check" });
    return out;
  }
  EB.search = function (q) {
    const words = q.toLowerCase().split(/\s+/).filter((w) => w.length > 1 || /\d/.test(w));
    if (!words.length) return [];
    return searchIndex().map((r) => {
      const t = r.t.toLowerCase(), all = (r.t + " " + r.d + " " + r.x).toLowerCase();
      if (!words.every((w) => all.includes(w))) return null;
      return [words.reduce((a, w) => a + (t.includes(w) ? (t.startsWith(w) ? 6 : 4) : 1), 0) + (r.k === "Guide step" ? 1 : 0), r];
    }).filter(Boolean).sort((a, b) => b[0] - a[0]).slice(0, 40).map((x) => x[1]);
  };
  EB.screen("search", function (root) {
    let q = "";
    function results() {
      const res = EB.search(q), box = $("#sr-out");
      box.innerHTML = !q.trim() ? `<p class="hint">Try: “resistor bands”, “battery”, “PWM”, “capacitor”, “Ohm”.</p>`
        : res.length ? res.map((r) => `<${r.h ? `a href="${esc(r.h)}"` : "div"} class="card sr"${r.f ? ` data-formula="${esc(r.f)}"` : ""}><span class="sr-i">${r.i}</span><span><b>${esc(r.t)}</b><small>${esc(r.k)}${r.d && r.k !== "Formula" ? " · " + esc(r.d.slice(0, 110)) : ""}</small>${r.k === "Formula" ? `<small class="fx">${esc(r.d)}</small>` : ""}</span></${r.h ? "a" : "div"}>`).join("")
        : `<p class="hint">Nothing found for “${esc(q)}”. Try a shorter word.</p>`;
      $$("[data-formula]", box).forEach((d) => d.onclick = () => EB.Board.open("ref"));
    }
    EB.onShow("search", () => {
      root.innerHTML = `<h1>🔎 Search</h1><input id="sr-q" type="search" placeholder="Search steps, parts, formulas and words…" autocomplete="off" value="${esc(q)}"><div id="sr-out"></div>`;
      const inp = $("#sr-q"); inp.oninput = () => { q = inp.value; results(); }; results();
      setTimeout(() => inp.focus(), 30);
    });
  });

  // ---------- Keyboard shortcuts ----------
  const KEYS = [["/", "Search"], ["n", "Next step"], ["b", "Back"], ["h", "Home"], ["g", "Guide"], ["w", "Whiteboard"], ["s", "Bookmark this page"], ["r", "Read aloud"], ["?", "Show these shortcuts"], ["Esc", "Close the whiteboard or a pop-up"]];
  function showKeys() {
    let o = $("#keys-pop");
    if (o) { o.remove(); return; }
    o = document.createElement("div"); o.id = "keys-pop"; o.className = "card pop"; o.setAttribute("role", "dialog");
    o.innerHTML = `<h3>⌨️ Keyboard shortcuts</h3><table>${KEYS.map(([k, d]) => `<tr><td><kbd>${esc(k)}</kbd></td><td>${esc(d)}</td></tr>`).join("")}</table><button class="btn small" id="keys-x">Close</button>`;
    document.body.appendChild(o); $("#keys-x").onclick = () => o.remove();
  }
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (e.key === "Escape") { const k = $("#keys-pop"); if (k) { k.remove(); return; } const g = $("#gl-pop"); if (g && !g.hidden) { g.hidden = true; return; } if (EB.Board && EB.Board.isOpen()) EB.Board.close(); return; }
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (POPOUT) return;
    const go = (h) => { location.hash = h; e.preventDefault(); };
    switch (e.key) {
      case "/": go("search"); break;
      case "h": go("home"); break;
      case "g": go("learn"); break;
      case "b": history.back(); break;
      case "w": if (EB.Board.isOpen()) EB.Board.close(); else EB.Board.open(); e.preventDefault(); break;
      case "s": EB.toggleBookmark(); break;
      case "r": EB.sayToggle(); break;
      case "?": showKeys(); break;
      case "n": {
        const nx = $$(".screen:not([hidden]) a.btn").find((a) => /^Next step/.test(a.textContent));
        if (nx) nx.click(); else { const g = EB.guideNext && EB.guideNext(); if (g) go("learn/" + g.route); }
        break;
      }
    }
  });

  // ---------- Backup, and moving to another device ----------
  const P = "ebench.";
  EB.exportAll = function () {
    const out = { app: "sparkbench", kind: "all", version: EB.CONFIG.VERSION, schema: EB.CONFIG.STORAGE_SCHEMA, exported: new Date().toISOString(), profiles: EB.profiles(), data: {} };
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(P + "p.")) out.data[k.slice(P.length)] = localStorage.getItem(k); }
    return out;
  };
  EB.importAny = function (obj) {
    if (!obj || obj.app !== "sparkbench") throw new Error("That isn't a Sparkbench backup.");
    if (obj.kind !== "all") { EB.importData(obj); return "profile"; }
    if (obj.schema > EB.CONFIG.STORAGE_SCHEMA) throw new Error("That backup is from a newer version of the app. Update first.");
    if (!Array.isArray(obj.profiles) || typeof obj.data !== "object") throw new Error("That backup looks damaged.");
    const have = EB.profiles(), ids = new Set(have.map((p) => p.id));
    const add = obj.profiles.filter((p) => p && /^[\w-]{1,40}$/.test(p.id) && !ids.has(p.id)).map((p) => ({ id: p.id, name: String(p.name || "Learner").slice(0, 30), avatar: String(p.avatar || "🙂").slice(0, 8) }));
    const ok = new Set(have.map((p) => p.id).concat(add.map((p) => p.id)));
    for (const [k, v] of Object.entries(obj.data)) {
      const m = k.match(/^p\.([\w-]{1,40})\.([a-zA-Z][\w-]{0,40})$/);
      if (!m || !ok.has(m[1]) || typeof v !== "string" || v.length > 2e6) continue;
      try { JSON.parse(v); localStorage.setItem(P + k, v); } catch (e) { /* skip */ }
    }
    if (add.length) localStorage.setItem(P + "profiles", JSON.stringify(have.concat(add)));
    return "all";
  };
  async function pack(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let out = bytes, z = "0";
    if (typeof CompressionStream === "function") { out = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer()); z = "1"; }
    let s = ""; for (let i = 0; i < out.length; i += 0x8000) s += String.fromCharCode.apply(null, out.subarray(i, i + 0x8000));
    return "SPARK" + z + ":" + btoa(s);
  }
  async function unpack(code) {
    const m = String(code).trim().match(/^SPARK([01]):([A-Za-z0-9+/=\s]+)$/);
    if (!m) throw new Error("That isn't a Sparkbench transfer code.");
    const bin = atob(m[2].replace(/\s+/g, "")), bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const raw = m[1] === "1" ? new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()) : bytes;
    return JSON.parse(new TextDecoder().decode(raw));
  }
  EB.packCode = pack; EB.unpackCode = unpack;
  const download = (name, text, type) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  EB.backupCardHtml = () => `<div class="card"><h3>💾 Back up everyone, or move to another device</h3>
      <p class="hint">Last full backup: ${esc(EB.get("lastBackup", "never"))}. A full backup holds every profile on this device.</p>
      <div class="row"><button class="btn" id="bk-all">⬇️ Back up all profiles</button><label class="btn ghost">⬆️ Restore a backup<input type="file" accept="application/json,.json" id="bk-in" hidden></label></div>
      <h4>Move to your phone or another PC</h4><p class="hint">Make a transfer code here, copy it (or email it to yourself), then paste it into Settings on the other device. It holds every profile's progress, never your API key.</p>
      <div class="row"><button class="btn ghost" id="bk-code">🔁 Make a transfer code</button></div>
      <textarea id="bk-text" rows="3" placeholder="Paste a transfer code from your other device here"></textarea>
      <div class="row"><button class="btn small ghost" id="bk-copy" hidden>📋 Copy code</button><button class="btn small" id="bk-load">Load this code</button></div><div id="bk-out"></div></div>`;
  EB.wireBackup = function (root, after) {
    const out = (m, ok) => { $("#bk-out", root).innerHTML = `<p class="${ok ? "ok" : "warn"}">${esc(m)}</p>`; };
    $("#bk-all", root).onclick = () => { download(`sparkbench-all-profiles-${today()}.json`, JSON.stringify(EB.exportAll()), "application/json"); EB.set("lastBackup", today()); EB.toast("Backup saved"); };
    $("#bk-in", root).onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { if (f.size > 8e6) throw new Error("That file is too big to be a backup."); const k = EB.importAny(JSON.parse(await f.text())); out(k === "all" ? "Restored every profile in the backup." : "Restored this profile's progress.", true); after && after(); }
      catch (err) { out(err.message || "Couldn't read that file."); }
      e.target.value = "";
    };
    $("#bk-code", root).onclick = async () => { const t = $("#bk-text", root); t.value = await pack(EB.exportAll()); t.select(); $("#bk-copy", root).hidden = false; EB.set("lastBackup", today()); out("Code made. Copy it and paste it on your other device.", true); };
    $("#bk-copy", root).onclick = () => { const t = $("#bk-text", root); if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(() => EB.toast("Copied"), () => { t.select(); EB.toast("Select the code and copy it"); }); };
    $("#bk-load", root).onclick = async () => {
      try { const v = $("#bk-text", root).value; if (v.length > 6e6) throw new Error("That code is too long."); EB.importAny(await unpack(v)); out("Progress loaded on this device.", true); EB.renderBar(); after && after(); }
      catch (err) { out(err.message || "That code didn't work. Copy the whole thing."); }
    };
  };

  // ---------- Update check ----------
  const RELEASES = "https://api.github.com/repos/quorrauk/electronics-roadmap/releases/latest";
  const newer = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
  const APK = (j) => ((j.assets || []).map((a) => String(a.browser_download_url)).find((u) => /^https:\/\/github\.com\/quorrauk\/electronics-roadmap\/releases\/download\/[^?#]+\.apk$/.test(u))) || "";
  EB.checkUpdate = async function (manual) {
    if (EB.PLATFORM === "web") return { web: true };
    if (!manual && EB.get("updateChecked", "") === today()) return EB.get("updateInfo", null);
    EB.set("updateChecked", today());
    const r = await fetch(RELEASES, { headers: { accept: "application/vnd.github+json" } });
    if (r.status === 404) return { none: true };
    if (!r.ok) throw new Error("Couldn't check for updates (" + r.status + ")");
    const j = await r.json(), v = String(j.tag_name || "").replace(/^[^\d]*/, "");
    const info = { version: v, apk: APK(j), url: /^https:\/\/github\.com\/quorrauk\/electronics-roadmap\/releases\//.test(j.html_url) ? j.html_url : "https://github.com/quorrauk/electronics-roadmap/releases", newer: !!v && newer(v, EB.CONFIG.VERSION) };
    // The Android app is added to a release a little after the PC one, so wait until it is there.
    if (EB.PLATFORM === "android") { if (info.apk) info.url = info.apk; else info.newer = false; }
    EB.set("updateInfo", info);
    if (info.newer && !manual) EB.toast(`⬆️ Sparkbench ${esc(v)} is out. Press Update in Settings.`, "badge");
    return info;
  };
  // Desktop builds that include the updater can download and install the update themselves.
  const updater = () => EB.PLATFORM === "desktop" && window.__TAURI__ && window.__TAURI__.updater;
  EB.updateCardHtml = () => `<div class="card" id="up-card"><h3>⬆️ Updates</h3><p id="up-out" class="hint">${EB.PLATFORM === "web" ? "The web version updates itself whenever you're online." : `You have version ${esc(EB.CONFIG.VERSION)}. The app checks once a day.`}</p>${EB.PLATFORM === "web" ? "" : `<button class="btn small" id="up-go">${updater() ? "⬆️ Update" : "Check now"}</button><div class="xpbig" id="up-bar" hidden><i style="width:0%"></i></div>`}</div>`;
  EB.wireUpdate = function (root) {
    const b = $("#up-go", root); if (!b) return;
    const out = (h) => { $("#up-out", root).innerHTML = h; };
    const show = (info) => {
      if (!info) return;
      if (info.newer && updater()) { out(`Version ${esc(info.version)} is ready. Press <b>Update</b> and the app downloads it, installs it and restarts. Your progress stays as it is.`); return; }
      out(info.newer ? `Version ${esc(info.version)} is ready. <a href="${esc(info.url)}" data-ext><b>Download the update</b></a>, ${EB.PLATFORM === "android" ? "open it when it has downloaded" : "run it"}, and your progress stays as it is.` : info.none ? "No releases published yet." : `You're up to date (${esc(EB.CONFIG.VERSION)}).`);
    };
    show(EB.get("updateInfo", null));
    async function autoUpdate() {
      out("Checking for updates…");
      const up = await updater().check();
      if (!up) { out(`You're up to date (${esc(EB.CONFIG.VERSION)}).`); EB.set("updateInfo", { version: EB.CONFIG.VERSION, newer: false }); return; }
      const bar = $("#up-bar", root), fill = bar.firstElementChild;
      let total = 0, got = 0;
      bar.hidden = false;
      out(`Downloading version ${esc(up.version)}…`);
      await up.downloadAndInstall((ev) => {
        if (ev.event === "Started") total = ev.data.contentLength || 0;
        else if (ev.event === "Progress") { got += ev.data.chunkLength; if (total) fill.style.width = Math.min(100, Math.round(100 * got / total)) + "%"; }
        else if (ev.event === "Finished") { fill.style.width = "100%"; out("Installing. The app will restart in a moment…"); }
      });
      out("Restarting…");
      const pr = window.__TAURI__.process;
      if (pr && pr.relaunch) await pr.relaunch();
    }
    b.onclick = async () => {
      b.disabled = true;
      try {
        if (updater()) await autoUpdate();
        else show(await EB.checkUpdate(true));
      } catch (e) {
        // The updater can fail if there's no signed update yet, or no internet. Fall back to the download link.
        try { const info = await EB.checkUpdate(true); if (info && info.newer) { out(`Couldn't install it automatically (${esc(String(e && e.message || e))}). <a href="${esc(info.url)}" data-ext><b>Download version ${esc(info.version)}</b></a> and run it instead.`); } else show(info); }
        catch (e2) { out(esc(String(e && e.message || e))); }
      }
      b.disabled = false;
    };
  };

  // ---------- Offline ----------
  function onlineState() { html.classList.toggle("offline", !navigator.onLine); }
  window.addEventListener("offline", () => { onlineState(); EB.toast("📴 You're offline. Everything works except Tinkercad, Wokwi and the AI."); });
  window.addEventListener("online", () => { onlineState(); EB.toast("Back online"); });
  onlineState();
  EB.offlineCardHtml = () => `<div class="card"><h3>📴 Offline</h3><p class="hint" id="off-out">${EB.PLATFORM === "web" ? "Checking…" : "Everything in the app is built in, so it works without internet."} Tinkercad, Wokwi and the AI always need internet.</p></div>`;
  EB.wireOffline = async function (root) {
    const o = $("#off-out", root); if (!o || EB.PLATFORM !== "web") return;
    let ready = false;
    try { ready = "caches" in window && (await caches.keys()).some((k) => /^sparkbench/.test(k)); } catch (e) { /* no caches */ }
    o.innerHTML = (ready ? "✅ Saved for offline use: the app works without internet." : "Open the app once while online (from the website, over https) and it's saved for offline use.") + " Tinkercad, Wokwi and the AI always need internet.";
  };

  // ---------- Look-and-feel settings card ----------
  EB.lookCardHtml = function () {
    const p = EB.prefs(), seg = (k, opts) => `<div class="row seg">${opts.map(([v, l]) => `<button data-pref="${k}" data-v="${v}"${String(p[k]) === v ? ' class="on"' : ""}>${l}</button>`).join("")}</div>`;
    return `<div class="card"><h3>👀 Look and reading</h3>
      <p class="hint">Theme</p>${seg("theme", [["dark", "🌙 Dark"], ["light", "☀️ Light"], ["system", "🖥 Match my device"]])}
      <p class="hint">Text size</p>${seg("size", [["s", "A−"], ["m", "A"], ["l", "A+"], ["xl", "A++"]])}
      <label class="check-row"><input type="checkbox" id="pf-easy"${p.easy ? " checked" : ""}> Easy-read text (clearer font, more space between letters and lines; helps with dyslexia)</label>
      ${canSpeak ? `<p class="hint">Read-aloud speed</p>${seg("rate", [["0.8", "Slower"], ["1", "Normal"], ["1.2", "Faster"]])}<p class="hint">Tap 🔊 at the top (or press R) to hear any page. Select some text first to hear just that bit.</p>` : ""}</div>`;
  };
  EB.wireLook = function (root, rerender) {
    $$("[data-pref]", root).forEach((b) => b.onclick = () => { const k = b.dataset.pref; EB.setPref(k, k === "rate" ? +b.dataset.v : b.dataset.v); rerender(); });
    const e = $("#pf-easy", root); if (e) e.onchange = () => EB.setPref("easy", e.checked);
  };

  // ---------- Wokwi wiring checker ----------
  // Reads a Wokwi diagram.json and points at likely wiring problems, as questions and hints.
  const GND = /^gnd/i, PWR = /^(3v3|3\.3v|5v|vin|vcc|vbus|v\+|vbat)$/i;
  EB.wiringCheck = function (text) {
    let d;
    try { d = JSON.parse(text); } catch (e) { return { error: "That isn't valid diagram.json. In Wokwi, open the diagram.json tab, select everything (Ctrl+A), copy and paste it here." }; }
    const parts = Array.isArray(d.parts) ? d.parts : [], conns = Array.isArray(d.connections) ? d.connections : [];
    if (!parts.length) return { error: "No parts found. Paste the whole diagram.json, including the \"parts\" list." };
    const byId = Object.fromEntries(parts.map((p) => [p.id, p]));
    const type = (id) => String((byId[id] || {}).type || "").replace(/^wokwi-/, "");
    const isBoard = (id) => /esp32|arduino|uno|nano|mega|pi-pico|rp2040|stm32|attiny/.test(type(id));
    const isBB = (id) => /breadboard/.test(type(id));
    const parent = new Map(), find = (k) => { while (parent.get(k) !== k) k = parent.get(k); return k; };
    const add = (k) => { if (!parent.has(k)) parent.set(k, k); };
    const join = (a, b) => { add(a); add(b); const x = find(a), y = find(b); if (x !== y) parent.set(x, y); };
    // Breadboard strips: holes in one numbered half-column are joined, and so are the rails.
    const strip = (p) => {
      const [id, pin] = p.split(":"); if (!isBB(id) || !pin) return null;
      let m = pin.match(/^(\d+)([tb])\.[a-j]$/i); if (m) return `${id}:${m[1]}${m[2]}`;
      m = pin.match(/^(tp|tn|bp|bn)\.\d+$/i); if (m) return `${id}:${m[1]}`;
      return null;
    };
    const used = new Set();
    conns.forEach((c) => {
      if (!Array.isArray(c) || typeof c[0] !== "string" || typeof c[1] !== "string") return;
      join(c[0], c[1]); used.add(c[0].split(":")[0]); used.add(c[1].split(":")[0]);
      [c[0], c[1]].forEach((p) => { const s = strip(p); if (s) join(p, s); });
    });
    const pinOf = (id, re) => [...parent.keys()].filter((k) => k.startsWith(id + ":") && re.test(k.split(":")[1]));
    const net = (p) => (parent.has(p) ? find(p) : null);
    const members = (n) => (n ? [...parent.keys()].filter((k) => find(k) === n) : []);
    const boardPins = (n) => members(n).filter((k) => isBoard(k.split(":")[0])).map((k) => k.split(":")[1]);
    const isGnd = (n) => boardPins(n).some((p) => GND.test(p)) || members(n).some((k) => /^(gnd|power)/.test(type(k.split(":")[0])) && GND.test(k.split(":")[1]));
    const isPwr = (n) => boardPins(n).some((p) => PWR.test(p));
    const hasPart = (n, t, not) => members(n).some((k) => { const id = k.split(":")[0]; return id !== not && type(id) === t; });
    const hints = [], uses = [];
    const nets = new Set([...parent.keys()].map(find));
    nets.forEach((n) => { if (isGnd(n) && isPwr(n)) hints.push("⚠️ A power pin (" + boardPins(n).filter((p) => PWR.test(p)).join(", ") + ") is joined straight to GND. That's a short circuit: which wire is it?"); });
    parts.forEach((p) => {
      const id = p.id, t = type(id);
      if (isBoard(id) || isBB(id)) return;
      if (!used.has(id)) { hints.push(`🔌 ${id} (${t}) isn't connected to anything yet.`); return; }
      const mcu = (n) => boardPins(n).filter((x) => !GND.test(x) && !PWR.test(x));
      if (t === "led") {
        const a = net(id + ":A"), c = net(id + ":C");
        if (!a || !c) { hints.push(`💡 ${id}: one of its legs isn't connected. An LED needs both: A (anode, +) and C (cathode, −).`); return; }
        if (a === c) hints.push(`💡 ${id}: both legs are on the same connection, so current goes round it. Are they in the same breadboard column?`);
        if (isGnd(a) || isPwr(c)) hints.push(`💡 ${id} looks backwards. Which leg should face GND: A or C? (In Wokwi the bent leg is A, the + side.)`);
        if (!hasPart(a, "resistor") && !hasPart(c, "resistor")) hints.push(`💡 ${id} has no resistor next to it. What will limit its current? Think back to R = (V − Vf) ÷ I.`);
        const pins = mcu(a).concat(mcu(c)); if (pins.length) uses.push(`${id} → pin ${pins.join(", ")}`);
      } else if (t === "pushbutton" || t === "pushbutton-6mm") {
        const ns = ["1.l", "2.l", "1.r", "2.r"].map((x) => net(id + ":" + x)).filter(Boolean);
        const sig = ns.some((n) => mcu(n).length), ref = ns.some((n) => isGnd(n) || isPwr(n));
        if (sig && !ref) hints.push(`🔘 ${id} connects to a pin, but its other side doesn't go to GND or 3V3. Pressing it won't change anything: where should the other leg go?`);
        if (sig) hints.push(`🔘 ${id}: does your code use INPUT_PULLUP (or is there a resistor), so the pin isn't floating when the button is up?`);
        if (new Set(ns).size === 1 && ns.length > 1) hints.push(`🔘 ${id}: all its legs are on one connection. Use two legs on opposite sides (1 and 2).`);
        ns.forEach((n) => { const pins = mcu(n); if (pins.length) uses.push(`${id} → pin ${pins.join(", ")}`); });
      } else if (t === "servo") {
        const g = net(id + ":GND"), v = net(id + ":V+"), s = net(id + ":PWM");
        if (!g || !isGnd(g)) hints.push(`🦾 ${id}: is its GND wire going to the board's GND?`);
        if (!v || !isPwr(v)) hints.push(`🦾 ${id}: what powers it? Its V+ should go to 5V (or 3V3 in the simulator).`);
        if (!s || !mcu(s).length) hints.push(`🦾 ${id}: its PWM (signal) wire needs to go to a GPIO pin.`); else uses.push(`${id} → pin ${mcu(s).join(", ")}`);
      } else {
        const pins = [...parent.keys()].filter((k) => k.startsWith(id + ":"));
        if (pins.length && !pins.some((k) => isGnd(find(k))) && /dht|sensor|ssd1306|lcd|neopixel|ultrasonic|hc-sr04|pir|buzzer|potentiometer|photoresistor|ntc|mpu|bmp|ds18b20|ws2812/.test(t)) hints.push(`🔍 ${id} (${t}): nothing on it goes to GND. Every part needs a way back to ground.`);
        pins.forEach((k) => { const ps = mcu(find(k)); if (ps.length) uses.push(`${id}:${k.split(":")[1]} → pin ${ps.join(", ")}`); });
      }
    });
    return { hints: [...new Set(hints)], uses: [...new Set(uses)] };
  };
  EB.wiringHtml = () => `<details class="card wiring"><summary>🔌 Check my Wokwi wiring</summary>
    <p class="hint">In Wokwi, open the <b>diagram.json</b> tab, select all, copy, and paste it here. You'll get hints about anything that looks wrong, not the answer.</p>
    <textarea class="wr-in" rows="4" spellcheck="false" placeholder='{ "version": 1, "parts": [ … ], "connections": [ … ] }'></textarea>
    <button class="btn small wr-go">Check my wiring</button><div class="wr-out"></div></details>`;
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest(".wr-go"); if (!b) return;
    const box = b.closest(".wiring"), r = EB.wiringCheck($(".wr-in", box).value.slice(0, 200000)), out = $(".wr-out", box);
    if (r.error) { out.innerHTML = `<p class="warn">${esc(r.error)}</p>`; return; }
    EB.bump("wiringChecks");
    out.innerHTML = (r.hints.length ? `<p><b>Things to look at:</b></p><ul>${r.hints.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` : `<p class="ok">✔ No obvious wiring problems. If it still doesn't work, check your code uses the same pins as your wiring.</p>`)
      + (r.uses.length ? `<p class="hint">Pins in your wiring (check they match your code): ${r.uses.map(esc).join(" · ")}</p>` : "");
  });
  EB.screen("wiring", function (root) {
    EB.onShow("wiring", () => { root.innerHTML = `<h1>🔌 Wokwi wiring checker</h1><p class="lead">Paste a Wokwi diagram.json and get hints about wiring mistakes: backwards LEDs, missing resistors, floating buttons, shorts and loose parts.</p>${EB.wiringHtml().replace("<details", "<details open")}`; });
  });

  // ---------- Find it at home ----------
  const HUNT = [
    { id: "batteries", tier: "zero", title: "Battery hunt", task: "Find three batteries around the house (remote, clock, toy). Read the voltage printed on each.", q: "Which has the highest voltage? Is a bigger battery always a higher voltage?" },
    { id: "standby", tier: "zero", title: "Little lights", task: "Count the small glowing lights at home (TV standby, chargers, router).", q: "Nearly all of these are LEDs. Why would makers pick LEDs for lights that are on all day?" },
    { id: "switches", tier: "zero", title: "Switch spotter", task: "Find a push button, a slide switch and a toggle switch on battery-powered things (torch, toy, remote).", q: "Which ones stay on when you let go?" },
    { id: "charger", tier: "basics", title: "Read a charger label", task: "Find a phone charger and read the OUTPUT line, like 5V ⎓ 2A. Just read the label: never open a charger.", q: "Work out its power: P = V × I. How many watts is it?", safety: "Chargers plug into mains. Read the label only, never open one." },
    { id: "powerbank", tier: "basics", title: "Power bank maths", task: "Find the mAh rating on a power bank or a phone battery spec.", q: "How many hours could it run a gadget that uses 100 mA? (hours = mAh ÷ mA, then knock off about 20%)" },
    { id: "kettle", tier: "basics", title: "Big and small", task: "Read the power rating on a kettle (often about 3000 W) and on a lamp or phone charger. Read the label only.", q: "At 230 V, how much current does each draw? (I = P ÷ V) Which one needs a 13 A plug fuse?", safety: "Mains appliances: read the label only, never open them or their plug." },
    { id: "toy", tier: "parts", title: "Strip a dead toy", task: "Take the batteries out of a broken battery-powered toy, then open it. Find a resistor, a capacitor and a motor or speaker.", q: "Read the resistor's bands and the capacitor's value. What do you think each one does there?", safety: "Battery-powered things only, with the batteries out. Never open anything that plugs into the wall." },
    { id: "cap", tier: "parts", title: "Capacitor detective", task: "On a board from a dead battery gadget, find an electrolytic capacitor (a little can).", q: "What are its µF and voltage ratings? Is the voltage rating higher than the battery voltage, and why does that matter?", safety: "Battery-powered things only, with the batteries out." },
    { id: "mcus", tier: "mcu", title: "Hidden computers", task: "List five things at home that probably have a microcontroller inside (microwave, washing machine, remote, toothbrush…).", q: "For one of them: what are its inputs (buttons, sensors) and outputs (display, motor, beeper)?", safety: "Just look and think: don't open anything that plugs into the wall." },
    { id: "sensors", tier: "mcu", title: "What does it sense?", task: "Find three things that sense something: a motion light, a thermostat, a phone's auto-brightness.", q: "What does each sense, and what would the sensor send to the microcontroller: on/off or a range of values?" },
    { id: "display", tier: "deg1", title: "Screen types", task: "Look closely at three displays: a microwave, a phone, a smartwatch or calculator.", q: "Which are LCD, OLED or LED segments? Hint: OLED blacks are truly black, and LCDs often have a visible backlight glow." },
    { id: "usbc", tier: "deg1", title: "USB-C power", task: "Find a USB-C charger that says PD and read the outputs it lists (5V, 9V, 15V, 20V…).", q: "Why would a charger offer higher voltages instead of just more current? (Think about P = I²R in the cable.)" },
    { id: "wifi", tier: "deg2", title: "Wi-Fi wavelengths", task: "Read your router's label: it'll mention 2.4 GHz and maybe 5 GHz.", q: "Work out each wavelength: λ = c ÷ f, with c = 300,000,000 m/s. How does that compare with a PCB antenna's length?" },
    { id: "marks", tier: "deg3", title: "Read a PCB", task: "On a board from a dead battery gadget, find a chip with legs on all four sides or none visible (QFN), test points, and a wavy antenna trace if it has wireless.", q: "Why might the designer have put test points there?", safety: "Battery-powered things only, with the batteries out." },
    { id: "ukca", tier: "pro", title: "Approval marks", task: "Find the CE or UKCA mark and the small symbols on a gadget's label.", q: "What would you need to test before you could sell something you designed?" }
  ];
  EB.HUNT = HUNT;
  EB.screen("hunt", function (root) {
    function render() {
      const done = EB.get("hunt", {}), max = EB.guideTierIndex ? EB.guideTierIndex() : 1, order = EB.COURSE.map((t) => t.id);
      const open = HUNT.filter((h) => order.indexOf(h.tier) <= max), later = HUNT.length - open.length;
      root.innerHTML = `<h1>🏠 Find it at home</h1><p class="lead">Electronics is everywhere. Spot what you're learning in real things, then answer the question.</p>
        <div class="card safety"><h3>⚠️ The golden rule</h3><p>Only read labels on things that plug into the wall. Only open things that run on batteries, with the batteries out.</p></div>
        ${open.map((h) => `<div class="card hunt"><h3>${done[h.id] ? "✅" : "🔍"} ${esc(h.title)}</h3><p>${esc(h.task)}</p>${h.safety ? `<p class="warn">⚠️ ${esc(h.safety)}</p>` : ""}<p><b>❓ ${esc(h.q)}</b></p>
          ${done[h.id] ? `<p class="ok">Found on ${esc(done[h.id].at)}${done[h.id].note ? `: “${esc(done[h.id].note)}”` : ""}</p>` : `<textarea data-hn="${h.id}" rows="2" maxlength="300" placeholder="What did you find? Your answer…"></textarea><button class="btn small" data-hunt="${h.id}">✅ Found it</button>`}</div>`).join("")}
        ${later ? `<p class="hint">🔒 ${later} more open up as you go through the guide.</p>` : ""}`;
      $$("[data-hunt]", root).forEach((b) => b.onclick = () => {
        const d = EB.get("hunt", {}), note = ($(`[data-hn="${b.dataset.hunt}"]`, root) || {}).value || "";
        d[b.dataset.hunt] = { at: today(), note: note.trim().slice(0, 300) }; EB.set("hunt", d); EB.addXP(20, "Found it at home"); EB.bump("hunts"); render();
      });
    }
    EB.onShow("hunt", render);
  });

  // ---------- Weekly recap ----------
  // Log XP per day so the recap can show the week.
  const addXP = EB.addXP;
  EB.addXP = function (n, why, quiet) {
    if (n > 0) { const l = EB.get("xplog", {}), d = today(); l[d] = (l[d] || 0) + n; const keep = Object.keys(l).sort().slice(-90); EB.set("xplog", Object.fromEntries(keep.map((k) => [k, l[k]]))); }
    return addXP(n, why, quiet);
  };
  function week() {
    const log = EB.get("xplog", {}), days = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); days.push([d, log[d] || 0]); }
    const inWeek = (d) => d && daysAgo(String(d).slice(0, 10)) <= 6;
    const dated = (store) => Object.values(EB.get(store, {})).filter((v) => inWeek(typeof v === "object" && v ? v.at : v)).length;
    const badges = EB.BADGES.filter((b) => inWeek(EB.get("badges", {})[b.id]));
    return { days, xp: days.reduce((a, d) => a + d[1], 0), active: days.filter((d) => d[1] > 0).length, steps: dated("guide"), bosses: dated("bosses"), gates: dated("gates"), extras: dated("challenges") + dated("briefs") + dated("hunt") + dated("sheets"), badges };
  }
  EB.screen("recap", function (root) {
    EB.onShow("recap", () => {
      const w = week(), max = Math.max(10, ...w.days.map((d) => d[1])), next = EB.guideNext && EB.guideNext(), due = EB.reviewsDue ? EB.reviewsDue() : 0;
      EB.set("recapSeen", today());
      root.innerHTML = `<h1>📅 Your week</h1><p class="lead">The last 7 days for ${esc(EB.profile().name)}.</p>
        <div class="card"><div class="wk">${w.days.map(([d, x]) => `<div class="wkd"><i style="height:${Math.round(100 * x / max)}%"></i><small>${new Date(d + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short" })}</small></div>`).join("")}</div>
          <p><b>${w.xp} XP</b> on ${w.active} day${w.active === 1 ? "" : "s"} · 🔥 ${EB.dayStreak()}-day streak</p>
          <ul>${[w.steps && `${w.steps} simulator step${w.steps > 1 ? "s" : ""}`, w.bosses && `${w.bosses} boss${w.bosses > 1 ? "es" : ""} beaten`, w.gates && `${w.gates} stage quiz passed`, w.extras && `${w.extras} challenge${w.extras > 1 ? "s" : ""}, brief${w.extras > 1 ? "s" : ""} or home task${w.extras > 1 ? "s" : ""}`].filter(Boolean).map((x) => `<li>${x}</li>`).join("") || "<li>A quiet week. That's fine: pick up where you left off.</li>"}</ul>
          ${w.badges.length ? `<p>New badges: ${w.badges.map((b) => `${b.icon} ${esc(b.name)}`).join(", ")}</p>` : ""}</div>
        ${due ? `<a class="card review-due" href="#learn/review">🔁 ${due} topic${due > 1 ? "s" : ""} to review</a>` : ""}
        ${next ? `<a class="card nextstep" href="#learn/${next.route}"><small>Next up</small><b>${next.icon} ${esc(next.title)}</b></a>` : ""}`;
    });
  });

  // ---------- Teach mode ----------
  // A parent, teacher or friend uses their own profile to set challenges for a learner's profile.
  const TK = P + "teach";
  const tasks = () => { try { return JSON.parse(localStorage.getItem(TK)) || []; } catch (e) { return []; } };
  const saveTasks = (t) => localStorage.setItem(TK, JSON.stringify(t.slice(-300)));
  EB.teachTasks = tasks;
  function autoDone(t) { return t.type === "step" ? EB.stepDone && EB.stepDone(t.ref) : t.type === "challenge" ? !!EB.get("challenges", {})[t.ref] : t.type === "brief" ? !!EB.get("briefs", {})[t.ref] : t.type === "hunt" ? !!EB.get("hunt", {})[t.ref] : false; }
  function link(t) { return t.type === "step" ? "#learn/" + t.ref : t.type === "challenge" ? "#challenges" : t.type === "brief" ? "#briefs" : t.type === "hunt" ? "#hunt" : null; }
  function settle() {
    EB.ensure("learn");
    // Mark the current learner's tasks done when the work is done, and pay the bonus once.
    const me = EB.profile().id; let all = tasks(), changed = false;
    all.forEach((t) => { if (t.to === me && !t.done && t.type !== "custom" && autoDone(t)) { t.done = today(); changed = true; EB.addXP(t.xp, `Challenge from ${t.fromName}`); } });
    if (changed) saveTasks(all);
    return all.filter((t) => t.to === me);
  }
  EB.screen("teach", function (root) {
    function options(type) {
      EB.ensure("learn");
      if (type === "step") return (EB.guideSteps ? EB.guideSteps() : []).map((s) => [s.route, `${s.icon} ${s.title} (${s.tier.split(":")[0]})`]);
      if (type === "challenge") return (EB.CHALLENGES || []).map((c) => [c.id, `${c.icon} ${c.title}`]);
      if (type === "brief") return (EB.BRIEFS || []).map((b) => [b.id, `📝 ${b.title}`]);
      if (type === "hunt") return HUNT.map((h) => [h.id, `🏠 ${h.title}`]);
      return [];
    }
    function render() {
      const me = EB.profile(), others = EB.profiles().filter((p) => p.id !== me.id);
      const mine = settle(), set = tasks().filter((t) => t.from === me.id);
      root.innerHTML = `<h1>🧑‍🏫 Teach mode</h1><p class="lead">Helping someone learn? Give each of you a profile on this device, then set them challenges from yours. They'll see them on their home screen, with your message and a bonus.</p>
        <h2>For you</h2>${mine.length ? mine.slice().reverse().map((t) => `<div class="card task${t.done ? " done" : ""}"><small class="hint">From ${esc(t.fromName)} · ${esc(t.set)}</small><h3>${t.done ? "✅" : "📬"} ${esc(t.title)}</h3>${t.msg ? `<p>“${esc(t.msg)}”</p>` : ""}
            <div class="row">${link(t) && !t.done ? `<a class="btn small" href="${link(t)}">Go →</a>` : ""}${!t.done && t.type === "custom" ? `<button class="btn small" data-tdone="${t.id}">✅ Done it</button>` : ""}<span class="hint">${t.done ? `Done ${esc(t.done)} · +${t.xp} XP` : `+${t.xp} XP bonus`}</span></div></div>`).join("") : `<p class="hint">No challenges set for you yet.</p>`}
        <h2>Set a challenge</h2>
        ${others.length ? `<div class="card"><form id="tc-form">
          <label>For <select id="tc-to">${others.map((p) => `<option value="${esc(p.id)}">${esc(p.avatar)} ${esc(p.name)}</option>`).join("")}</select></label>
          <label>Type <select id="tc-type"><option value="step">A step in the guide</option><option value="challenge">A sandbox challenge</option><option value="brief">A design brief</option><option value="hunt">A find-it-at-home task</option><option value="custom">Something else (write it)</option></select></label>
          <label id="tc-ref-l">Which one <select id="tc-ref"></select></label>
          <label id="tc-title-l" hidden>Challenge <input id="tc-title" maxlength="120" placeholder="e.g. Build a night light with the LDR"></label>
          <label>Message (optional) <input id="tc-msg" maxlength="200" placeholder="e.g. You've got this! Show me when it works."></label>
          <label>Bonus XP <select id="tc-xp"><option>20</option><option selected>50</option><option>100</option></select></label>
          <button class="btn" type="submit">📬 Send challenge</button></form></div>` : `<p class="hint">You need another profile first. <a href="#profiles">Add a profile</a> for the person you're helping.</p>`}
        ${set.length ? `<h2>Challenges you've set</h2>${set.slice().reverse().map((t) => `<div class="card task${t.done ? " done" : ""}"><b>${t.done ? "✅" : "⏳"} ${esc(t.title)}</b> <small class="hint">for ${esc(t.toName)} · ${t.done ? "done " + esc(t.done) : "set " + esc(t.set)}</small> <button class="btn small ghost" data-tdel="${t.id}">✕</button></div>`).join("")}` : ""}`;
      $$("[data-tdone]", root).forEach((b) => b.onclick = () => { const all = tasks(), t = all.find((x) => x.id === b.dataset.tdone); if (t && !t.done) { t.done = today(); saveTasks(all); EB.addXP(t.xp, `Challenge from ${t.fromName}`); } render(); });
      $$("[data-tdel]", root).forEach((b) => b.onclick = () => { saveTasks(tasks().filter((x) => x.id !== b.dataset.tdel)); render(); });
      const f = $("#tc-form"); if (!f) return;
      const fill = () => { const ty = $("#tc-type").value; $("#tc-ref").innerHTML = options(ty).map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join(""); $("#tc-ref-l").hidden = ty === "custom"; $("#tc-title-l").hidden = ty !== "custom"; };
      $("#tc-type").onchange = fill; fill();
      f.onsubmit = (e) => {
        e.preventDefault();
        const ty = $("#tc-type").value, to = EB.profiles().find((p) => p.id === $("#tc-to").value);
        const title = ty === "custom" ? $("#tc-title").value.trim() : ($("#tc-ref").selectedOptions[0] || {}).textContent;
        if (!to || !title) { EB.toast("Choose or write a challenge first"); return; }
        const all = tasks();
        all.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), from: me.id, fromName: me.name, to: to.id, toName: to.name, type: ty, ref: ty === "custom" ? null : $("#tc-ref").value, title: title.slice(0, 120), msg: $("#tc-msg").value.trim().slice(0, 200), xp: +$("#tc-xp").value, set: today(), done: null });
        saveTasks(all); EB.bump("taught"); EB.toast(`📬 Sent to ${esc(to.name)}`); render();
      };
    }
    EB.onShow("teach", render);
  });

  // ---------- Home screen extras ----------
  EB.homeExtras = function () {
    const out = [], r = EB.get("resume", null);
    if (r && r.hash && r.title && !/^#learn/.test(r.hash)) out.push(`<a class="card resume" href="${esc(r.hash)}"><small>Pick up where you left off</small><b>▶ ${esc(r.title)}</b><span class="btn small">Continue →</span></a>`);
    const pending = settle().filter((t) => !t.done);
    if (pending.length) out.push(`<a class="card task-due" href="#teach">📬 <b>${esc(pending[pending.length - 1].fromName)}</b> set you ${pending.length > 1 ? pending.length + " challenges" : "a challenge"}: ${esc(pending[pending.length - 1].title)}</a>`);
    const seen = EB.get("recapSeen", ""), w = week();
    if (w.xp > 0 && (seen ? daysAgo(seen) >= 7 : daysAgo(Object.keys(EB.get("xplog", {})).sort()[0] || today()) >= 6)) out.push(`<a class="card recap-due" href="#recap">📅 Your week: <b>${w.xp} XP</b> on ${w.active} day${w.active === 1 ? "" : "s"}. See your recap →</a>`);
    const lb = EB.get("lastBackup", ""), xp = EB.get("xp", 0);
    if (xp >= 300 && (!lb || daysAgo(lb) >= 14)) out.push(`<a class="card backup-due" href="#settings">💾 ${lb ? `Last backup ${daysAgo(lb)} days ago.` : "You haven't backed up yet."} Back up your progress →</a>`);
    return out.join("");
  };

  // ---------- Wire up ----------
  window.addEventListener("hashchange", () => setTimeout(() => { remember(); starBtn(); if (speaking) { speechSynthesis.cancel(); speaking = false; sayBtn(); } }, 60));
  document.addEventListener("DOMContentLoaded", () => {
    const sb = $("#hdr-star"); if (sb) sb.onclick = () => EB.toggleBookmark();
    const sy = $("#hdr-say"); if (sy) { sy.hidden = !canSpeak; sy.onclick = EB.sayToggle; }
    setTimeout(() => { remember(); starBtn(); }, 80);
    if (POPOUT) setTimeout(() => { EB.Board.open("draw"); document.title = "Sparkbench whiteboard"; }, 50);
    else if (EB.PLATFORM !== "web") setTimeout(() => EB.checkUpdate(false).catch(() => {}), 4000);
  });
})();
