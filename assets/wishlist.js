// Player HQ wishlist: parts to buy, with quantities. Add common components, or the
// parts your builds need (minus what's already in your parts inventory), then tick
// them off as they arrive. Ticking one off also ticks its kind in the inventory.
// Saved in this browser as "wishlist": [{ k, n, q, cat, for: [titles], note, got }].
(function () {
  const G = window.Game, $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const CATS = window.PART_CATS || [], COMMON = window.COMMON_PARTS || [];
  const byId = {};
  (window.PROJECTS || []).forEach((p) => (byId[p.id] = p));
  let view = "buy";

  const load = () => G.get("wishlist", []);
  const save = (list) => { G.set("wishlist", list); render(); };
  const catOf = (id) => CATS.find((c) => c[0] === id);

  // "2× SG90 / MG90S servos" → { q: 2, n: "SG90 / MG90S servos" }
  function splitQty(line) {
    const m = String(line).match(/^\s*(\d+)\s*[×x]\s*(.+)$/i);
    return m ? { q: +m[1], n: m[2].trim() } : { q: 1, n: String(line).trim() };
  }
  const keyOf = (n) => "l:" + n.toLowerCase().replace(/\s+/g, " ").trim();

  // Add one project's parts that you don't own yet. Returns counts for the message.
  function addProject(list, p, owned) {
    const r = { added: 0, already: 0, own: 0 };
    (p.parts || []).forEach((line) => {
      if (/\byou have\b|\byour\b/i.test(line)) { r.own++; return; } // "ESP32-C6 (you have one)", "your arc reactor"
      const cats = CATS.filter((c) => c[4].test(line)).map((c) => c[0]); // the last match is the most specific
      if (!cats.length) return; // everyday bits: tape, card, craft materials
      if (cats.every((c) => owned.has(c))) { r.own++; return; }
      const { q, n } = splitQty(line), k = keyOf(n);
      const have = list.find((x) => x.k === k);
      if (have) { if (!have.for.includes(p.title)) have.for.push(p.title); r.already++; return; }
      list.push({ k, n, q, cat: cats[cats.length - 1], for: [p.title], note: "", got: false });
      r.added++;
    });
    return r;
  }
  function addProjects(ids) {
    const list = load(), owned = new Set(G.get("parts", []));
    const sum = { added: 0, already: 0, own: 0 };
    ids.forEach((id) => { if (!byId[id]) return; const r = addProject(list, byId[id], owned); Object.keys(sum).forEach((k) => (sum[k] += r[k])); });
    save(list);
    const bits = [`<strong>Added ${sum.added} part${sum.added === 1 ? "" : "s"}</strong>`];
    if (sum.already) bits.push(`${sum.already} already on your list`);
    if (sum.own) bits.push(`${sum.own} you already own`);
    G.toast("🛒 " + bits.join(" · "));
  }
  function nextBuilds(n) {
    const done = new Set(G.get("done", []));
    return (window.PATH || []).flat().filter((id) => !done.has(id) && byId[id]).slice(0, n);
  }

  function addCommon(id) {
    let item;
    COMMON.some(([, items]) => (item = items.find((x) => x[0] === id)));
    if (!item) return;
    const list = load(), k = "c:" + id;
    const have = list.find((x) => x.k === k);
    if (have) { have.q += item[2]; have.got = false; } else list.push({ k, n: item[1], q: item[2], cat: item[3], for: [], note: item[4], got: false });
    save(list);
  }

  function shoppingText(list) {
    const rows = list.filter((x) => !x.got).map((x) => `- ${x.q} × ${x.n}${x.for.length ? ` (for ${x.for.join(", ")})` : ""}`);
    return `Electronics wishlist (${rows.length} to buy)\n${rows.join("\n")}\n`;
  }

  function render() {
    const box = $("hq-wish"); if (!box) return;
    const wasOpen = [...box.querySelectorAll("details")].map((d) => d.open); // keep sections open across re-renders
    const list = load(), done = new Set(G.get("done", []));
    const toBuy = list.filter((x) => !x.got).length, got = list.length - toBuy;
    const shown = list.filter((x) => (view === "buy" ? !x.got : view === "got" ? x.got : true));
    // Group by parts category, in the inventory's order; anything else goes last.
    const order = CATS.map((c) => c[0]).concat([""]);
    const groups = order.map((id) => [id, shown.filter((x) => (x.cat || "") === id)]).filter(([, xs]) => xs.length);
    const row = (x) => { const i = list.indexOf(x);
      return `<li class="wish${x.got ? " got" : ""}"><label class="wish-tick"><input type="checkbox" data-got="${i}"${x.got ? " checked" : ""}><span><strong>${esc(x.n)}</strong>${x.note ? `<small>${esc(x.note)}</small>` : ""}${x.for.length ? `<small class="wish-for">For: ${x.for.map(esc).join(", ")}</small>` : ""}</span></label>
        <span class="wish-qty"><button type="button" class="btn ghost" data-dq="${i}" aria-label="One fewer">−</button><b>${x.q}</b><button type="button" class="btn ghost" data-uq="${i}" aria-label="One more">+</button><button type="button" class="btn ghost" data-rm="${i}" aria-label="Remove">✕</button></span></li>`; };
    const onList = new Set(list.map((x) => x.k));
    const builds = (window.PATH || []).map((ids, s) => [`Step ${s + 1} of the path`, ids])
      .concat((window.SIDE || []).map((g) => [g.title, g.ids]), (window.DEGREE || []).map((g) => [g.title, g.ids]));
    const next = nextBuilds(3);

    box.innerHTML = `<div class="card wish-top"><p><strong>${toBuy} to buy</strong> · ${got} bought</p>
        <p class="wish-views">${[["buy", "To buy"], ["got", "Bought"], ["all", "All"]].map(([v, t]) => `<button type="button" class="btn${view === v ? "" : " ghost"}" data-view="${v}">${t}</button>`).join(" ")}</p>
        <p><button type="button" class="btn ghost" id="wl-copy"${toBuy ? "" : " disabled"}>📋 Copy shopping list</button> <button type="button" class="btn ghost" id="wl-clear"${got ? "" : " disabled"}>🧹 Clear bought</button></p></div>
      ${shown.length ? groups.map(([id, xs]) => { const c = catOf(id); return `<h3 class="wish-h">${c ? `${c[1]} ${esc(c[2])}` : "🧩 Other bits"}</h3><ul class="wish-list">${xs.map(row).join("")}</ul>`; }).join("")
        : `<p class="muted">${list.length ? (view === "buy" ? "🎉 Nothing left to buy." : "Nothing here yet.") : "Your wishlist is empty. Add your next builds' parts or some common components below."}</p>`}
      <form class="wish-add" id="wl-form"><input id="wl-name" placeholder="Add anything, e.g. 100 nF capacitors" aria-label="Part name" required><input id="wl-q" type="number" min="1" value="1" aria-label="Quantity"><button class="btn">Add</button></form>
      <details class="card wish-more" open><summary>🔧 Add what your builds need</summary>
        <p class="muted">It reads each build's parts list and leaves out the kinds of part you've ticked in your inventory above.</p>
        <p><button type="button" class="btn" id="wl-next"${next.length ? "" : " disabled"}>➕ Parts for my next ${next.length || 3} builds</button></p>
        ${next.length ? `<p class="muted">${next.map((id) => esc(byId[id].title)).join(" · ")}</p>` : ""}
        <p class="wish-pick"><select id="wl-pick" aria-label="Pick a build">${builds.map(([t, ids]) => `<optgroup label="${esc(t)}">${ids.filter((id) => byId[id] && (byId[id].parts || []).length).map((id) => `<option value="${id}">${done.has(id) ? "✅ " : ""}${esc(byId[id].title)}</option>`).join("")}</optgroup>`).join("")}</select>
        <button type="button" class="btn ghost" id="wl-one">➕ Add its parts</button></p></details>
      <details class="card wish-more"><summary>🧺 Common components</summary>
        <p class="muted">The bits almost every build uses. Tap to add; tap again to add another lot.</p>
        ${COMMON.map(([title, items]) => `<h4>${esc(title)}</h4><div class="wish-common">${items.map(([id, n, q, , note]) => `<button type="button" class="wish-c${onList.has("c:" + id) ? " on" : ""}" data-add="${id}"><span>${onList.has("c:" + id) ? "✓" : "＋"}</span><span><strong>${esc(n)}</strong><small>${q > 1 ? `${q} · ` : ""}${esc(note)}</small></span></button>`).join("")}</div>`).join("")}</details>`;

    box.querySelectorAll("details").forEach((d, i) => { if (i < wasOpen.length) d.open = wasOpen[i]; });
    box.querySelectorAll("[data-view]").forEach((b) => (b.onclick = () => { view = b.dataset.view; render(); }));
    box.querySelectorAll("[data-got]").forEach((b) => (b.onchange = () => {
      const l = load(), x = l[+b.dataset.got]; x.got = b.checked;
      if (x.got && x.cat) { // you own one now, so tick its kind in the inventory
        const parts = new Set(G.get("parts", []));
        if (!parts.has(x.cat)) { parts.add(x.cat); G.set("parts", [...parts]); document.dispatchEvent(new Event("parts-changed")); G.check(); }
      }
      save(l);
    }));
    const bump = (attr, d) => box.querySelectorAll(`[${attr}]`).forEach((b) => (b.onclick = () => { const l = load(), x = l[+b.getAttribute(attr)]; x.q = Math.max(1, x.q + d); save(l); }));
    bump("data-uq", 1); bump("data-dq", -1);
    box.querySelectorAll("[data-rm]").forEach((b) => (b.onclick = () => { const l = load(); l.splice(+b.dataset.rm, 1); save(l); }));
    box.querySelectorAll("[data-add]").forEach((b) => (b.onclick = () => { addCommon(b.dataset.add); G.toast("🛒 Added to your wishlist"); }));
    $("wl-form").onsubmit = (e) => {
      e.preventDefault();
      const n = $("wl-name").value.trim(); if (!n) return;
      const l = load(), k = keyOf(n), q = Math.max(1, +$("wl-q").value || 1), have = l.find((x) => x.k === k);
      if (have) { have.q += q; have.got = false; } else l.push({ k, n, q, cat: (CATS.find((c) => c[4].test(n)) || [""])[0], for: [], note: "", got: false });
      save(l);
    };
    $("wl-next").onclick = () => addProjects(nextBuilds(3));
    $("wl-one").onclick = () => addProjects([$("wl-pick").value]);
    $("wl-clear").onclick = () => save(load().filter((x) => !x.got));
    $("wl-copy").onclick = async () => {
      const text = shoppingText(load());
      try { await navigator.clipboard.writeText(text); G.toast("📋 Copied. Paste it into your notes or a shop's search."); }
      catch (e) { const t = document.createElement("textarea"); t.value = text; t.rows = 8; t.className = "wish-text"; $("wl-copy").closest(".card").append(t); t.select(); }
    };
  }

  window.Wishlist = { render, splitQty, addProject };
  document.addEventListener("parts-changed", render);
  render();
})();
