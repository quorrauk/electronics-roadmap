// For the browser tests: plays a maths module end to end the way a learner would.
// Answers every question (estimate first), types every equation, moves symbols in the
// rearranger, enters readings, and presses Next. Returns true when the module finishes.
export async function playModule(page, prefix, log) {
  for (let guard = 0; guard < 120; guard++) {
    // answer an open question
    const open = await page.evaluate((pre) => {
      const root = document.querySelector(pre);
      const qs = [...root.querySelectorAll(".mq")].filter((x) => x.querySelector("button[data-q=go]:not([disabled]), .opt:not([disabled])"));
      const q = qs.length ? qs[0].parentElement.mq : null;
      if (!q) return null;
      return { kind: q.kind, a: q.a, unit: q.unit, answer: q.answer, est: !!q.est, exact: !!q.exact };
    }, prefix);
    if (open) {
      const box = page.locator(`${prefix} .mq`).first();
      if (open.kind === "choice") await box.locator(".opt").nth(open.answer).click();
      else {
        if (open.est && await box.locator(".mq-ein").isEnabled()) { await box.locator(".mq-ein").fill("1"); await box.locator("[data-q=est]").click(); }
        const txt = await page.evaluate((o) => o.kind === "plain" ? String(o.exact ? o.a : EB.M.round(o.a, 4)) : EB.M.eng(o.a, o.unit).replace(/\s/g, ""), open);
        await box.locator(".mq-in").fill(txt); await box.locator("[data-q=go]").click();
      }
      await page.waitForTimeout(30);
      const nx = page.locator(`${prefix} [data-pr=next]:visible, #dr-next:visible`);
      if (await nx.count()) await nx.first().click();
      continue;
    }
    const eq = page.locator(`${prefix} .eqb:not(.rearr)`);
    if (await eq.count() && !(await eq.locator(".eq-out .ok").count())) {
      await eq.locator("[data-m=type]").click();
      const sol = await page.evaluate((pre) => document.querySelector(pre + " .eqb:not(.rearr)").eqSpec.solution.replace(/−/g, "-").replace(/÷/g, "/").replace(/×/g, "*").replace(/²/g, "^2"), prefix);
      await eq.locator(".eq-in").fill(sol); await eq.locator("[data-eq=check]").click(); await page.waitForTimeout(30);
      continue;
    }
    const rr = page.locator(`${prefix} .rearr`);
    if (await rr.count() && !(await rr.locator(".eq-out .ok").count())) {
      // Move a symbol that isn't the goal off the goal's side.
      const btns = rr.locator("[data-sym]");
      const goal = await page.evaluate((pre) => document.querySelector(pre + " .rearr p b").textContent, prefix);
      const syms = await btns.allInnerTexts();
      const sides = await btns.evaluateAll((bs) => bs.map((b) => b.dataset.sym));
      const gi = syms.indexOf(goal), gs = sides[gi][0];
      const other = sides.findIndex((s, i) => s[0] === gs && i !== gi);
      if (other >= 0) await btns.nth(other).click(); else if (sides[gi].includes(":den:")) await btns.nth(gi).click(); else { log && log("rearrange stuck"); return false; }
      continue;
    }
    // logic steps: fill a truth table, set the bits, run the CPU
    const logic = await page.evaluate((pre) => {
      const root = document.querySelector(pre);
      const tt = root.querySelector(".tt");
      if (tt && !tt.querySelector(".tt-out .ok")) {
        tt.querySelectorAll(".tt-o").forEach((b) => { const want = String(tt.tt[+b.dataset.r]); for (let k = 0; k < 3 && b.textContent !== want; k++) b.click(); });
        tt.querySelector("[data-tt=check]").click(); return "truth";
      }
      const bt = root.querySelector(".bt");
      if (bt && !bt.querySelector(".bt-out .ok")) {
        bt.querySelectorAll(".bit").forEach((b) => { const on = (bt.bitsTarget >> +b.dataset.b) & 1; if (on !== (b.classList.contains("on") ? 1 : 0)) b.click(); }); return "bits";
      }
      const cpu = root.querySelector(".cpu");
      if (cpu && !cpu.querySelector(".cpu-out .ok")) { cpu.querySelector("[data-cpu=step]").click(); cpu.querySelector("[data-cpu=run]").click(); return "cpu"; }
      return null;
    }, prefix);
    if (logic) { await page.waitForTimeout(30); continue; }
    const ms = page.locator(`${prefix} .ms-in`);
    if (await ms.count() && !(await page.locator(`${prefix} .ms-out .ok`).count())) {
      // a reading in the middle of the allowed range
      for (const v of ["9", "2", "0.6", "45", "3.2", "0.25", "1", "1.6", "43.1", "262", "4.99", "30", "1.31", "7", "14.7", "27", "2.88", "18", "4.5", "251", "128", "909", "94", "470", "11999", "995", "40", "5.8", "0.036", "3.125", "0.86", "2.6", "203", "87.5", "80", "126", "29", "0.19", "25.4", "2928", "1250", "0.448", "1.74", "39.4", "3", "112.9", "789", "19.6", "79.2", "7.14", "32.2", "0.47", "15.5", "0.447", "329", "1050", "0.919", "25", "60", "0.00111", "0.374", "13.8e6", "9.1e6", "9.52", "0.945", "55.2", "3.8", "10", "53", "70.6", "0.0317", "2.5", "4", "25.6", "84", "0.389", "86", "0.384", "49", "25.5", "22", "1.3", "71", "41.3", "0.0025", "14.9", "1000", "23.44", "64", "16", "101", "1460", "87", "90", "9.4", "31", "0.71", "7.4", "3854", "9.8", "1.04", "53.2", "95", "99", "513", "37", "39", "140.1", "0.5", "93.2", "5", "1.7", "3.3", "79", "0.66", "51", "0.58", "98", "258", "3.1", "16.6", "24.4", "0.08", "949", "109", "4.38", "2601", "66", "6", "236", "0.7", "1.26", "94.5", "50", "23"]) { await ms.fill(v); await page.locator(`${prefix} [data-ms]`).click(); await page.waitForTimeout(20); if (await page.locator(`${prefix} .ms-out .ok`).count()) break; }
      continue;
    }
    const next = page.locator(`${prefix} [data-nav=next]`);
    if (!(await next.count())) return true;
    if (await next.isEnabled()) {
      const t = await next.innerText();
      await next.click(); await page.waitForTimeout(40);
      if (/Finish module/.test(t)) return true;
      continue;
    }
    if (await page.locator(`${prefix} .done-card`).count()) return true;
    log && log("stuck at " + (await page.locator(`${prefix} .m-prog`).innerText()));
    return false;
  }
  return false;
}
