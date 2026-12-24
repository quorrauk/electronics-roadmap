// Settings: backup, restore, delete my data, privacy and about.
EB.screen("settings", function (root) {
  const { $, esc } = EB;
  function render() {
    const hasKey = !!EB.get("key", "");
    root.innerHTML = `<h1>⚙️ Settings</h1>
      <div class="card"><h3>Your progress (${esc(EB.profile().avatar)} ${esc(EB.profile().name)})</h3>
        <p class="hint">Everything is stored on this device${EB.syncOn && EB.syncOn() ? " and shared with your other devices by sync" : ". There's no account, and nothing is uploaded unless you turn on sync"}. Backups hold this profile's progress. <a href="#profiles">Manage profiles</a></p>
        <div class="row"><button class="btn" id="st-export">⬇️ Back up to a file</button>
        <label class="btn ghost">⬆️ Restore from a file<input type="file" accept="application/json,.json" id="st-import" hidden></label></div></div>
      ${EB.syncCardHtml ? EB.syncCardHtml() : ""}
      ${EB.backupCardHtml ? EB.backupCardHtml() : ""}
      ${EB.lookCardHtml ? EB.lookCardHtml() : ""}
      <div class="card"><h3>🔞 18+ builds</h3>
        <p class="hint">Off unless you turn it on. Adds the adult builds (nightlife lights, consent check-in bands, a time-lock box and others) to Builds and to the Sparkfall novel's jobs boards, with their full step-by-step pages. For adults only.</p>
        <label class="check-row"><input type="checkbox" id="st-18"${EB.prefs && EB.prefs().adult18 ? " checked" : ""}> I'm 18 or over: show the 18+ builds</label></div>
      ${EB.updateCardHtml ? EB.updateCardHtml() : ""}
      ${EB.offlineCardHtml ? EB.offlineCardHtml() : ""}
      <div class="card"><h3>⌨️ Keyboard shortcuts</h3><p class="hint">On a PC: <kbd>/</kbd> search, <kbd>n</kbd> next step, <kbd>b</kbd> back, <kbd>w</kbd> whiteboard, <kbd>s</kbd> bookmark, <kbd>r</kbd> read aloud, <kbd>?</kbd> all shortcuts.</p></div>
      <div class="card"><h3>AI identify</h3>
        <p>${EB.CONFIG.AI_PROXY_URL ? "Uses the Sparkbench AI service. Photos are sent only when you tap Identify." : hasKey ? "An API key is saved on this device." : "No API key saved."}</p>
        ${hasKey ? `<button class="btn small ghost" id="st-key">Remove API key</button>` : ""}</div>
      <div class="card" id="rs-card"><h3>🌱 Reset all and start fresh</h3>
        <p class="hint">Takes ${EB.profiles().length > 1 ? esc(EB.profile().name) + "'s profile" : "you"} back to the very start: XP, levels, badges, streak, lessons, quizzes, builds, degree, coding, maths and Sparkfall.${EB.syncOn && EB.syncOn() ? " Your synced devices reset too." : ""} You can undo it here afterwards.</p>
        <button class="btn ghost danger" id="rs-open">Reset all…</button>
        <div id="rs-sure" hidden>
          <label class="check-row"><input type="checkbox" id="rs-keep"> Keep my notebook, parts box and wishlist</label>
          <p class="hint">Your theme, text size, 18+ switch and sync${EB.profiles().length > 1 ? ", and everyone else's profiles," : ""} stay as they are.${EB.syncOn && EB.syncOn() ? " Update Sparkbench on your other devices first, so they all reset cleanly." : ""}</p>
          <div class="row"><button class="btn ghost danger" id="rs-go">Yes, reset all</button><button class="btn ghost" id="rs-no">Cancel</button></div></div>
        <div id="rs-undo"></div><p class="warn" id="rs-err" hidden></p></div>
      <div class="card"><h3>Delete my data</h3>
        <p class="hint">Removes this profile's XP, badges, lessons, whiteboard and saved circuits from this device, and turns sync off here first so your other devices keep theirs. This can't be undone, so back up first if you want to keep anything.</p>
        <button class="btn ghost danger" id="st-del">🗑 Delete everything</button></div>
      <div class="card"><h3>About</h3>
        <p>Sparkbench ${esc(EB.CONFIG.VERSION)} · ${esc(EB.PLATFORM)}</p>
        <p><a href="privacy.html">Privacy policy</a> · <a href="${EB.CONFIG.SITE_URL}" data-ext>Roadmap website</a></p>
        <p class="hint">Includes the Anthropic TypeScript SDK (MIT/Apache-2.0 licence, see vendor/).</p></div>`;
    if (EB.wireSync) EB.wireSync(root);
    if (EB.wireBackup) EB.wireBackup(root, render);
    if (EB.wireLook) EB.wireLook(root, render);
    const a18 = $("#st-18"); if (a18) a18.onchange = () => { EB.setPref("adult18", a18.checked); EB.toast(a18.checked ? "18+ builds shown" : "18+ builds hidden"); };
    if (EB.wireUpdate) EB.wireUpdate(root);
    if (EB.wireOffline) EB.wireOffline(root);
    $("#st-export").onclick = () => {
      const blob = new Blob([JSON.stringify(EB.exportData(), null, 1)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `sparkbench-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      EB.toast("Backup saved");
    };
    $("#st-import").onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      if (f.size > 5e6) { EB.toast("That file is too big to be a backup."); return; }
      try { EB.importData(JSON.parse(await f.text())); EB.toast("Progress restored"); EB.renderBar(); }
      catch (err) { EB.toast(esc(err.message || "Couldn't read that file.")); }
      e.target.value = "";
    };
    const k = $("#st-key"); if (k) k.onclick = () => { localStorage.removeItem("ebench.key"); EB.toast("API key removed"); render(); };
    const rs = (open) => { $("#rs-sure").hidden = !open; $("#rs-open").hidden = open; };
    const rsRun = (fn) => async (e) => { const b = e.currentTarget; b.disabled = true; $("#rs-err").hidden = true; try { await fn(); } catch (err) { b.disabled = false; $("#rs-err").textContent = err.message || "That didn't work. Try again."; $("#rs-err").hidden = false; } };
    $("#rs-open").onclick = () => { rs(true); $("#rs-no").focus(); };
    $("#rs-no").onclick = () => rs(false);
    $("#rs-go").onclick = rsRun(() => EB.resetAll($("#rs-keep").checked ? ["notes", "parts", "myparts", "wishlist"] : []));
    const undo = $("#rs-undo");
    EB.resetCopies().then((l) => {
      undo.innerHTML = l.map((c, i) => `<div class="row"><button class="btn small ghost" data-undo="${i}">↩️ Undo the reset from ${new Date(c.id).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</button></div>`).join("") + (l.length ? `<p class="hint">Undoing swaps your progress since the reset for what you had before it.</p>` : "");
      undo.querySelectorAll("[data-undo]").forEach((b) => { let sure = false; const text = b.textContent; b.onclick = (e) => { if (!sure) { sure = true; b.textContent = "Tap again to confirm"; setTimeout(() => { sure = false; b.textContent = text; }, 4000); return; } rsRun(() => EB.undoReset(l[+b.dataset.undo].id))(e); }; });
    }, () => {});
    let armed = false;
    $("#st-del").onclick = (e) => {
      if (!armed) { armed = true; e.target.textContent = "Tap again to confirm"; setTimeout(() => { armed = false; e.target.textContent = "🗑 Delete everything"; }, 4000); return; }
      EB.deleteAll(); EB.toast("All your data has been deleted from this device."); EB.renderBar(); render();
    };
  }
  EB.onShow("settings", render);
});
