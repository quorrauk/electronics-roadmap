// My parts: a picture card for each part you own: its name, what it has, what it can do and
// which builds use it. Add one by hand, save one from the scanner's AI identify, or load a
// parts file (see "Parts file" in docs/architecture.md).
// Saved per profile as "myparts": [{ id, name, q, cats, match, has, can, note, warn, unsure, link, pics, at }].
(function () {
  const { $, $$, esc } = EB;
  const PIC = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
  const PIC_MAX = 3, PIC_LEN = 150000, FILE_LEN = 8e6;
  // Backups skip anything over 2 MB, so the whole list stays safely under that.
  const LIST_MAX = 1.8e6;
  const cats = () => EB.PART_CATS || [];
  const load = () => { const l = EB.get("myparts", []); return Array.isArray(l) ? l : []; };
  const today = () => new Date().toISOString().slice(0, 10);
  const guessCats = (text) => cats().filter((c) => c.re.test(text)).map((c) => c.id);

  // The headings on My parts, in the order they're shown. A part's group comes from its name, so
  // cards loaded or typed in earlier are grouped too. Names are tried by "turn" (1 unless given):
  // tools first, so an "LED screwdriver" is a tool, and boards last, so a "USB cable for the
  // control board" is a cable. A name that fits nothing goes by its kinds of part (cats).
  const GROUPS = [
    { id: "boards", icon: "🧠", name: "Boards", turn: 2, re: /arduino|esp32|esp8266|\bxiao\b|\buno\b|\bnano\b|\bpico\b|raspberry|micro:bit|control board/i, cats: ["mcu", "s3cam", "pi"] },
    { id: "breadboards", icon: "🍞", name: "Breadboards and protoboards", re: /breadboard|perfboard|stripboard|prototype board|gpio extension/i, cats: ["bread", "pcb"] },
    { id: "wires", icon: "🔌", name: "Wires, cables and connectors", re: /jumper|cable|\bwires?\b|header strip|header pins|connector|\bjst\b|usb-c socket/i, cats: [] },
    { id: "resistors", icon: "〰️", name: "Resistors", re: /\bresistors?\b/i, cats: [] },
    { id: "capacitors", icon: "🥫", name: "Capacitors", re: /\bcapacitors?\b/i, cats: [] },
    { id: "diodes", icon: "➡️", name: "Diodes", re: /\bdiodes?\b|\b1n\d{3,4}/i, cats: [] },
    { id: "transistors", icon: "🎚️", name: "Transistors", re: /transistor|mosfet/i, cats: ["fet"] },
    { id: "chips", icon: "🔲", name: "Chips", re: /shift register|74hc|\b555\b|op-?amp|logic gate/i, cats: ["ic555"] },
    { id: "leds", icon: "💡", name: "LEDs and lights", re: /\bleds?\b|neopixel|ws2812/i, cats: ["leds", "pixels"] },
    { id: "displays", icon: "🖥️", name: "Displays", re: /display|\bo?led screen|\blcd\b|\be-?paper/i, cats: ["display"] },
    { id: "sensors", icon: "📡", name: "Sensors", re: /sensor|mpu-?6050|\bpir\b|\bdht\d|\bbm[ep]\d|\bldr\b|photoresistor|thermistor|accelerometer|gyro|radar|vibration switch|tilt switch|microphone|\bgps\b/i, cats: ["env", "imu", "range", "thermal", "body", "light", "hall", "mic", "gps"] },
    { id: "controls", icon: "🎛️", name: "Buttons, knobs and switches", re: /button|switch|keypad|joystick|potentiometer|rotary encoder|knob/i, cats: ["input"] },
    { id: "wireless", icon: "📶", name: "Remotes, RFID and NFC", re: /remote|infrared receiver|\bir receiver|rfid|\bnfc\b|\blora\b/i, cats: ["rfid"] },
    { id: "sound", icon: "🔊", name: "Sound", re: /speaker|buzzer|amplifier|\bamp\b|dfplayer/i, cats: ["audio"] },
    { id: "motors", icon: "⚙️", name: "Motors, servos and relays", re: /motor|servo|stepper|\brelay|solenoid|fan blade/i, cats: ["servo", "motor"] },
    { id: "power", icon: "🔋", name: "Power and batteries", re: /batter|\blipo\b|power|charger|regulator|\bbuck\b|\bboost\b/i, cats: ["lipo", "charger", "power"] },
    { id: "tools", icon: "🛠️", name: "Tools", turn: 0, re: /screwdriver|\bsolder(ing)?\b|desolder|multimeter|insulating tape|electrical tape|heat gun|helping hands|tweezers|pliers|cutters|crimp|printer/i, cats: ["meter", "iron", "printer"] },
    { id: "fixings", icon: "🔩", name: "Screws, inserts and feet", re: /\bscrews?\b|insert|\bnuts?\b|\bbolts?\b|washers?|standoff|rubber feet/i, cats: [] },
    { id: "other", icon: "🧩", name: "Other", re: /$^/, cats: [] }
  ];
  const turns = GROUPS.slice().sort((a, b) => (a.turn ?? 1) - (b.turn ?? 1));
  const groupOf = (p) => turns.find((g) => g.re.test(p.name)) || GROUPS.find((g) => g.cats.some((c) => p.cats.includes(c))) || GROUPS[GROUPS.length - 1];

  // Save the list. Returns false, and changes nothing, when it won't fit.
  function save(list) {
    const text = JSON.stringify(list);
    if (text.length > LIST_MAX) { EB.toast("Your parts list is full. Remove some pictures to make room."); return false; }
    EB.set("myparts", list);
    return JSON.stringify(load()) === text; // set() has already said so if storage is full
  }

  const str = (v, n) => typeof v === "string" ? v.trim().slice(0, n) : "";
  const strs = (v, n, len) => (Array.isArray(v) ? v : []).map((x) => str(x, len)).filter(Boolean).slice(0, n);
  // Keep only what a part is allowed to hold, whatever the file says.
  function clean(p) {
    if (!p || typeof p !== "object") return null;
    const name = str(p.name, 100);
    if (!name) return null;
    const known = new Set(cats().map((c) => c.id)), given = strs(p.cats, 5, 20).filter((c) => known.has(c));
    return {
      id: str(p.id, 60).toLowerCase().replace(/[^a-z0-9-]+/g, "-") || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60),
      name, q: Math.min(9999, Math.max(1, Math.round(+p.q) || 1)),
      cats: given.length ? given : guessCats(name), match: strs(p.match, 10, 40).filter((w) => w.length > 2),
      has: strs(p.has, 14, 240), can: strs(p.can, 14, 240), note: str(p.note, 2500), warn: str(p.warn, 400), unsure: str(p.unsure, 400),
      link: /^https:\/\/[^\s"'<>]+$/.test(p.link || "") ? p.link.slice(0, 300) : "",
      pics: (Array.isArray(p.pics) ? p.pics : []).filter((x) => typeof x === "string" && x.length <= PIC_LEN && PIC.test(x)).slice(0, PIC_MAX),
      at: /^\d{4}-\d\d-\d\d$/.test(p.at || "") ? p.at : today()
    };
  }

  function tickBox(ps) { const box = EB.partsBox(); ps.forEach((p) => p.cats.forEach((c) => { if (!box.has(c)) EB.setPart(c, true); })); }

  // Load a parts file. A part you already have is brought up to date, and keeps your quantity.
  // Returns { added, updated }.
  EB.importParts = function (obj) {
    if (!obj || obj.app !== "sparkbench-parts" || !Array.isArray(obj.parts)) throw new Error("That isn't a Sparkbench parts file.");
    const ps = obj.parts.slice(0, 300).map(clean).filter(Boolean), list = load(), r = { added: 0, updated: 0 };
    if (!ps.length) throw new Error("There are no parts in that file.");
    ps.forEach((p) => {
      const i = list.findIndex((x) => x.id === p.id);
      if (i < 0) { list.push(p); r.added++; } else { list[i] = { ...p, q: list[i].q, at: list[i].at, pics: p.pics.length ? p.pics : list[i].pics }; r.updated++; }
    });
    if (!save(list)) throw new Error("There isn't enough room for those parts, so nothing was added.");
    tickBox(ps);
    return r;
  };
  EB.myPartsCount = () => load().reduce((n, p) => n + p.q, 0);

  // Match on the part's own words when it has some ("MPU6050"), otherwise on its kind of part.
  function fits(p, line) {
    if (p.match.length) { const s = line.toLowerCase(); return p.match.some((w) => s.includes(w.toLowerCase())); }
    return cats().some((c) => p.cats.includes(c.id) && c.re.test(line));
  }
  // The parts you own that a build's parts line names, for the parts list on each build.
  EB.myPartsFor = (line) => load().filter((p) => p.match.length && fits(p, line)).slice(0, 3);
  const usedIn = (p) => ((window.ROADMAP || {}).projects || []).filter((x) => (x.parts || []).some((line) => fits(p, line)));
  const wished = (p) => EB.get("wishlist", []).filter((w) => !w.got && p.match.length && fits(p, w.n));

  // Shrink a photo to a small JPEG, so plenty of parts fit in the app's storage.
  function shrink(src) {
    return new Promise((ok, bad) => {
      const im = new Image();
      im.onerror = () => bad(new Error("That file isn't a picture I can read."));
      im.onload = () => {
        const k = Math.min(1, 480 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
        const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        ok(c.toDataURL("image/jpeg", 0.7));
      };
      im.src = src;
    });
  }
  async function shrinkFile(f) { const url = URL.createObjectURL(f); try { return await shrink(url); } finally { URL.revokeObjectURL(url); } }

  // The scanner's AI identify hands a part over with this: { pic, note }.
  let draft = null;
  EB.draftPart = async function (d) {
    draft = { note: str(d.note, 2500), pics: [] };
    try { if (d.pic) draft.pics.push(await shrink(d.pic)); } catch (e) { /* save it without a picture */ }
    location.hash = "#myparts";
  };

  EB.screen("myparts", function (root) {
    let q = "", editing = null; // null, "" for a new part, or the id of the part being edited
    let form = null;            // what's typed in the open form
    const open = new Set();     // ids of the open cards
    const groupOpen = new Map(); // group id → true or false, once you've opened or closed it
    const showPart = (id) => { open.add(id); const p = load().find((x) => x.id === id); if (p) groupOpen.set(groupOf(p).id, true); };

    const card = (p) => {
      const kinds = p.cats.map((id) => cats().find((c) => c.id === id)).filter(Boolean);
      const uses = usedIn(p), wish = wished(p), ul = (xs) => `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
      return `<details class="card mypart" data-id="${esc(p.id)}"${open.has(p.id) ? " open" : ""}><summary>
          ${p.pics[0] ? `<img src="${p.pics[0]}" alt="">` : `<span class="mp-ic" aria-hidden="true">${(kinds[0] || groupOf(p)).icon}</span>`}
          <span><b>${esc(p.name)}</b><small>${p.q > 1 ? `${p.q} of them · ` : ""}${kinds.map((c) => esc(c.name)).join(", ") || groupOf(p).name}</small></span></summary>
        ${p.unsure ? `<p class="warn">🔎 Not certain yet: ${esc(p.unsure)}</p>` : ""}
        ${p.warn ? `<p class="warn">⚠️ ${esc(p.warn)}</p>` : ""}
        ${p.pics.length ? `<div class="mp-pics">${p.pics.map((x, i) => `<img src="${x}" alt="Picture ${i + 1} of ${esc(p.name)}">`).join("")}</div>` : ""}
        ${p.has.length ? `<h4>What it has</h4>${ul(p.has)}` : ""}${p.can.length ? `<h4>What it can do</h4>${ul(p.can)}` : ""}
        ${p.note ? `<div class="mp-note">${EB.AI.md(p.note)}</div>` : ""}
        ${uses.length ? `<h4>${p.match.length ? "Builds that use it" : "Builds that use this kind of part"} <small>${uses.length}</small></h4><p class="mp-uses">${uses.slice(0, 8).map((b) => `<a href="${EB.hasBuild(b.id) ? "#build/" + encodeURIComponent(b.id) : EB.guideUrl(b.id)}"${EB.hasBuild(b.id) ? "" : " data-ext"}>${esc(b.title)}</a>`).join("")}${uses.length > 8 ? `<span class="hint">and ${uses.length - 8} more</span>` : ""}</p>` : ""}
        ${wish.length ? `<p class="hint">On your wishlist: ${wish.map((w) => esc(w.n)).join(", ")}</p><button class="btn small ghost" data-mp-got>🛒 Tick off my wishlist</button>` : ""}
        ${p.link ? `<p><a href="${esc(p.link)}" data-ext>More about this part ↗</a></p>` : ""}
        <div class="row"><span class="wish-qty"><button class="btn small ghost" data-mp-q="-1" aria-label="One fewer">−</button><b>${p.q}</b><button class="btn small ghost" data-mp-q="1" aria-label="One more">+</button></span>
          <button class="btn small ghost" data-mp-edit>✏️ Edit</button><button class="btn small ghost" data-mp-del>✕ Remove</button></div></details>`;
    };
    const formHtml = () => `<form class="card mp-form" id="mp-form"><h3>${editing ? "Edit part" : "Add a part"}</h3>
        <label>Name<input id="mp-name" required maxlength="100" value="${esc(form.name)}" placeholder="e.g. MPU6050 motion sensor"></label>
        <label>How many<input id="mp-qty" type="number" min="1" max="9999" value="${form.q}"></label>
        <label>What it has <small>(one per line)</small><textarea id="mp-has" rows="3" placeholder="3-axis accelerometer">${esc(form.has.join("\n"))}</textarea></label>
        <label>What it can do <small>(one per line)</small><textarea id="mp-can" rows="3" placeholder="Tell which way up it is">${esc(form.can.join("\n"))}</textarea></label>
        <label>Notes<textarea id="mp-note" rows="3">${esc(form.note)}</textarea></label>
        ${form.pics.length ? `<div class="mp-pics">${form.pics.map((x, i) => `<figure><img src="${x}" alt="Picture ${i + 1}"><button type="button" class="btn small ghost" data-mp-pic="${i}" aria-label="Remove picture ${i + 1}">✕</button></figure>`).join("")}</div>` : ""}
        <div class="row">${form.pics.length < PIC_MAX ? `<label class="btn ghost">📷 Add a picture<input type="file" accept="image/*" id="mp-photo" hidden></label>` : ""}
          <button class="btn">Save</button><button type="button" class="btn ghost" id="mp-cancel">Cancel</button></div></form>`;
    const lines = (id) => $(id, root).value.split("\n").map((s) => s.trim()).filter(Boolean);
    const readForm = () => { form = { ...form, name: $("#mp-name", root).value.trim(), q: +$("#mp-qty", root).value || 1, has: lines("#mp-has"), can: lines("#mp-can"), note: $("#mp-note", root).value }; };
    const startForm = (id, from) => { editing = id; form = { name: "", q: 1, has: [], can: [], note: "", pics: [], ...from }; form.pics = [...form.pics]; };
    const stopForm = () => { editing = null; form = null; };
    // Change one part, save and redraw.
    const change = (id, fn) => { const l = load(), p = l.find((x) => x.id === id); if (p) { fn(p, l); save(l); } render(); };

    function listHtml(list) {
      const s = q.toLowerCase().trim(), shown = list.filter((p) => !s || [p.name, p.note, ...p.has, ...p.can, ...p.match].join(" ").toLowerCase().includes(s));
      if (!list.length) return `<p class="hint">No parts here yet. Got a pile of new bits? Photograph them, a few at a time, with any printed numbers showing.</p>`;
      if (!shown.length) return `<p class="hint">None of your parts match that.</p>`;
      shown.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
      // A long list starts with its groups closed, so you can see them all. A search opens them.
      return GROUPS.map((g) => {
        const ps = shown.filter((p) => groupOf(p) === g);
        if (!ps.length) return "";
        const isOpen = s ? true : groupOpen.get(g.id) ?? list.length <= 8;
        return `<details class="mp-group" data-group="${g.id}"${isOpen ? " open" : ""}><summary><h2><span aria-hidden="true">${g.icon}</span> ${g.name} <small>${ps.length}</small></h2></summary>${ps.map(card).join("")}</details>`;
      }).join("");
    }
    function drawList() {
      const box = $("#mp-list", root); box.innerHTML = listHtml(load());
      $$(".mp-group", box).forEach((d) => $("summary", d).addEventListener("click", () => { if (!q.trim()) groupOpen.set(d.dataset.group, !d.open); }));
      $$(".mypart", box).forEach((d) => {
        const id = d.dataset.id;
        d.addEventListener("toggle", () => { if (d.open) open.add(id); else open.delete(id); });
        $$("[data-mp-q]", d).forEach((b) => b.onclick = () => change(id, (p) => { p.q = Math.min(9999, Math.max(1, p.q + +b.dataset.mpQ)); }));
        $("[data-mp-edit]", d).onclick = () => { startForm(id, load().find((x) => x.id === id)); render(); $("#mp-form", root).scrollIntoView({ block: "start" }); };
        const del = $("[data-mp-del]", d);
        del.onclick = () => { if (!del.dataset.sure) { del.dataset.sure = "1"; del.textContent = "Tap again to remove"; return; } if (editing === id) stopForm(); change(id, (p, l) => l.splice(l.indexOf(p), 1)); };
        const got = $("[data-mp-got]", d);
        if (got) got.onclick = () => { const p = load().find((x) => x.id === id), ks = new Set(wished(p).map((w) => w.k)); EB.set("wishlist", EB.get("wishlist", []).map((w) => ks.has(w.k) ? { ...w, got: true } : w)); EB.toast("🛒 Ticked off your wishlist"); render(); };
      });
    }
    function render() {
      const list = load();
      root.innerHTML = `<a class="btn small ghost" href="#paths">← Projects</a><h1>📦 My parts</h1>
        <p class="lead">Every part you own: what it looks like, what it has, what it can do and which builds use it.</p>
        <div class="card"><p><b>${list.length} kind${list.length === 1 ? "" : "s"} of part</b> · ${EB.myPartsCount()} in total</p>
          <div class="row"><label class="btn">📥 Load a parts file<input type="file" accept=".json,application/json" id="mp-file" hidden></label>
            <button class="btn ghost" id="mp-new">➕ Add one</button><a class="btn ghost" href="#scanner">🔍 Scan one</a></div>
          <p class="hint">Loading a file adds new parts and updates ones you already have. It also ticks them in your parts box.</p><div id="mp-msg" role="status"></div></div>
        ${form ? formHtml() : ""}
        ${list.length > 4 ? `<input id="mp-q" type="search" placeholder="Search your parts…" aria-label="Search your parts" autocomplete="off" value="${esc(q)}">` : ""}
        <div id="mp-list"></div>`;
      drawList();
      $("#mp-file", root).onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        let msg;
        try {
          if (f.size > FILE_LEN) throw new Error("That file is too big to be a parts file.");
          let obj; try { obj = JSON.parse(await f.text()); } catch (x) { throw new Error("That isn't a Sparkbench parts file."); }
          const r = EB.importParts(obj);
          msg = `<p class="ok">✔ ${r.added} part${r.added === 1 ? "" : "s"} added${r.updated ? `, ${r.updated} updated` : ""}.</p>`;
        } catch (err) { msg = `<p class="warn">${esc(err.message)}</p>`; }
        render(); $("#mp-msg", root).innerHTML = msg;
      };
      $("#mp-new", root).onclick = () => { startForm("", {}); render(); $("#mp-name", root).focus(); };
      if ($("#mp-q", root)) $("#mp-q", root).oninput = (e) => { q = e.target.value; drawList(); };
      if (!form) return;
      $("#mp-cancel", root).onclick = () => { stopForm(); render(); };
      $$("[data-mp-pic]", root).forEach((b) => b.onclick = () => { readForm(); form.pics.splice(+b.dataset.mpPic, 1); render(); });
      if ($("#mp-photo", root)) $("#mp-photo", root).onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        try { const pic = await shrinkFile(f); if (!form) return; readForm(); form.pics.push(pic); render(); } catch (err) { EB.toast(esc(err.message)); }
      };
      $("#mp-form", root).onsubmit = (e) => {
        e.preventDefault(); readForm();
        const l = load(), i = editing ? l.findIndex((x) => x.id === editing) : -1, was = l[i];
        const renamed = was && was.name !== form.name;
        const p = clean({ ...was, ...form, ...(renamed ? { cats: guessCats(form.name), match: [] } : {}) });
        if (!p) return;
        if (i < 0) for (let n = 2, base = p.id; l.some((x) => x.id === p.id); n++) p.id = `${base}-${n}`;
        if (i < 0) l.push(p); else l[i] = p;
        if (!save(l)) return;
        tickBox([p]); showPart(p.id); stopForm(); render(); EB.toast("📦 Saved to your parts");
      };
    }
    EB.onShow("myparts", () => { 
      const id = decodeURIComponent(location.hash.split("/")[1] || ""); // #myparts/<id> opens that card
      if (draft) { startForm("", draft); draft = null; }
      if (id) { showPart(id); q = ""; }
      render();
      const d = id && $$(".mypart", root).find((x) => x.dataset.id === id);
      if (d) setTimeout(() => d.scrollIntoView({ block: "start" }));
    });
  });
})();
