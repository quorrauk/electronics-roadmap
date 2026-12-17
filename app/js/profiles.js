// Profiles: several learners on one device, each with their own XP, badges and lessons.
EB.screen("profiles", function (root) {
  const { $, $$, esc } = EB;
  const AVATARS = ["🧑‍🔧", "👩‍🔬", "👨‍💻", "🦾", "🤖", "🦇", "🐾", "🚀", "⚡", "🧙", "🦊", "🐉"];
  let adding = false, editing = null, armed = null;
  function form(p) {
    return `<form class="card" id="pf-form"><h3>${p ? "Edit profile" : "New profile"}</h3>
      <label>Name <input id="pf-name" maxlength="24" value="${p ? esc(p.name) : ""}" placeholder="e.g. Sam" autocomplete="off"></label>
      <div class="avpick">${AVATARS.map((a) => `<button type="button">${a}</button>`).join("")}</div>
      <div class="row"><button class="btn" type="submit">Save</button><button class="btn ghost" type="button" id="pf-cancel">Cancel</button></div></form>`;
  }
  function render() {
    const cur = EB.profile().id;
    const list = EB.profiles();
    root.innerHTML = `<h1>👥 Profiles</h1>
      <p class="lead">Each person gets their own XP, badges, lessons, circuits and whiteboard on this device.</p>
      <div class="profiles">${list.map((p) => {
        const L = EB.levelOf(EB.xpOf(p.id));
        return `<div class="card prof${p.id === cur ? " cur" : ""}"><span class="av">${esc(p.avatar)}</span>
          <div class="pinfo"><b>${esc(p.name)}</b><small>Level ${L.n} ${esc(L.title)} · ${EB.xpOf(p.id)} XP${p.id === cur ? " · active" : ""}</small></div>
          <div class="pbtns">${p.id === cur ? "" : `<button class="btn small" data-use="${p.id}">Switch</button>`}
          <button class="btn small ghost" data-edit="${p.id}">Edit</button>
          ${p.id === cur || list.length < 2 ? "" : `<button class="btn small ghost danger" data-del="${p.id}">${armed === p.id ? "Tap to confirm" : "Delete"}</button>`}</div></div>`;
      }).join("")}</div>
      ${adding || editing ? form(editing ? list.find((p) => p.id === editing) : null) : `<button class="btn" id="pf-add">➕ Add a profile</button>`}`;
    $$("[data-use]", root).forEach((b) => b.onclick = () => EB.switchProfile(b.dataset.use));
    $$("[data-edit]", root).forEach((b) => b.onclick = () => { editing = b.dataset.edit; adding = false; render(); });
    $$("[data-del]", root).forEach((b) => b.onclick = () => {
      if (armed !== b.dataset.del) { armed = b.dataset.del; render(); setTimeout(() => { armed = null; }, 4000); return; }
      EB.removeProfile(b.dataset.del); armed = null; EB.toast("Profile deleted"); render();
    });
    const add = $("#pf-add"); if (add) add.onclick = () => { adding = true; render(); };
    const f = $("#pf-form");
    if (f) {
      let av = editing ? (list.find((p) => p.id === editing) || {}).avatar : AVATARS[list.length % AVATARS.length];
      $$(".avpick button", f).forEach((b) => {
        b.classList.toggle("on", b.textContent === av);
        b.onclick = () => { av = b.textContent; $$(".avpick button", f).forEach((x) => x.classList.toggle("on", x === b)); };
      });
      $("#pf-name").focus();
      f.onsubmit = (e) => {
        e.preventDefault();
        const name = $("#pf-name").value.trim();
        if (!name) { EB.toast("Give the profile a name"); return; }
        if (editing) EB.updateProfile(editing, { name, avatar: av });
        else { EB.addProfile(name, av); EB.toast("Profile added. Tap Switch to use it."); }
        adding = false; editing = null; render();
      };
      $("#pf-cancel").onclick = () => { adding = false; editing = null; render(); };
    }
  }
  EB.onShow("profiles", render);
});
