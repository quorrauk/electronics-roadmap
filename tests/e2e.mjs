// Browser smoke test: opens every screen of the app at phone and PC sizes and fails on
// any script error or Content-Security-Policy violation. Run: node tests/e2e.mjs
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
// Use the project's Playwright, or a globally installed one (NODE_PATH).
let pw;
try { pw = await import("playwright"); } catch { pw = createRequire(path.join(process.env.NODE_PATH || ".", "_.js"))("playwright"); }
const { chromium } = pw;

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../app");
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".png": "image/png", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!p.startsWith(root)) { res.writeHead(403); return res.end(); }
  const f = fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, "index.html") : p;
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const base = `http://localhost:${server.address().port}/`;
// A tiny valid PNG to stand in for a photo of a build.
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGNgYGD4z8DAwMDAwMDAAAANBAEAPu9g9QAAAABJRU5ErkJggg==", "base64");

const browser = await chromium.launch();
const errors = [];
const shots = process.env.SHOTS; // folder for screenshots, if set
const expect = (ok, msg) => { if (!ok) errors.push(msg); };
const SIZES = [{ name: "phone", width: 400, height: 860 }, { name: "laptop", width: 1280, height: 800 }, { name: "desktop", width: 1920, height: 1080 }];
for (const size of SIZES) {
  const page = await browser.newPage({ viewport: { width: size.width, height: size.height } });
  const tag = size.name;
  page.on("pageerror", (e) => errors.push(`${tag} pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${tag} console: ${m.text()}`); });
  const shot = async (n) => { if (shots) await page.screenshot({ path: `${shots}/${tag}-${n}.png` }); };
  for (const s of ["home", "howto", "howto/battery", "learn", "learn/b-ohm", "learn/mix", "scanner", "sandbox", "clinic", "scope", "trainer", "paths", "badges", "settings", "profiles"]) {
    await page.goto(base + "#" + s);
    await page.waitForTimeout(200);
  }

  // Guide: first visit asks where to start.
  await page.goto(base + "#learn"); await page.waitForTimeout(200);
  expect(await page.locator("text=Where are you starting?").isVisible(), `${tag}: no start chooser`);
  await shot("guide-start");
  // Quick check: skipping the first question starts at the beginning.
  await page.click("#st-check");
  await page.click("#q-skip");
  expect((await page.locator("#pl-out").innerText()).includes("very beginning"), `${tag}: placement didn't finish`);
  await page.click("#pl-go"); await page.waitForTimeout(150);
  expect((await page.locator("#s-learn .card.nextstep").innerText()).includes("Tinkercad"), `${tag}: the guide doesn't start hands-on in Tinkercad`);
  await shot("guide");
  // Change start to "I know the basics": the next step moves to that tier.
  await page.click("#ln-start"); await page.click("[data-s=basics]"); await page.waitForTimeout(150);
  expect((await page.locator("#s-learn .card.nextstep").innerText()).includes("Resistors, a breadboard"), `${tag}: start level didn't move the next step`);
  // "How do I…?" holds back later ideas: a beginner sees resistor bands but not ADCs yet.
  await page.goto(base + "#howto"); await page.waitForTimeout(150);
  expect(await page.locator("#ht-bands").count() === 1, `${tag}: no resistor bands how-to`);
  expect(await page.locator("#ht-adc").count() === 0, `${tag}: ADC how-to shown too early`);
  await shot("howto");
  // A Tinkercad step, ticked off.
  await page.goto(base + "#learn/c/tinkercad/2"); await page.waitForTimeout(150);
  expect((await page.locator("#s-learn h1").innerText()).includes("Hello world"), `${tag}: Tinkercad step missing`);
  expect(await page.locator("#s-learn .stuck").count() === 1, `${tag}: no Stuck? help on a Tinkercad step`);
  // The explanation stays hidden until you've explained it back in your own words.
  expect(!(await page.locator("#s-learn .course-body .why").isVisible()), `${tag}: explanation shown before explaining it back`);
  await page.fill("#cs-exp", "The coin cell can't push much current, so the LED is safe without a resistor.");
  await page.click("#cs-cmp");
  expect(await page.locator("#s-learn .course-body .why").isVisible(), `${tag}: explanation not revealed`);
  // Tap a glossary word.
  await page.locator("#s-learn .course-body .gl").first().click();
  expect(await page.locator("#gl-pop").isVisible(), `${tag}: glossary popup didn't open`);
  await shot("tinkercad-step");
  await page.click("#gl-x");
  // Photo check shows your photo next to what it should do.
  await page.locator("#s-learn .photocheck summary").click();
  await page.setInputFiles("#s-learn .pc-file", { name: "build.png", mimeType: "image/png", buffer: PNG });
  await page.waitForTimeout(300);
  expect(await page.locator("#s-learn .pc-img").isVisible(), `${tag}: photo check didn't show the photo`);
  await page.click("#cs-done"); await page.waitForTimeout(100);
  expect(await page.locator("text=Done. Nice work").isVisible(), `${tag}: Tinkercad step not ticked`);
  await page.goto(base + "#learn/c/wokwi/6"); await page.waitForTimeout(150);
  expect((await page.locator("#s-learn h1").innerText()).includes("delay"), `${tag}: Wokwi step missing`);
  // A build step.
  await page.goto(base + "#learn/p/breadboard-basics"); await page.waitForTimeout(150);
  // Parts box: ticking a part you own updates the count.
  const before = await page.locator("#s-learn .partsbox h3 small").innerText();
  await page.locator("#s-learn .partsbox input[data-cat]").first().check(); await page.waitForTimeout(100);
  const after = await page.locator("#s-learn .partsbox h3 small").innerText();
  expect(before !== after, `${tag}: parts box count didn't change (${before} → ${after})`);
  await shot("build-step");
  await page.click("#bd-done"); await page.waitForTimeout(100);
  expect(await page.locator("text=Built. +100 XP").isVisible(), `${tag}: build not ticked`);
  // Projects list has the new sci-fi builds.
  await page.goto(base + "#paths"); await page.waitForTimeout(150);
  expect(await page.locator("text=Animatronic robot skull").count() > 0, `${tag}: robot skull missing`);
  expect(await page.locator("text=Wingmate scout drone").count() > 0, `${tag}: scout drone missing`);
  expect(await page.locator("text=Winged flight goggles").count() > 0, `${tag}: flight goggles missing`);

  // Sandbox: each "what goes wrong" example teaches something.
  const want = { nores: /burnt out/, dim: /dim|dark/i, hotres: /burnt out|overheat|hot/i, capback: /burst/, capvolt: /exploded/, fuse: /lamp/i };
  for (const [k, re] of Object.entries(want)) {
    await page.goto(base + "#sandbox"); await page.waitForTimeout(100);
    await page.selectOption("#sb-preset", k); await page.waitForTimeout(250);
    const t = await page.locator("#sb-status").innerText();
    expect(re.test(t), `${tag}: sandbox ${k} said "${t.slice(0, 80)}"`);
    if (k === "nores") await shot("sandbox-nores");
    if (k === "hotres") await shot("sandbox-hotres");
  }

  // Profiles: add one, switch to it, and its XP starts at zero.
  await page.goto(base + "#profiles"); await page.waitForTimeout(150);
  await page.click("#pf-add"); await page.fill("#pf-name", "Sam " + tag); await page.click("#pf-form button[type=submit]");
  await shot("profiles");
  await Promise.all([page.waitForEvent("load"), page.locator("[data-use]").last().click()]);
  await page.waitForTimeout(300);
  await page.goto(base + "#home"); await page.waitForTimeout(200);
  expect((await page.locator("#s-home .hero h1").innerText()).includes("Sam"), `${tag}: profile didn't switch`);
  expect((await page.locator("#s-home .hero .hint").innerText()).match(/^(0|10) XP/), `${tag}: new profile didn't start at 0 XP`);
  await shot("home-new-profile");

  await page.click("#wb-fab");
  await page.click("text=📖 Formulas");
  const visible = await page.locator(".formula").count();
  if (visible === 0 || visible > 30) errors.push(`${tag}: formula reference showed ${visible} formulas for a new learner`);
  await shot("formulas");
  await page.close();
}
// Inside the installed app (standalone window) there's never an "Install the app" button.
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.addInitScript(() => {
    const mm = window.matchMedia.bind(window);
    window.matchMedia = (q) => (/display-mode: standalone/.test(q) ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : mm(q));
  });
  await page.goto(base + "#home"); await page.waitForTimeout(300);
  await page.evaluate(() => { const e = new Event("beforeinstallprompt"); e.prompt = () => {}; window.dispatchEvent(e); });
  await page.waitForTimeout(100);
  expect(!(await page.locator("#hm-install").isVisible()), "installed app: install button showed");
  await page.close();
}
await browser.close();
server.close();
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("e2e: all screens and flows passed at phone, laptop and desktop sizes");
