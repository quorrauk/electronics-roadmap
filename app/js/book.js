// Book companion (#book, #book/<experiment>): for each experiment in Make: Electronics, which parts you
// own (from My parts), what to buy, what to try on screen first and which lessons go with it.
// The data is in js/book-data.js. Saved per profile as "book":
//   { done: { n: date }, xp: { n: 1 }, got: { part: 1 or 0 }, note: { n: text }, ok: { n: 1 }, extra: { n: [names] } }
(function () {
  const { $, $$, esc } = EB, B = EB.BOOK;
  const byN = Object.fromEntries(B.EX.map((e) => [e.n, e]));
  const today = () => new Date().toISOString().slice(0, 10);

  // ---------- Which values your resistors and capacitors come in ----------
  const UNIT = { "Ω": 1, "kΩ": 1e3, "MΩ": 1e6, pF: 1e-12, nF: 1e-9, "µF": 1e-6 };
  // "1, 2.2 and 4.7 kΩ; 10 MΩ" → [1000, 2200, 4700, 10000000]. A range ("1 Ω to 10 MΩ") isn't a list of values.
  function values(text, units) {
    const s = String(text).replace(/μ/g, "µ").replace(/\b(?:over|under|from) [\d.]+ ?[kM]?[ΩF]/gi, "").replace(/[\d.]+ ?(?:[kM]?Ω|[pnµ]F)? to [\d.]+ ?(?:[kM]?Ω|[pnµ]F)/g, "");
    const out = [], re = new RegExp(`((?:\\d+(?:\\.\\d+)?(?:\\s*,\\s*|\\s+and\\s+|\\s*))+)(${units})(?![A-Za-z])`, "g");
    for (let m; (m = re.exec(s));) (m[1].match(/\d+(?:\.\d+)?/g) || []).forEach((n) => out.push(+n * UNIT[m[2]]));
    return out;
  }
  EB.partValues = values;
  const near = (a, b, by) => Math.abs(a - b) <= b * by;
  const fmt = (v) => v >= 1e6 ? `${+(v / 1e6).toPrecision(3)} MΩ` : v >= 1e3 ? `${+(v / 1e3).toPrecision(3)} kΩ` : `${+v.toPrecision(3)} Ω`;

  // Everything you own, read once for each redraw.
  function stock() {
    const mine = EB.get("myparts", []), list = (Array.isArray(mine) ? mine : []).filter((p) => p && p.name);
    const of = (re, units) => list.filter((p) => re.test(p.name) && !/^snap\b/i.test(p.name)).flatMap((p) => [p.name, ...(p.has || [])].flatMap((t) => values(t, units)));
    return { list, ohms: of(/\bresistors?\b/i, "kΩ|MΩ|Ω"), farads: of(/\bcapacitors?\b/i, "pF|nF|µF"),
      got: (EB.get("book", {}).got) || {}, bought: new Set(EB.get("wishlist", []).filter((w) => w.got).map((w) => w.n.toLowerCase())) };
  }
  const find = (st, re, best) => { const l = st.list.filter((p) => re.test(p.name)); return (best && l.find((p) => best.test(p.name))) || l[0]; };

  // Do you have this part? st: "have", "near" (a stand-in), "home" or "buy". card: the My parts card it came from.
  function check(key, st, q) {
    const p = B.PARTS[key], said = st.got[key];
    if (said === 1) return { st: "have", why: "You said you have this" };
    if (p.home) return said === 0 ? { st: "buy" } : { st: "home" };
    if (said === 0) return { st: "buy" };
    if (st.bought.has(p.n.toLowerCase())) return { st: "have", why: "Ticked off your wishlist" };
    if (p.farad) return st.farads.some((v) => near(v, p.farad, .02)) ? { st: "have", why: "In your capacitors" } : { st: "buy" };
    if (p.ohm) {
      if (st.ohms.some((v) => near(v, p.ohm, .02))) return { st: "have", why: "In your resistors" };
      const one = st.ohms.filter((v) => near(v, p.ohm, .1)).sort((a, b) => Math.abs(a - p.ohm) - Math.abs(b - p.ohm))[0];
      const two = st.ohms.flatMap((a) => st.ohms.filter((b) => b >= a && near(a + b, p.ohm, .05)).map((b) => [a, b])).sort((x, y) => Math.abs(x[0] + x[1] - p.ohm) - Math.abs(y[0] + y[1] - p.ohm))[0];
      if (two && !(one && near(one, p.ohm, .03))) return { st: "near", why: `Join ${fmt(two[0])} and ${fmt(two[1])} end to end: ${fmt(two[0] + two[1])}` };
      return one ? { st: "near", why: `Your ${fmt(one)} is close enough to try` } : { st: "buy" };
    }
    const card = find(st, p.re, p.best);
    // A quantity of 1 is often a whole pack, so only a counted pile can be too small.
    const few = (re) => { const n = st.list.filter((x) => re.test(x.name)).reduce((a, x) => a + (+x.q || 1), 0); return p.cat !== "bread" && n > 1 && n < q ? n : 0; };
    if (card) return { st: "have", card, short: few(p.re) };
    if (p.or && check(p.or, st, 1).st === "have") return { st: "near", why: "A fresh 9 V battery works. A plug-in supply lasts longer." };
    const other = p.near && find(st, p.near[0], p.best);
    if (other) return { st: "near", card: other, why: p.near[1], short: few(p.near[0]) };
    return { st: "buy", why: p.wrong && find(st, p.wrong[0]) ? p.wrong[1] : "" };
  }
  const rowsOf = (e, st) => e.parts.map(([k, q, flag]) => ({ k, q, opt: flag === "opt", ask: flag === "?", p: B.PARTS[k], ...check(k, st, q) }));
  EB.bookCheck = (n) => rowsOf(byN[n], stock());

  const data = () => { const d = EB.get("book", {}); return d && typeof d === "object" && !Array.isArray(d) ? d : {}; };
  // Change one piece. undefined removes it.
  function put(kind, id, v) { const d = data(), x = { ...d[kind] }; if (v === undefined) delete x[id]; else x[id] = v; EB.set("book", { ...d, [kind]: x }); }
  const extras = (n) => ((data().extra || {})[n] || []);

  // What these experiments still need, with the largest quantity any one of them uses.
  function toBuy(exs, st) {
    const out = new Map();
    exs.forEach((e) => {
      rowsOf(e, st).filter((r) => r.st === "buy" && !r.p.home && !r.opt).forEach((r) => { const had = out.get(r.k); out.set(r.k, { n: r.p.n, q: Math.max(r.q, had ? had.q : 0), cat: r.p.cat, note: r.p.note || "" }); });
      extras(e.n).forEach((n) => { if (!st.got["x:" + n] && !st.bought.has(n.toLowerCase())) out.set("x:" + n, { n, q: 1, cat: "", note: "" }); });
    });
    return [...out.values()];
  }
  function wish(exs, title) {
    const items = toBuy(exs, stock());
    const n = EB.wishAdd(items, title);
    EB.toast(items.length ? `🛒 ${n ? `<b>Added ${n} part${n === 1 ? "" : "s"}</b> to your wishlist` : "Those are already on your wishlist"} · <a href="#wishlist">open</a>` : "You don't need to buy anything for that.");
  }

  // ---------- Lesson links ----------
  function links(list) {
    EB.ensure("learn");
    const steps = EB.guideSteps ? EB.guideSteps() : [], C = window.CTCore;
    return list.map((id) => {
      if (id[0] === "#") {
        const [screen, a, b] = id.slice(1).split("/");
        if (screen === "tutorials") {
          const c = ((window.ROADMAP || {}).courses || []).find((x) => x.id === a), s = c && c.parts.flatMap((x) => x.steps).find((x) => x.n === +b);
          return s && { h: id, i: c.icon, t: s.t, k: c.name + " tutorial", done: !!EB.get("guide", {})[`c:${a}:${b}`] };
        }
        if (screen === "build") { const p = ((window.ROADMAP || {}).projects || []).find((x) => x.id === a); return p && { h: id, i: "🔧", t: p.title, k: "Build", done: EB.built && EB.built().has(a) }; }
        if (screen === "howto") { const x = (EB.HOWTO || []).find((y) => y.id === a); return x && { h: id, i: x.icon, t: x.title, k: "How do I…?" }; }
        return { h: id, i: screen === "solder" ? "🔥" : "📚", t: screen === "solder" ? "Soldering simulator" : "Parts encyclopedia", k: "Workshop" };
      }
      const [kind, x] = id.includes(":") ? id.split(":") : ["l", id];
      if (kind === "code") {
        const l = C && C.all().flatMap((lv) => lv.lessons).find((y) => y.id === x), p = EB.get("codeTrack", {});
        return l && { h: "#code/lesson/" + x, i: "💻", t: l.title, k: "Code the chips", done: C.lessonDone(p, x), locked: !C.unlocked(p, x) };
      }
      if (kind === "m") {
        const m = EB.MATHS && EB.MATHS.byId[x];
        return m && { h: "#maths/" + x, i: m.icon, t: m.title, k: "Maths track", done: EB.mathsDone(x), locked: !EB.mathsUnlocked(x) };
      }
      const s = steps.find((y) => y.route === x);
      return s && { h: "#learn/" + x, i: "📖", t: s.title, k: s.tier.split(":")[0] + " lesson", done: s.done, locked: s.locked };
    }).filter(Boolean);
  }
  EB.bookLinks = (n) => links(byN[n].learn);

  const ICON = { have: "✅", near: "🟡", home: "🏠", buy: "🛒" };
  const SAY = { have: "You have it", near: "You have a stand-in", home: "Household", buy: "To buy" };

  EB.screen("book", function (root) {
    let ownOpen = false; // the folded list of parts you already have
    const openSec = new Map(); // section → true or false, once you've opened or closed it

    function home() {
      const st = stock(), done = data().done || {}, n = B.EX.filter((e) => done[e.n]).length;
      const need = Object.fromEntries(B.EX.map((e) => [e.n, toBuy([e], st).length])), next = B.EX.find((e) => !done[e.n]);
      const ready = B.EX.filter((e) => !done[e.n] && !need[e.n]);
      const all = toBuy(B.EX.filter((e) => !done[e.n]), st).length;
      root.innerHTML = `<a class="btn small ghost" href="#tools">← More tools</a><h1>📗 Book companion</h1>
        <p class="lead"><b>${esc(B.title)}</b>, ${esc(B.edition)}, by ${esc(B.by)}. Keep the book open beside you. This shows what you own for each experiment, what to buy, and which lessons help.</p>
        ${EB.meter(n, B.EX.length, { segments: 30 })}<p class="hint sb-mono">${n} of ${B.EX.length} experiments done</p>
        ${next ? `<a class="card nextstep" href="#book/${next.n}"><small>${n ? "Next" : "Start here"} · page ${next.p}</small><b>${next.n}. ${esc(next.t)}</b><span class="hint">${need[next.n] ? `${need[next.n]} part${need[next.n] === 1 ? "" : "s"} to buy` : "You have the parts"}</span></a>` : `<p class="ok">🏆 You've done every experiment in the book.</p>`}
        ${st.list.length ? "" : `<p class="card">📦 <a href="#myparts">My parts</a> is empty on this device, so everything shows as "to buy". Load your parts file there first, or tap "I have this" on each part.</p>`}
        ${ready.length ? `<p><b>Parts ready for:</b> ${ready.map((e) => `<a href="#book/${e.n}">${e.n}</a>`).join(", ")}</p>` : ""}
        ${B.SECTIONS.map((name, s) => {
          const exs = B.EX.filter((e) => e.s === s), d = exs.filter((e) => done[e.n]).length, buy = toBuy(exs.filter((e) => !done[e.n]), st).length;
          return `<details class="card bk-sec" data-sec="${s}"${openSec.get(s) ?? (next && next.s === s) ? " open" : ""}><summary><b>${s + 1}. ${esc(name)}</b> <small>${d}/${exs.length}</small></summary>
            <ul class="ct-items">${exs.map((e) => `<li><a href="#book/${e.n}"><span class="st">${done[e.n] ? "✅" : "○"}</span><span>${e.n}. ${esc(e.t)}</span><small>${done[e.n] ? "done" : need[e.n] ? `🛒 ${need[e.n]}` : "ready"}</small></a></li>`).join("")}</ul>
            ${buy ? `<button class="btn small ghost" data-bk-sec="${s}">🛒 Add this section's ${buy} missing part${buy === 1 ? "" : "s"} to my wishlist</button>` : ""}</details>`;
        }).join("")}
        ${all ? `<p class="hint">${all} different part${all === 1 ? "" : "s"} to buy for the whole book. You can buy one section at a time. Many parts are used again later.</p>` : ""}
        <p class="hint">Parts come from the tables in the book's Appendix A. In experiments 15 to 23, check the ones marked ❓ in the book before you buy. This is our own guide, not made or approved by the author or publisher.</p>`;
      $$(".bk-sec", root).forEach((d) => $("summary", d).addEventListener("click", () => openSec.set(+d.dataset.sec, !d.open)));
      $$("[data-bk-sec]", root).forEach((b) => b.onclick = () => { const s = +b.dataset.bkSec, done = data().done || {}; wish(B.EX.filter((e) => e.s === s && !done[e.n]), `${B.title}, section ${s + 1}`); });
    }

    function page(e) {
      const st = stock(), d = data(), rows = rowsOf(e, st), xs = extras(e.n), buy = toBuy([e], st).length, prev = byN[e.n - 1], next = byN[e.n + 1], done = (d.done || {})[e.n], ls = links(e.learn), own = rows.filter((r) => r.st === "have"), unsure = rows.some((r) => r.ask);
      const row = (r) => `<li class="bk-${r.st}"><span class="st" title="${SAY[r.st]}" role="img" aria-label="${SAY[r.st]}">${ICON[r.st]}</span>
          <span><b>${r.ask ? "❓ " : r.q > 1 ? r.q + " × " : ""}${esc(r.p.n)}</b>${r.opt ? `<small>Optional</small>` : ""}${r.ask ? `<small>Check how many on page 297. We think ${r.q}.</small>` : ""}${r.card ? `<small>${r.st === "near" ? "You have" : "Yours"}: <a href="#myparts/${esc(r.card.id)}">${esc(r.card.name)}</a>${r.short ? `. You have ${r.short}, so get ${r.q - r.short} more` : ""}</small>` : ""}${r.why ? `<small>${esc(r.why)}</small>` : ""}${r.p.also && r.st === "have" ? `<small>${esc(r.p.also)}</small>` : ""}${r.p.note && r.st !== "have" ? `<small>${esc(r.p.note)}</small>` : ""}</span>
          <button class="btn small ghost" data-bk-got="${esc(r.k)}" data-v="${r.st === "have" || r.st === "home" ? 0 : 1}">${r.st === "have" || r.st === "home" ? "Don't have it" : "I have this"}</button></li>`;
      root.innerHTML = `<a class="btn small ghost" href="#book">← All experiments</a>
        <p class="hint">Section ${e.s + 1}, ${esc(B.SECTIONS[e.s])} · page ${e.p} of the book</p>
        <h1>${e.n}. ${esc(e.t)}</h1><p class="lead">${esc(e.short)}</p>
        ${e.watch ? `<p class="card warn">⚠️ ${esc(e.watch)}</p>` : ""}${e.tip ? `<p class="card">💡 ${esc(e.tip)}</p>` : ""}
        <div class="card"><h3>📦 Parts</h3>
          <p class="hint">Quantities are from the tables in the book's Appendix A. We've added the tools, and the breadboard and wire.</p>
          ${unsure ? (d.ok || {})[e.n] ? `<p class="ok">You've checked the ❓ parts against the book.</p>` : `<p class="warn">❓ We're not certain about these. Check them on page 297 before you buy.</p>` : ""}
          <ul class="bk-parts">${rows.filter((r) => r.st !== "have").map(row).join("")}${xs.map((n, i) => { const have = st.got["x:" + n] || st.bought.has(n.toLowerCase()); return `<li><span class="st">${have ? "✅" : "🛒"}</span><span><b>${esc(n)}</b><small>You added this</small></span><span class="bk-two">${have ? "" : `<button class="btn small ghost" data-bk-got="x:${esc(n)}" data-v="1">I have this</button>`}<button class="btn small ghost" data-bk-rm="${i}" aria-label="Remove ${esc(n)}">✕</button></span></li>`; }).join("")}</ul>
          ${own.length ? `<details class="bk-own"${ownOpen ? " open" : ""}><summary>✅ ${own.length} part${own.length === 1 ? "" : "s"} you already have</summary><ul class="bk-parts">${own.map(row).join("")}</ul></details>` : ""}
          <form class="wish-add" id="bk-add"><input id="bk-x" maxlength="80" placeholder="Add a part the book lists" aria-label="Add a part the book lists" required><button class="btn small ghost">Add</button></form>
          <div class="row">${buy ? `<button class="btn small" id="bk-wish">🛒 Add ${buy} missing part${buy === 1 ? "" : "s"} to my wishlist</button>` : `<span class="ok">✅ Nothing to buy</span>`}
          </div>${!unsure ? "" : `<label class="wish-tick bk-ok"><input type="checkbox" id="bk-ok"${(d.ok || {})[e.n] ? " checked" : ""}><span>I've checked the ❓ parts in the book</span></label>`}</div>
        <div class="card"><h3>🤔 Predict first</h3><p>${esc(e.ask)}</p><p class="hint">Write your answer in the notes below before you build.</p></div>
        ${e.vw ? `<div class="card"><h3>💻 Do this one in Voltwren</h3><p>Type the book's code into Voltwren, run it on screen, then upload it to your board. The book uses the Arduino program, but the code is the same. In Voltwren, pick the board you really have.</p></div>` : ""}
        ${e.sim ? `<div class="card"><h3>🖥️ Try it on screen first</h3><p>${e.sim.map(([t, h]) => `<a href="${h}">${esc(t)}</a>`).join(" or ")}</p></div>` : ""}
        <div class="card"><h3>📖 Lessons that go with it</h3><ul class="ct-items bk-links">${ls.map((l) => `<li><a href="${l.h}"><span class="st">${l.done ? "✅" : l.locked ? "🔒" : l.i}</span><span>${esc(l.t)}<small>${esc(l.k)}</small></span></a></li>`).join("")}</ul>
          ${ls.some((l) => l.locked && !l.done) ? `<p class="hint">🔒 opens later in your guide. You don't need it to do the experiment.</p>` : ""}</div>
        <div class="card bk-note"><h3>📝 My notes</h3><textarea id="bk-note" rows="4" maxlength="4000" aria-label="My notes" placeholder="What I predicted, what I measured, what surprised me">${esc((d.note || {})[e.n] || "")}</textarea></div>
        <div class="stepbar">${prev ? `<a class="btn small ghost" href="#book/${prev.n}">← ${prev.n}</a>` : `<a class="btn small ghost" href="#book">← List</a>`}<span class="sb-n">${e.n} / ${B.EX.length}</span>
          <div class="sb-r"><button class="btn${done ? " ghost" : ""}" id="bk-done">${done ? "✅ Done" : "✅ Done it"}</button>${next ? `<a class="btn${done ? "" : " ghost"}" href="#book/${next.n}">Next →</a>` : ""}</div></div>`;

      const fold = $(".bk-own", root); if (fold) fold.addEventListener("toggle", () => { ownOpen = fold.open; });
      const redo = () => { const y = scrollY; page(e); scrollTo(0, y); };
      $$("[data-bk-got]", root).forEach((b) => b.onclick = () => {
        const k = b.dataset.bkGot, v = +b.dataset.v;
        // Changing your mind goes back to what My parts says, when that gives the same answer.
        put("got", k, undefined);
        if (k.startsWith("x:")) put("got", k, v);
        else { const now = check(k, stock(), 1).st; if ((now === "have" || now === "home") !== !!v) put("got", k, v); }
        redo();
      });
      $$("[data-bk-rm]", root).forEach((b) => b.onclick = () => { const l = extras(e.n).slice(); l.splice(+b.dataset.bkRm, 1); put("extra", e.n, l.length ? l : undefined); redo(); });
      $("#bk-add", root).onsubmit = (ev) => { ev.preventDefault(); const n = $("#bk-x", root).value.trim(), l = extras(e.n); if (n && !l.includes(n)) put("extra", e.n, [...l, n].slice(0, 30)); redo(); };
      const w = $("#bk-wish", root); if (w) w.onclick = () => wish([e], `${B.title} ${e.n}`);
      const ok = $("#bk-ok", root); if (ok) ok.onchange = () => { put("ok", e.n, ok.checked ? 1 : undefined); redo(); };
      $("#bk-note", root).oninput = (ev) => put("note", e.n, ev.target.value || undefined);
      $("#bk-done", root).onclick = () => {
        const first = !(data().done || {})[e.n];
        put("done", e.n, first ? today() : undefined);
        // XP once for each experiment, however often it's ticked.
        if (first && !(data().xp || {})[e.n]) { put("xp", e.n, 1); EB.addXP(30, "Book experiment done"); }
        redo();
      };
    }

    EB.onShow("book", () => { const e = byN[location.hash.split("/")[1]]; if (e) { ownOpen = false; page(e); scrollTo(0, 0); } else home(); });
  });
})();
