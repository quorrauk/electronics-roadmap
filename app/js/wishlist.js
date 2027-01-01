// Wishlist: parts to buy, with quantities. Matches the website's Player HQ wishlist.
// Add common components, or the parts a build needs (minus what's in your parts box),
// copy the list when you go shopping, and tick each one off when it arrives.
// Ticking one off also ticks its kind in your parts box.
// Saved per profile as "wishlist": [{ k, n, q, cat, for: [titles], note, got }].
(function () {
  const { $, $$, esc } = EB;
  const RD = window.ROADMAP || {};
  const COMMON = RD.commonParts || [];
  const byId = Object.fromEntries((RD.projects || []).map((p) => [p.id, p]));
  const cats = () => EB.PART_CATS || [];

  const load = () => EB.get("wishlist", []);
  const save = (l) => EB.set("wishlist", l);

  // "2× SG90 / MG90S servos" → { q: 2, n: "SG90 / MG90S servos" }
  function splitQty(line) {
    const m = String(line).match(/^\s*(\d+)\s*[×x]\s*(.+)$/i);
    return m ? { q: +m[1], n: m[2].trim() } : { q: 1, n: String(line).trim() };
  }
  const keyOf = (n) => "l:" + n.toLowerCase().replace(/\s+/g, " ").trim();

  // Add the parts these builds need that aren't in your parts box. Returns counts.
  EB.wishAddProjects = function (ps) {
    const list = load(), box = EB.partsBox(), r = { added: 0, already: 0, own: 0 };
    ps.forEach((p) => (p.parts || []).forEach((line) => {
      if (/\byou have\b|\byour\b/i.test(line)) { r.own++; return; } // "ESP32-C6 (you have one)"
      const ids = cats().filter((c) => c.re.test(line)).map((c) => c.id);
      if (!ids.length) return; // everyday bits: tape, card, craft materials
      if (ids.every((id) => box.has(id))) { r.own++; return; }
      const { q, n } = splitQty(line), k = keyOf(n);
      const have = list.find((x) => x.k === k);
      if (have) { if (!have.for.includes(p.title)) have.for.push(p.title); r.already++; return; }
      list.push({ k, n, q, cat: ids[ids.length - 1], for: [p.title], note: "", got: false });
      r.added++;
    }));
    save(list);
    const bits = [`<b>Added ${r.added} part${r.added === 1 ? "" : "s"}</b> to your wishlist`];
    if (r.already) bits.push(`${r.already} already on it`);
    if (r.own) bits.push(`${r.own} you own`);
    EB.toast("🛒 " + bits.join(" · ") + ` · <a href="#wishlist">open</a>`);
    return r;
  };
  // Add parts from somewhere other than a build: [{ n, q, cat, note }], for the thing named in "title".
  // A part that's already there keeps the larger quantity, because parts get reused. Returns how many were new.
  EB.wishAdd = function (items, title) {
    const list = load(); let added = 0;
    items.forEach(({ n, q, cat, note }) => {
      const k = keyOf(n), have = list.find((x) => x.k === k);
      if (!have) { list.push({ k, n, q: q || 1, cat: cat || "", for: [title], note: note || "", got: false }); added++; return; }
      if (!have.for.includes(title)) have.for.push(title);
      if (have.got) { have.got = false; have.q = q || 1; added++; } else have.q = Math.max(have.q, q || 1);
    });
    save(list);
    return added;
  };
  function addCommon(id) {
    let item;
    COMMON.some(([, items]) => (item = items.find((x) => x[0] === id)));
    if (!item) return;
    const list = load(), k = "c:" + id, have = list.find((x) => x.k === k);
    if (have) { have.q += item[2]; have.got = false; } else list.push({ k, n: item[1], q: item[2], cat: item[3], for: [], note: item[4], got: false });
    save(list);
  }
  function nextBuilds(n) {
    const b = EB.built ? EB.built() : new Set();
    return (RD.path || []).flat().filter((id) => byId[id] && !b.has(id)).slice(0, n).map((id) => byId[id]);
  }
  const toBuyText = (l) => { const rows = l.filter((x) => !x.got).map((x) => `- ${x.q} × ${x.n}${x.for.length ? ` (for ${x.for.join(", ")})` : ""}`); return `Electronics wishlist (${rows.length} to buy)\n${rows.join("\n")}\n`; };
  EB.wishCount = () => load().filter((x) => !x.got).length;

  // Buttons anywhere in the app: data-wish-proj="<project id>" adds that build's parts.
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-wish-proj]");
    if (!b) return;
    e.preventDefault();
    const ps = b.dataset.wishProj.split(",").map((id) => byId[id]).filter(Boolean);
    if (ps.length) EB.wishAddProjects(ps);
  });

  EB.screen("wishlist", function (root) {
    let view = "buy";
    function render() {
      const wasOpen = $$("details", root).map((d) => d.open); // keep sections open across re-renders
      const list = load(), b = EB.built ? EB.built() : new Set();
      const toBuy = list.filter((x) => !x.got).length, got = list.length - toBuy;
      const shown = list.filter((x) => (view === "buy" ? !x.got : view === "got" ? x.got : true));
      const order = cats().map((c) => c.id).concat([""]);
      const groups = order.map((id) => [id, shown.filter((x) => (x.cat || "") === id)]).filter(([, xs]) => xs.length);
      const onList = new Set(list.map((x) => x.k));
      const next = nextBuilds(3);
      const row = (x) => { const i = list.indexOf(x);
        return `<li class="wish${x.got ? " got" : ""}"><label class="wish-tick"><input type="checkbox" data-got="${i}"${x.got ? " checked" : ""}><span><b>${esc(x.n)}</b>${x.note ? `<small>${esc(x.note)}</small>` : ""}${x.for.length ? `<small>For: ${x.for.map(esc).join(", ")}</small>` : ""}</span></label>
          <span class="wish-qty"><button class="btn small ghost" data-dq="${i}" aria-label="One fewer">−</button><b>${x.q}</b><button class="btn small ghost" data-uq="${i}" aria-label="One more">+</button><button class="btn small ghost" data-rm="${i}" aria-label="Remove">✕</button></span></li>`; };
      const pick = [...(RD.path || []).map((ids, s) => [`Stage ${s + 1}`, ids]), ...(RD.side || []).map((g) => [g.title, g.ids]), ...(RD.degree || []).map((g) => [g.title, g.ids])];

      root.innerHTML = `<a class="btn small ghost" href="#paths">← Projects</a><h1>🛒 Wishlist</h1>
        <p class="lead">Parts to buy, with how many. Add what your next builds need or pick common components, copy the list when you shop, and tick each one off when it arrives. Ticking it off also puts it in your parts box.</p>
        <div class="card"><p><b>${toBuy} to buy</b> · ${got} bought</p>
          <div class="row">${[["buy", "To buy"], ["got", "Bought"], ["all", "All"]].map(([v, t]) => `<button class="btn small${view === v ? "" : " ghost"}" data-view="${v}">${t}</button>`).join("")}</div>
          <div class="row"><button class="btn small ghost" id="wl-copy"${toBuy ? "" : " disabled"}>📋 Copy shopping list</button><button class="btn small ghost" id="wl-clear"${got ? "" : " disabled"}>🧹 Clear bought</button></div><div id="wl-out"></div></div>
        ${shown.length ? groups.map(([id, xs]) => { const c = cats().find((x) => x.id === id); return `<h3>${c ? `${c.icon} ${esc(c.name)}` : "🧩 Other bits"}</h3><ul class="wish-list">${xs.map(row).join("")}</ul>`; }).join("")
          : `<p class="hint">${list.length ? (view === "buy" ? "🎉 Nothing left to buy." : "Nothing here yet.") : "Your wishlist is empty. Add your next builds' parts or some common components below."}</p>`}
        <form class="wish-add" id="wl-form"><input id="wl-name" placeholder="Add anything, e.g. 100 nF capacitors" aria-label="Part name" required><input id="wl-q" type="number" min="1" value="1" aria-label="Quantity"><button class="btn small">Add</button></form>
        <details class="card" open><summary>🔧 Add what your builds need</summary>
          <p class="hint">It reads each build's parts list and leaves out the kinds of part already in your parts box.</p>
          <div class="row"><button class="btn small" ${next.length ? `data-wish-proj="${next.map((p) => p.id).join(",")}"` : "disabled"}>➕ Parts for my next ${next.length || 3} builds</button></div>
          ${next.length ? `<p class="hint">${next.map((p) => esc(p.title)).join(" · ")}</p>` : ""}
          <div class="row"><select id="wl-pick" aria-label="Pick a build">${pick.map(([t, ids]) => `<optgroup label="${esc(t)}">${ids.filter((id) => byId[id] && (byId[id].parts || []).length).map((id) => `<option value="${id}">${b.has(id) ? "✅ " : ""}${esc(byId[id].title)}</option>`).join("")}</optgroup>`).join("")}</select>
          <button class="btn small ghost" id="wl-one">➕ Add its parts</button></div></details>
        <details class="card"><summary>🧺 Common components</summary>
          <p class="hint">The bits almost every build uses. Tap to add; tap again to add another lot.</p>
          ${COMMON.map(([title, items]) => `<h4>${esc(title)}</h4><div class="wish-common">${items.map(([id, n, q, , note]) => `<button class="wish-c${onList.has("c:" + id) ? " on" : ""}" data-add="${id}"><span>${onList.has("c:" + id) ? "✓" : "＋"}</span><span><b>${esc(n)}</b><small>${q > 1 ? `${q} · ` : ""}${esc(note)}</small></span></button>`).join("")}</div>`).join("")}</details>`;

      $$("details", root).forEach((d, i) => { if (i < wasOpen.length) d.open = wasOpen[i]; });
      $$("[data-view]", root).forEach((x) => x.onclick = () => { view = x.dataset.view; render(); });
      $$("[data-got]", root).forEach((cb) => cb.onchange = () => {
        const l = load(), x = l[+cb.dataset.got]; x.got = cb.checked; save(l);
        if (x.got && x.cat && !EB.partsBox().has(x.cat)) EB.setPart(x.cat, true); // you own one now
        render();
      });
      const bump = (attr, d) => $$(`[${attr}]`, root).forEach((x) => x.onclick = () => { const l = load(), it = l[+x.getAttribute(attr)]; it.q = Math.max(1, it.q + d); save(l); render(); });
      bump("data-uq", 1); bump("data-dq", -1);
      $$("[data-rm]", root).forEach((x) => x.onclick = () => { const l = load(); l.splice(+x.dataset.rm, 1); save(l); render(); });
      $$("[data-add]", root).forEach((x) => x.onclick = () => { addCommon(x.dataset.add); EB.toast("🛒 Added to your wishlist"); render(); });
      $("#wl-form", root).onsubmit = (e) => {
        e.preventDefault();
        const n = $("#wl-name", root).value.trim(); if (!n) return;
        const l = load(), k = keyOf(n), q = Math.max(1, +$("#wl-q", root).value || 1), have = l.find((x) => x.k === k);
        if (have) { have.q += q; have.got = false; } else l.push({ k, n, q, cat: (cats().find((c) => c.re.test(n)) || {}).id || "", for: [], note: "", got: false });
        save(l); render();
      };
      $("#wl-one", root).onclick = () => { EB.wishAddProjects([byId[$("#wl-pick", root).value]].filter(Boolean)); render(); };
      $("[data-wish-proj]", root) && $("[data-wish-proj]", root).addEventListener("click", () => setTimeout(render));
      $("#wl-clear", root).onclick = () => { save(load().filter((x) => !x.got)); render(); };
      $("#wl-copy", root).onclick = async () => {
        const text = toBuyText(load());
        try { await navigator.clipboard.writeText(text); EB.toast("📋 Copied. Paste it into your notes or a shop's search."); }
        catch (e) { $("#wl-out", root).innerHTML = `<textarea rows="8" class="wish-text" readonly>${esc(text)}</textarea>`; $("#wl-out textarea", root).select(); }
      };
    }
    EB.onShow("wishlist", render);
  });
})();
