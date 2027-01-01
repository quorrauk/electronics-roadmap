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
import { playModule } from "./maths-play.mjs";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".png": "image/png", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!p.startsWith(root)) { res.writeHead(403); return res.end(); }
  const f = fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, "index.html") : p;
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
}).listen(0);
const base = `http://localhost:${server.address().port}/app/`;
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
  // Jump the guide to a step by marking every step before it as skipped.
  const skipTo = (route) => page.evaluate((r) => { EB.ensure("learn"); const s = EB.guideSteps(), i = s.findIndex((x) => x.route === r); EB.set("skipped", Object.fromEntries(s.slice(0, i).map((x) => [x.route, "2026-01-01"]))); }, route);
  const shot = async (n) => { if (shots) await page.screenshot({ path: `${shots}/${tag}-${n}.png` }); };
  for (const s of ["home", "howto", "howto/battery", "learn", "learn/b-ohm", "learn/mix", "tutorials", "tutorials/meter", "tutorials/meter/3", "scanner", "sandbox", "clinic", "scope", "trainer", "paths", "wishlist", "myparts", "book", "book/19", "badges", "settings", "profiles", "workshop", "search", "bookmarks", "notebook", "wiring", "recap", "hunt", "teach", "encyclopedia", "datasheet", "symbols", "solder", "briefs", "challenges", "tutor", "map", "portfolio", "check", "check/redo", "code", "code/lesson/c0-1"]) {
    await page.goto(base + "#" + s);
    await page.waitForTimeout(200);
  }
  await page.goto(base + "#home"); await page.waitForTimeout(200);
  expect(await page.locator("#xpbar .sb-meter").count() === 1, `${tag}: header has no segmented XP meter`);
  expect(await page.locator("#s-home .sb-meter").count() === 1, `${tag}: home has no segmented level meter`);
  expect(await page.locator('.tabs a[aria-current="page"]').getAttribute("href") === "#home", `${tag}: home tab is not marked current`);
  await shot("home-meter");
  // Home cards must not overlap, and the round whiteboard button must not cover the last line.
  const crowd = await page.evaluate(() => {
    scrollTo(0, document.body.scrollHeight);
    const kids = [...document.querySelectorAll("#s-home > *")].filter((e) => e.offsetParent), box = (e) => e.getBoundingClientRect();
    const f = box(document.querySelector("#wb-fab")), l = box(kids.at(-1));
    const out = kids.slice(1).filter((e, i) => box(e).top < box(kids[i]).bottom - 1).map((e) => e.textContent.trim().slice(0, 30));
    if (f.top < l.bottom && f.left < l.right) out.push("the whiteboard button covers the last line");
    scrollTo(0, 0);
    return out;
  });
  expect(!crowd.length, `${tag}: Home is crowded: ${crowd.join("; ")}`);

  // Wishlist: add the next builds' parts, a common component, change a quantity, tick one off.
  await page.goto(base + "#wishlist"); await page.waitForTimeout(150);
  expect((await page.locator("#s-wishlist").innerText()).includes("Your wishlist is empty"), `${tag}: wishlist not empty at the start`);
  await page.click("#s-wishlist [data-wish-proj]"); await page.waitForTimeout(150);
  const wn = await page.locator("#s-wishlist li.wish").count();
  expect(wn >= 5, `${tag}: next builds added only ${wn} parts`);
  await page.click("#s-wishlist details:nth-of-type(2) summary");
  await page.click('#s-wishlist [data-add="ws832"]'); await page.waitForTimeout(100);
  expect((await page.locator("#s-wishlist").innerText()).includes("8x32"), `${tag}: common component not added`);
  const q0 = +(await page.locator("#s-wishlist li.wish .wish-qty > b").first().innerText());
  await page.locator("#s-wishlist [data-uq]").first().click(); await page.waitForTimeout(50);
  const q1 = +(await page.locator("#s-wishlist li.wish .wish-qty > b").first().innerText());
  expect(q1 === q0 + 1, `${tag}: quantity didn't go up (${q0} → ${q1})`);
  await page.locator("#s-wishlist li.wish input[data-got]").first().click(); await page.waitForTimeout(100);
  expect((await page.locator("#s-wishlist li.wish").count()) === wn, `${tag}: ticking off didn't move the part to Bought`);
  expect(await page.evaluate(() => EB.partsBox().size) >= 1, `${tag}: bought part not added to the parts box`);
  await shot("wishlist");
  await page.evaluate(() => { EB.set("wishlist", []); EB.set("parts", []); });

  // My parts: load a parts file, open a card, tick it off the wishlist, reload the file, add one by hand.
  const MP = "#s-myparts";
  const partsFile = (parts) => ({ name: "parts.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ app: "sparkbench-parts", v: 1, parts })) });
  const imu = { id: "mpu6050", name: "MPU6050 motion sensor <b>", q: 2, cats: ["imu", "nonsense"], match: ["MPU6050"], has: ["3-axis accelerometer"], can: ["Tell which way up it is"], link: "javascript:alert(1)",
    pics: ["data:image/png;base64," + PNG.toString("base64"), "https://example.com/x.png"] };
  await page.evaluate(() => EB.set("wishlist", [{ k: "l:mpu", n: "MPU6050 board", q: 1, cat: "imu", for: [], note: "", got: false }]));
  await page.goto(base + "#myparts"); await page.waitForTimeout(150);
  await page.setInputFiles("#mp-file", partsFile([imu, { name: "" }])); await page.waitForTimeout(150);
  expect((await page.locator("#mp-msg").innerText()).includes("1 part added"), `${tag}: parts file didn't load`);
  await page.click(`${MP} .mypart summary`); await page.waitForTimeout(100);
  const mpText = await page.locator(`${MP} .mypart`).innerText();
  expect(mpText.includes("sensor <b>") && mpText.includes("3-axis accelerometer") && mpText.includes("which way up") && mpText.includes("Builds that use it"), `${tag}: part card is missing something: ${mpText}`);
  expect(await page.locator(`${MP} .mp-pics img`).count() === 1 && !mpText.includes("More about this part"), `${tag}: a part kept an unsafe picture or link`);
  expect(await page.evaluate(() => EB.partsBox().has("imu")), `${tag}: loading a part didn't tick the parts box`);
  await page.click(`${MP} [data-mp-got]`);
  expect(await page.evaluate(() => EB.get("wishlist")[0].got), `${tag}: part not ticked off the wishlist`);
  await page.click(`${MP} [data-mp-q="1"]`);
  await page.setInputFiles("#mp-file", partsFile([imu])); await page.waitForTimeout(150);
  expect(await page.evaluate(() => EB.get("myparts").length === 1 && EB.get("myparts")[0].q === 3), `${tag}: loading the same file twice lost the quantity or doubled the part`);
  await page.setInputFiles("#mp-file", { name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") }); await page.waitForTimeout(100);
  expect((await page.locator("#mp-msg").innerText()).includes("isn't a Sparkbench parts file"), `${tag}: a wrong file wasn't refused`);
  await page.click("#mp-new"); await page.fill("#mp-name", "SG90 servo");
  await page.setInputFiles("#mp-photo", { name: "p.png", mimeType: "image/png", buffer: PNG }); await page.waitForTimeout(200);
  expect(await page.inputValue("#mp-name") === "SG90 servo", `${tag}: adding a picture cleared the form`);
  await page.click("#mp-form .btn:text-is('Save')"); await page.waitForTimeout(100);
  expect(await page.evaluate(() => { const p = EB.get("myparts").find((x) => x.name === "SG90 servo"); return p && p.pics.length === 1 && p.cats.includes("servo"); }), `${tag}: part added by hand wasn't saved`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag}: My parts scrolls sideways`);
  await shot("myparts");
  await page.goto(base + "#home"); await page.goto(base + "#myparts/mpu6050"); await page.waitForTimeout(150);
  expect(await page.locator(`${MP} .mypart[data-id="mpu6050"]`).evaluate((d) => d.open), `${tag}: a link to a part didn't open its card`);
  expect(await page.evaluate(() => EB.partsHtml(["MPU6050 accelerometer"]).includes("#myparts/mpu6050")), `${tag}: a build's parts list doesn't link to your part`);
  // Groups: each part under its heading, closed when the list is long, and opened by a tap, a search or a link.
  const names = { r: "220 Ω resistors", b: "Breadboard, half size", u: "Arduino Uno", c: "USB cable for the control board", d: "LED screwdriver", l: "Red LED", o: "OLED display", v: "Vibration switch", w: "Push button", x: "Mystery thing", s: "Solder, 0.8 mm", n: "Solderless breadboard", t: "Tweezers" };
  await page.setInputFiles("#mp-file", partsFile(Object.entries(names).map(([id, name]) => ({ id: "g-" + id, name })))); await page.waitForTimeout(150);
  const groups = await page.locator(`${MP} .mypart[data-id^="g-"]`).evaluateAll((ds) => Object.fromEntries(ds.map((d) => [d.dataset.id.slice(2), d.closest(".mp-group").dataset.group])));
  const inGroup = { r: "resistors", b: "breadboards", u: "boards", c: "wires", d: "tools", l: "leds", o: "displays", v: "sensors", w: "controls", x: "other", s: "tools", n: "breadboards", t: "tools" };
  for (const k in inGroup) expect(groups[k] === inGroup[k], `${tag}: "${names[k]}" is under ${groups[k]}, not ${inGroup[k]}`);
  expect((await page.locator(`${MP} [data-id="g-t"] summary small`).textContent()) === "Tools", `${tag}: a part with no kind doesn't show its group`);
  const groupIsOpen = (g) => page.locator(`${MP} [data-group="${g}"]`).evaluate((d) => d.open);
  expect(await groupIsOpen("sensors") && !(await groupIsOpen("resistors")), `${tag}: groups should start closed, apart from the linked part's`);
  await page.click(`${MP} [data-group="resistors"] > summary`); await page.click(`${MP} [data-id="g-r"] summary`); await page.click(`${MP} [data-id="g-r"] [data-mp-q="1"]`);
  expect(await groupIsOpen("resistors"), `${tag}: changing a quantity closed the group`);
  await page.fill("#mp-q", "oled"); await page.waitForTimeout(100);
  expect(await page.locator(`${MP} .mp-group`).count() === 1 && await groupIsOpen("displays"), `${tag}: a search didn't open the matching group`);
  await page.fill("#mp-q", "");
  await page.evaluate(() => { EB.set("myparts", []); EB.set("wishlist", []); EB.set("parts", []); });

  // Book companion: owned parts, a missing one to the wishlist, your own answers, and done.
  const BK = "#s-book", bk = (n, k) => page.evaluate(([a, b]) => EB.bookCheck(a).find((r) => r.k === b).st, [n, k]);
  await page.evaluate(() => EB.importParts({ app: "sparkbench-parts", v: 1, parts: [{ name: "Resistor kit", has: ["15, 150 and 470 Ω; 1.5 kΩ"] }, { name: "Red LED, 5 mm", q: 10 }, { name: "9 V battery lead" }] }));
  await page.goto(base + "#book/2"); await page.waitForTimeout(150);
  expect(await bk(2, "r1k5") === "have" && await bk(2, "ledr") === "have" && await bk(2, "bat9") === "buy", `${tag}: book parts don't match My parts`);
  await page.click("#bk-wish");
  expect((await page.evaluate(() => EB.get("wishlist").map((w) => w.n).join())).includes("9 V battery (PP3)"), `${tag}: book parts not added to the wishlist`);
  await page.click(`${BK} [data-bk-got="croc"]`);
  expect(await bk(2, "croc") === "have", `${tag}: "I have this" didn't stick`);
  await page.click(`${BK} .bk-own summary`); await page.click(`${BK} [data-bk-got="croc"]`);
  expect(await bk(2, "croc") === "buy", `${tag}: "Don't have it" didn't undo it`);
  await page.fill("#bk-x", "Odd <b> part"); await page.click("#bk-add .btn");
  await page.fill("#bk-note", "9 V, 15 mA"); await page.click("#bk-done");
  await page.goto(base + "#book"); await page.waitForTimeout(100); await page.goto(base + "#book/2"); await page.waitForTimeout(150);
  expect(await page.inputValue("#bk-note") === "9 V, 15 mA" && (await page.locator(BK).innerText()).includes("Odd <b> part") && (await page.locator("#bk-done").innerText()).includes("Done"), `${tag}: a book note, part or tick was lost`);
  for (const n of [18, 28]) { await page.goto(base + "#book/" + n); await page.waitForTimeout(100); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag}: book experiment ${n} scrolls sideways`); }
  await shot("book");
  await page.evaluate(() => { EB.set("myparts", []); EB.set("wishlist", []); EB.set("parts", []); EB.set("book", {}); });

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
  // Predict first: the expected result stays hidden until you've made a guess and run it.
  if (await page.locator("#cs-pred").count()) {
    expect(!(await page.locator("#s-learn .course-body .check").first().isVisible()), `${tag}: result shown before predicting`);
    await page.fill("#cs-pred", "The LED will light up");
    await page.click("#cs-ran");
    expect(await page.locator("#s-learn .course-body .check").first().isVisible(), `${tag}: result not revealed after predicting`);
  }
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
  // Links to other websites inside a step open in the browser, not inside the app.
  const ext = page.locator("#s-learn .course-body a[href^='https://']").first();
  if (await ext.count()) {
    const [tab] = await Promise.all([page.waitForEvent("popup"), ext.click()]);
    expect(page.url().includes("#learn/c/tinkercad/2"), `${tag}: an outside link replaced the app`);
    await tab.close();
  }
  // The step bar's Done button ticks the step and goes straight to the next one.
  await page.click("#sb-done"); await page.waitForTimeout(200);
  expect(!(await page.locator("#s-learn h1").innerText()).includes("Hello world"), `${tag}: Done didn't move to the next step`);
  expect(await page.locator("#stepbar").isVisible(), `${tag}: no step bar on the next step`);
  await page.goto(base + "#learn/c/tinkercad/2"); await page.waitForTimeout(150);
  expect(await page.locator("text=Done. Nice work").isVisible(), `${tag}: Tinkercad step not ticked`);
  expect(await page.locator("#sb-next").isVisible(), `${tag}: no Next step button on a done step`);
  // One step at a time: a step further on is locked until you reach it.
  await page.goto(base + "#learn/b-power"); await page.waitForTimeout(150);
  expect((await page.locator("#s-learn .card.lock").innerText()).includes("One step at a time"), `${tag}: could jump ahead`);
  // Mastery gates: microcontrollers stay locked until the earlier stage quizzes are passed.
  await page.goto(base + "#learn/c/wokwi/6"); await page.waitForTimeout(150);
  expect(await page.locator("#s-learn .card.lock").isVisible(), `${tag}: a later stage wasn't locked`);
  // The stage quiz runs 8 questions.
  await skipTo("gate/basics");
  await page.goto(base + "#learn/gate/basics"); await page.waitForTimeout(150);
  expect((await page.locator("#gt-n").innerText()).includes("of 8"), `${tag}: stage quiz didn't start`);
  await page.evaluate(() => { EB.set("gates", { basics: "2026-12-17", parts: "2026-12-17" }); });
  await skipTo("boss/mcu");
  await page.goto(base + "#learn/c/wokwi/6"); await page.waitForTimeout(150);
  expect((await page.locator("#s-learn h1").innerText()).includes("delay"), `${tag}: Wokwi step missing after unlocking`);
  // Certificate for a passed stage.
  await page.goto(base + "#learn/cert/basics"); await page.waitForTimeout(200);
  expect(await page.locator("#ct-cv").isVisible(), `${tag}: no certificate`);
  await shot("certificate");
  // Diagnosis boss: a wrong answer costs a life, the right one wins.
  await page.goto(base + "#learn/boss/mcu"); await page.waitForTimeout(150);
  await page.locator("#bs .opt[data-i='1']").click();
  expect((await page.locator("#bs .lives").innerText()).includes("🖤"), `${tag}: boss didn't take a life`);
  await page.locator("#bs .opt[data-i='0']").click();
  expect(await page.locator("#bs-out .ok").isVisible(), `${tag}: boss not defeated`);
  await shot("boss");
  // Sandbox boss opens as a mission in the sandbox.
  await page.goto(base + "#learn/boss/basics"); await page.waitForTimeout(150);
  await page.click("#bs-go"); await page.waitForTimeout(300);
  expect(await page.locator("#sb-mission").isVisible(), `${tag}: sandbox boss didn't open`);
  await shot("boss-sandbox");
  // KiCad export downloads a netlist.
  const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#sb-kicad")]);
  expect(dl.suggestedFilename().endsWith(".net"), `${tag}: KiCad export missing`);
  await page.click("#ms-exit"); await page.waitForTimeout(150);
  // Shopping list and spaced review.
  await page.goto(base + "#learn/shop/parts"); await page.waitForTimeout(150);
  expect(await page.locator("#s-learn .card.shop").isVisible(), `${tag}: no shopping list`);
  await shot("shopping-list");
  await page.goto(base + "#learn/review"); await page.waitForTimeout(150);
  expect(await page.locator("#s-learn h1").count() === 1, `${tag}: review screen missing`);

  // Workshop tools.
  await page.goto(base + "#workshop"); await page.waitForTimeout(150);
  expect(await page.locator("#s-workshop .tile").count() >= 9, `${tag}: workshop tiles missing`);
  await page.goto(base + "#encyclopedia"); await page.waitForTimeout(150);
  await page.fill("#en-q", "mosfet");
  expect(await page.locator("#s-encyclopedia .part:visible").count() === 1, `${tag}: encyclopedia search`);
  await page.locator("#s-encyclopedia .part:visible summary").click();
  await shot("encyclopedia");
  await page.goto(base + "#datasheet"); await page.waitForTimeout(150);
  await page.locator("#s-datasheet .dsq input").first().fill("25");
  await page.locator("#s-datasheet .dsq button").first().click();
  expect(await page.locator("#s-datasheet .dsq .ok").count() === 1, `${tag}: datasheet answer not marked right`);
  await shot("datasheet");
  await page.goto(base + "#symbols"); await page.waitForTimeout(150);
  await page.locator("#s-symbols .bbopt").first().click();
  expect(await page.locator("#s-symbols #sy-out .ok").isVisible(), `${tag}: symbol to breadboard`);
  await shot("symbols");
  await page.goto(base + "#solder"); await page.waitForTimeout(150);
  await page.click("#sd-heat"); await page.waitForTimeout(1000);
  await page.click("#sd-feed"); await page.waitForTimeout(150); await page.click("#sd-heat"); await page.waitForTimeout(150);
  expect(await page.locator("#sd-joint svg").count() === 1, `${tag}: soldering simulator made no joint`);
  expect(!(await page.locator("#sd-joint").innerText()).includes("No solder"), `${tag}: feeding solder wasn't counted`);
  await shot("solder");
  await page.goto(base + "#briefs"); await page.waitForTimeout(150);
  await page.locator("#s-briefs .brief summary").first().click();
  await page.locator("#s-briefs [data-hint]").first().click();
  expect(await page.locator("#s-briefs .hints .hint").count() === 1, `${tag}: brief hint`);
  await page.goto(base + "#challenges"); await page.waitForTimeout(150);
  await page.locator("#s-challenges [data-ch]").first().click(); await page.waitForTimeout(300);
  expect(await page.locator("#sb-mission").isVisible(), `${tag}: challenge didn't open`);
  await page.click("#ms-exit"); await page.waitForTimeout(150);
  await page.goto(base + "#tutor"); await page.waitForTimeout(150);
  expect(await page.locator("#tu-go").isDisabled(), `${tag}: tutor enabled without AI`);
  await page.goto(base + "#map"); await page.waitForTimeout(150);
  expect(await page.locator("#s-map .sk.gate.done").count() >= 2, `${tag}: skill map doesn't show passed stages`);
  await shot("skill-map");
  await page.goto(base + "#portfolio"); await page.waitForTimeout(150);
  expect(await page.locator("#s-portfolio .cert-card").count() >= 2, `${tag}: portfolio has no certificates`);
  await shot("portfolio");
  // A build step.
  await page.goto(base + "#learn/p/breadboard-basics"); await page.waitForTimeout(150);
  // Parts box: ticking a part you own updates the count.
  const before = await page.locator("#s-learn .partsbox h3 small").innerText();
  await page.locator("#s-learn .partsbox input[data-cat]").first().check(); await page.waitForTimeout(100);
  const after = await page.locator("#s-learn .partsbox h3 small").innerText();
  expect(before !== after, `${tag}: parts box count didn't change (${before} → ${after})`);
  await shot("build-step");
  await page.click("#sb-built"); await page.waitForTimeout(200);
  await page.goto(base + "#learn/p/breadboard-basics"); await page.waitForTimeout(150);
  expect(await page.locator("text=Built. +100 XP").isVisible(), `${tag}: build not ticked`);
  // Exact step-by-step build: linked from the build step, ticks count up and are saved.
  expect(await page.locator('#s-learn a[href="#build/breadboard-basics"]').count() === 1, `${tag}: no step-by-step build link`);
  await page.goto(base + "#build/breadboard-basics"); await page.waitForTimeout(150);
  expect(await page.locator("#s-build .bsteps > li").count() > 10, `${tag}: build steps missing`);
  await page.locator('#s-build input[data-n="1"]').check(); await page.waitForTimeout(100);
  expect(/^1 of \d+ steps done$/.test(await page.locator("#bp-n").innerText()), `${tag}: build step not counted`);
  await shot("exact-build");
  // Projects list has the new sci-fi builds.
  await page.goto(base + "#paths"); await page.waitForTimeout(150);
  expect(await page.locator("text=Animatronic robot skull").count() > 0, `${tag}: robot skull missing`);
  expect(await page.locator("text=Wingmate scout drone").count() > 0, `${tag}: scout drone missing`);
  expect(await page.locator("text=Winged flight goggles").count() > 0, `${tag}: flight goggles missing`);

  // Quality of life: search, bookmarks, resume, notebook, shortcuts, look, backup code, wiring, recap, home tasks.
  await page.goto(base + "#home"); await page.waitForTimeout(150);
  await page.keyboard.press("/"); await page.waitForTimeout(150);
  await page.fill("#sr-q", "resistor colour"); await page.waitForTimeout(100);
  expect(await page.locator("#sr-out .sr").count() > 0, `${tag}: search found nothing`);
  await shot("search");
  await page.goto(base + "#howto/battery"); await page.waitForTimeout(200);
  await page.click("#hdr-star"); await page.waitForTimeout(100);
  await page.goto(base + "#bookmarks"); await page.waitForTimeout(150);
  expect(await page.locator("#s-bookmarks .bm").count() === 1, `${tag}: bookmark not saved`);
  await page.goto(base + "#home"); await page.waitForTimeout(150);
  expect((await page.locator("#s-home .card.resume").innerText()).length > 5, `${tag}: no continue card`);
  expect(await page.locator("#s-home .tile").count() === 0, `${tag}: home should be simple, no tool tiles`);
  await page.click('.tabs a[href="#tools"]'); await page.waitForTimeout(150);
  expect(await page.locator("#s-tools .tile").count() >= 12, `${tag}: More tools page missing tiles`);
  expect(await page.locator('#s-tools a[href="#paths"]').count() === 0, `${tag}: projects should only be in the sidebar`);
  // Where the numbers come from: measure, work it out (wrong, hint, right), answers use your measurements.
  await page.goto(base + "#learn/c/tinkercad/3"); await page.waitForTimeout(200);
  expect(await page.locator("#nm .nm-part").count() === 4, `${tag}: numbers panel missing its part cards`);
  await page.locator("#nm .nm-warm summary").click();
  const wq = await page.locator("#nm .nm-practice b").innerText();
  const wm = wq.match(/^([\d.]+) (mA|A|kΩ|Ω|ms) in (amps|milliamps|ohms|kΩ|seconds)$/) || wq.match(/^(\d+) V across ([\d.]+) kΩ/);
  const wans = !wm ? NaN : wm[3] === "amps" || wm[3] === "kΩ" || wm[3] === "seconds" ? wm[1] / 1000 : wm[3] === "milliamps" || wm[3] === "ohms" ? wm[1] * 1000 : wm[1] / wm[2];
  await page.fill("#nm .nm-practice input", String(wans)); await page.click("#nm [data-wgo]");
  expect((await page.locator("#nm .nm-practice .nm-out").innerText()).startsWith("✅"), `${tag}: units warm-up didn't accept ${wans} for "${wq}"`);
  // One idea at a time: only the first idea shows until you press Got it.
  expect(await page.locator("#nm .nm-item").count() === 1, `${tag}: numbers: showed more than one step at once`);
  await page.click("#nm [data-next]"); await page.click("#nm [data-next]");
  // Read the datasheet: find the figures in the table (a wrong one is caught, then a sum is fine).
  expect(await page.locator("#nm .nm-sheet table.nm-ds").count() === 1, `${tag}: numbers: LED datasheet missing`);
  await page.locator("#nm .nm-dsq").nth(0).locator("input").fill("25"); await page.locator("#nm .nm-dsq").nth(0).locator("[data-dgo]").click();
  expect((await page.locator("#nm .nm-dsq").nth(0).locator(".nm-out").innerText()).includes("Not that one"), `${tag}: numbers: wrong datasheet figure accepted`);
  await page.locator("#nm .nm-dsq").nth(0).locator("input").fill("2"); await page.locator("#nm .nm-dsq").nth(0).locator("[data-dgo]").click(); await page.waitForTimeout(60);
  await page.locator("#nm .nm-dsq").nth(1).locator("input").fill("25"); await page.locator("#nm .nm-dsq").nth(1).locator("[data-dgo]").click(); await page.waitForTimeout(60);
  expect(await page.locator("#nm .nm-sheet tr.nm-hl").count() === 2, `${tag}: numbers: found rows not highlighted`);
  await shot("numbers-sheet");
  await page.click("#nm .nm-sheet [data-next]");
  await page.fill("#nm [data-q=pred] input", "149"); await page.click("#nm [data-q=pred] [data-go]");
  expect((await page.locator("#nm [data-q=pred] .nm-out").innerText()).includes("units"), `${tag}: numbers: no unit warning`);
  await page.click("#nm [data-q=pred] [data-hint]");
  expect((await page.locator("#nm [data-q=pred] .nm-out").innerText()).includes("9 − 2"), `${tag}: numbers: no hint`);
  await page.fill("#nm [data-q=pred] input", "(9-2)/470*1000"); await page.click("#nm [data-q=pred] [data-go]");
  expect((await page.locator("#nm [data-q=pred] .nm-out").innerText()).startsWith("✅"), `${tag}: numbers: a sum wasn't accepted as the answer`);
  // The 9 V datasheet, using "Show me", then the fully worked maths with sources.
  for (let k = 0; k < 2; k++) { await page.locator("#nm .nm-sheet.nm-cur [data-dshow]").first().click(); await page.locator("#nm .nm-sheet.nm-cur [data-dok]").click(); await page.waitForTimeout(60); }
  await page.click("#nm .nm-sheet.nm-cur [data-next]");
  const wk = await page.locator("#nm .nm-worked").innerText();
  expect(wk.includes("14.9 mA") && wk.includes("📄") && wk.includes("🏷️"), `${tag}: numbers: worked maths missing its steps or sources`);
  await shot("numbers-worked");
  await page.click("#nm .nm-worked [data-next]");
  // Practice: fresh numbers; answer two.
  for (let k = 0; k < 2; k++) {
    const pq = await page.locator("#nm .nm-prac .nm-ask").innerText(), m = pq.match(/A ([\d.]+) V supply.*Vf ≈ ([\d.]+) V/);
    await page.fill("#nm .nm-prac input", m ? `${m[1]}-${m[2]}` : "0"); await page.click("#nm [data-pgo]"); await page.waitForTimeout(80);
    const pn = page.locator("#nm .nm-prac [data-pnew]"); if (k === 0) await pn.click();
  }
  await page.click("#nm .nm-prac [data-next]"); await page.click("#nm [data-next]");
  await page.fill("#nm [data-q=i] input", "15"); await page.click("#nm [data-q=i] [data-go]");
  await page.fill("#nm [data-q=vf] input", "2.1"); await page.click("#nm [data-q=vf] [data-go]");
  await page.fill("#nm [data-q=check] input", "(9-2.1)/470*1000"); await page.click("#nm [data-q=check] [data-go]");
  expect((await page.locator("#nm [data-q=check] .nm-out").innerText()).includes("14.7 mA"), `${tag}: numbers: answer didn't use the measured Vf`);
  await shot("numbers");
  await page.goto(base + "#learn/c/tinkercad/3"); await page.waitForTimeout(200);
  expect((await page.locator("#nm summary").first().innerText()).includes("4 of 8") && await page.locator("#nm [data-q=design] input").count() === 0 && await page.locator("#nm .nm-cur").count() === 1, `${tag}: numbers: progress not saved`);
  await page.locator("#s-learn .notebook summary").click();
  await page.fill("#s-learn .notebook textarea", "Used a 220 ohm resistor. Worked first time.");
  await page.waitForTimeout(600);
  // Pictures in notes: add from a file, paste a screenshot, open it, remove one.
  await page.setInputFiles("#s-learn .notebook input[data-notepic]", { name: "build.png", mimeType: "image/png", buffer: PNG });
  await page.waitForTimeout(300);
  await page.evaluate(async (b64) => {
    const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const dt = new DataTransfer(); dt.items.add(new File([bin], "shot.png", { type: "image/png" }));
    const t = document.querySelector("#s-learn .notebook textarea");
    t.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
  }, PNG.toString("base64"));
  await page.waitForTimeout(300);
  expect(await page.locator("#s-learn .notebook .nb-pics img").count() === 2, `${tag}: pictures didn't go into the notes`);
  expect((await page.locator("#s-learn .notebook textarea").inputValue()).includes("220 ohm"), `${tag}: adding a picture lost the note text`);
  await page.locator("#s-learn .nb-pics a").first().click(); await page.waitForTimeout(100);
  expect(await page.locator(".nb-view img").isVisible(), `${tag}: picture didn't open full size`);
  await shot("notes-picture");
  await page.locator(".nb-view").click();
  await page.locator("#s-learn [data-delpic]").first().click(); await page.waitForTimeout(100);
  expect(await page.locator("#s-learn .notebook .nb-pics img").count() === 1, `${tag}: picture didn't delete`);
  // Whiteboard: a sum, saved to this step's notes; star a formula.
  await page.locator("#s-learn h1").click(); await page.keyboard.press("w"); await page.waitForTimeout(150);
  await page.click("#wb [data-t=calc]"); await page.fill("#wb-in", "(5-2)/20m"); await page.click("#wb-eq");
  await page.click("#wb-note"); await page.waitForTimeout(100);
  await page.click("#wb [data-t=ref]"); await page.locator("#wb-ref details").first().click(); await page.locator("#wb-ref .fstar").first().click();
  await shot("whiteboard-star");
  const [pop] = await Promise.all([page.waitForEvent("popup"), page.click("#wb-pop")]);
  // The pop-out loads the whole app, so wait for the board rather than a fixed time.
  await pop.locator("#wb-cv").waitFor({ state: "visible", timeout: 8000 }).catch(() => {});
  expect(await pop.locator("#wb-cv").isVisible(), `${tag}: pop-out whiteboard didn't open`);
  await pop.close();
  await page.goto(base + "#notebook"); await page.waitForTimeout(150);
  const nb = await page.locator("#s-notebook").innerText();
  expect(nb.includes("220 ohm") && nb.includes("(5-2)/20m"), `${tag}: notebook missing note or whiteboard working`);
  expect(await page.locator("#s-notebook .nb-pics img").count() === 1, `${tag}: notebook page missing the picture`);
  await page.goto(base + "#bookmarks"); await page.waitForTimeout(150);
  expect(await page.locator("#s-bookmarks .formula").count() === 1, `${tag}: starred formula missing`);
  await page.keyboard.press("?"); expect(await page.locator("#keys-pop").isVisible(), `${tag}: shortcuts pop-up`); await page.keyboard.press("Escape");
  // Look: light theme, bigger text, easy-read.
  await page.goto(base + "#settings"); await page.waitForTimeout(150);
  await page.click("[data-pref=theme][data-v=light]"); await page.click("[data-pref=size][data-v=l]"); await page.check("#pf-easy");
  expect(await page.evaluate(() => document.documentElement.dataset.theme === "light" && document.documentElement.classList.contains("easyread")), `${tag}: look settings not applied`);
  await page.goto(base + "#learn/c/tinkercad/3"); await page.waitForTimeout(200); await shot("light-easyread");
  await page.goto(base + "#settings"); await page.waitForTimeout(150);
  await page.click("[data-pref=theme][data-v=dark]"); await page.click("[data-pref=size][data-v=m]"); await page.uncheck("#pf-easy");
  await page.click("#bk-code"); await page.waitForTimeout(300);
  expect((await page.inputValue("#bk-text")).startsWith("SPARK"), `${tag}: no transfer code`);
  await shot("settings");
  // Wokwi wiring checker.
  await page.goto(base + "#wiring"); await page.waitForTimeout(150);
  await page.fill("#s-wiring .wr-in", JSON.stringify({ parts: [{ type: "wokwi-arduino-uno", id: "uno" }, { type: "wokwi-led", id: "led1" }], connections: [["uno:13", "led1:A", "", []], ["led1:C", "uno:GND.1", "", []]] }));
  await page.click("#s-wiring .wr-go");
  expect((await page.locator("#s-wiring .wr-out").innerText()).includes("no resistor"), `${tag}: wiring checker missed the resistor`);
  await shot("wiring");
  await page.goto(base + "#hunt"); await page.waitForTimeout(150);
  await page.locator("#s-hunt [data-hunt]").first().click(); await page.waitForTimeout(100);
  expect(await page.locator("#s-hunt .ok").count() === 1, `${tag}: home task not ticked`);
  await page.goto(base + "#recap"); await page.waitForTimeout(150);
  expect(await page.locator("#s-recap .wkd").count() === 7, `${tag}: no weekly recap`);
  await shot("recap");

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
  // Teach mode: the new profile sets a challenge for the first one, who sees it on their home screen.
  await page.goto(base + "#teach"); await page.waitForTimeout(150);
  expect(await page.locator("#tc-ref option").count() > 50, `${tag}: teach mode has no guide steps to pick`);
  await page.selectOption("#tc-type", "custom"); await page.fill("#tc-title", "Build a night light"); await page.fill("#tc-msg", "Show me when it works");
  await page.click("#tc-form button[type=submit]"); await page.waitForTimeout(100);
  expect((await page.locator("#s-teach").innerText()).includes("Build a night light"), `${tag}: challenge not set`);
  await shot("teach");
  await page.goto(base + "#profiles"); await page.waitForTimeout(150);
  await Promise.all([page.waitForEvent("load"), page.locator("[data-use]").first().click()]);
  await page.waitForTimeout(300); await page.goto(base + "#home"); await page.waitForTimeout(200);
  expect((await page.locator("#s-home .card.task-due").innerText()).includes("night light"), `${tag}: learner didn't see the challenge`);
  await page.goto(base + "#teach"); await page.waitForTimeout(150);
  await page.locator("[data-tdone]").first().click(); await page.waitForTimeout(100);
  expect((await page.locator("#s-teach").innerText()).includes("Done"), `${tag}: challenge not marked done`);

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
// PC app: Settings > Update downloads, installs and restarts (updater faked here).
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on("pageerror", (e) => errors.push("update test: " + e.message));
  await page.addInitScript(() => {
    window.__TAURI_INTERNALS__ = {};
    window.__upd = [];
    window.__TAURI__ = {
      updater: { check: async () => ({ version: "9.9.9", downloadAndInstall: async (cb) => { cb({ event: "Started", data: { contentLength: 100 } }); cb({ event: "Progress", data: { chunkLength: 60 } }); window.__upd.push("half:" + document.querySelector("#up-bar i").style.width); cb({ event: "Progress", data: { chunkLength: 40 } }); cb({ event: "Finished", data: {} }); window.__upd.push("installed"); } }) },
      process: { relaunch: async () => { window.__upd.push("relaunch"); } },
    };
  });
  await page.route("https://api.github.com/**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: "{}" }));
  await page.goto(base + "#settings"); await page.waitForTimeout(300);
  expect((await page.locator("#up-go").innerText()).includes("Update"), "update: no Update button in the PC app");
  await page.click("#up-go"); await page.waitForTimeout(200);
  const log = await page.evaluate(() => window.__upd);
  expect(log.join() === "half:60%,installed,relaunch", "update: didn't download, install and restart: " + log.join());
  await page.close();
}
// Sparkfall: the stand-alone missions are part of the novel now. Someone who played them keeps
// their progress, old links still lead somewhere, and their saved designs carry over.
for (const size of [SIZES[0], SIZES[2]]) {
  const tag = "old missions " + size.name;
  const page = await browser.newPage({ viewport: { width: size.width, height: size.height } });
  page.on("pageerror", (e) => errors.push(`${tag} pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${tag} console: ${m.text()}`); });
  await page.goto(base + "#home"); await page.waitForTimeout(200);
  const W = (a, b) => ({ t: "wire", a, b });
  const heat = [{ t: "bat", a: [1, 2], b: [1, 3], v: 9 }, W([1, 2], [1, 1]), { t: "res", a: [1, 1], b: [2, 1], v: 180, w: 0.25 }, { t: "res", a: [2, 1], b: [3, 1], v: 180, w: 0.25 }, W([3, 1], [3, 2]), W([3, 2], [3, 3]), W([3, 3], [2, 3]), W([2, 3], [1, 3])];
  const xp = await page.evaluate((heat) => {
    EB.set("sf", { m: { wake: { done: "2026-12-20" }, heat: { done: "2026-12-21", design: heat, pred: "25" } }, salvage: 85, bosses: { zero: "2026-12-20" }, rig: ["core"],
      novel: { ch: { 1: { done: "2026-12-21", at: 99 }, 2: { done: "2026-12-21", at: 99 }, 3: { done: "2026-12-22", at: 11 } } } });
    EB.addXP(500, null, true); return EB.get("xp", 0);
  }, heat);
  await page.goto(base + "#sparkfall"); await page.waitForTimeout(200);
  const hub = await page.locator("#s-sparkfall").innerText();
  expect(!/Bench missions|salvage|The Rig|Boss fight/i.test(hub), `${tag}: the hub still shows the missions`);
  expect(hub.includes("Chapter 4: First Words"), `${tag}: the novel's place was lost`);
  // Old links open the chapter with the same gadget; anything else opens the chapter list.
  await page.goto(base + "#sparkfall/m/heat/3"); await page.waitForTimeout(300);
  expect(await page.evaluate(() => location.hash) === "#sparkfall/ch/3", `${tag}: an old mission link didn't open its chapter`);
  for (const r of ["rig", "team", "boss/zero"]) { await page.goto(base + "#sparkfall/" + r); await page.waitForTimeout(150); expect(await page.locator("#s-sparkfall .nv-part").count() > 0, `${tag}: #sparkfall/${r} is a dead end`); }
  // A finished chapter offers the added Benches as extras, two on one page, each working on its own.
  await page.goto(base + "#sparkfall/ch/3"); await page.waitForTimeout(300);
  expect(await page.locator("#nv-end .nv-done").count() === 1, `${tag}: Chapter 3 is no longer finished`);
  await page.locator(".nv-reopen").nth(2).click(); await page.waitForTimeout(100);
  await page.locator(".nv-reopen").nth(1).click(); await page.waitForTimeout(150);
  expect(await page.locator("#bn-cv").count() === 2, `${tag}: two Benches didn't open together`);
  const b = page.locator(".nv-bench").nth(1);
  expect((await b.innerText()).includes("old Bench mission"), `${tag}: the old mission's design wasn't carried over`);
  await b.locator("#bn-pred").fill("9/360*1000"); await b.locator("#bn-power").click(); await page.waitForTimeout(150);
  expect(await b.locator("#bn-go").count() === 1, `${tag}: the old design doesn't pass: ` + (await b.innerText()).slice(0, 500));
  if (shots) await page.screenshot({ path: `${shots}/${tag.replace(/ /g, "-")}.png`, fullPage: true });
  await b.locator("#bn-go").click(); await page.waitForTimeout(150);
  expect((await b.innerText()).includes("Design locked in"), `${tag}: locking an extra Bench didn't show`);
  const sf = await page.evaluate(() => [EB.get("sf", {}), EB.get("xp", 0)]);
  expect(sf[0].m.wake.done && sf[0].m.heat.done && sf[0].salvage === 85 && sf[0].bosses.zero && sf[0].novel.ch[3].at === 11 && sf[1] >= xp, `${tag}: saved progress changed`);
  await page.goto(base + "#check"); await page.waitForTimeout(200);
  expect((await page.locator("#s-check").innerText()).includes("Chapter 3: Heat"), `${tag}: the Learning check doesn't list the novel's Bench`);
  await page.close();
}
// Sparkfall, the novel: read Chapter 1 end to end (scenes, idea, maths with random
// numbers, estimate, Bench with Patch's note, real software), then the code blocks of
// Chapter 4 (predict, Wokwi telemetry, bug hunt), at phone and desktop sizes.
for (const size of [SIZES[0], SIZES[2]]) {
  const tag = "novel " + size.name;
  const page = await browser.newPage({ viewport: { width: size.width, height: size.height } });
  page.on("pageerror", (e) => errors.push(`${tag} pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${tag} console: ${m.text()}`); });
  const shot = async (n) => { if (shots) await page.screenshot({ path: `${shots}/${tag.replace(" ", "-")}-${n}.png`, fullPage: true }); };
  const last = () => page.locator("#nv-blocks .nv-block").last();
  const readOn = async () => { await last().locator(".nv-on").click(); await page.waitForTimeout(120); };
  const kind = async () => (await last().getAttribute("class")).replace("nv-block nv-", "");
  const answerMaths = async (n) => {
    for (;;) {
      const inp = last().locator(".nv-q input:not([disabled])");
      if (!(await inp.count())) break;
      const a = await page.evaluate((n) => { const c = EB.get("sf", {}).novel.ch[n], k = c.at; return c.mx[k].q.a; }, n);
      await inp.fill(String(a)); await last().locator(".nv-q button").click(); await page.waitForTimeout(120);
      if ((await kind()) !== "maths") break;
    }
  };
  await page.goto(base + "#home"); await page.waitForTimeout(200);
  expect((await page.locator("#s-home .sf-home").innerText()).includes("Chapter 1"), `${tag}: Home doesn't offer Chapter 1`);
  await page.goto(base + "#sparkfall"); await page.waitForTimeout(200);
  const hub = await page.locator("#s-sparkfall").innerText();
  expect(hub.includes("The Night It Went Dark") && hub.includes("First Words"), `${tag}: hub doesn't list the novel`);
  await page.goto(base + "#sparkfall/ch/4"); await page.waitForTimeout(200);
  expect((await page.evaluate(() => location.hash)) === "#sparkfall", `${tag}: Chapter 4 opened before Chapter 3 was read`);
  await page.goto(base + "#sparkfall/ch/1"); await page.waitForTimeout(250);
  expect((await page.locator("#s-sparkfall h1").innerText()).includes("The Night It Went Dark"), `${tag}: Chapter 1 didn't open`);
  await readOn(); await readOn();
  // A Spark choice: take the long way (no Heat).
  expect((await kind()) === "choice", `${tag}: no choice after the first scenes`);
  await last().locator(".nv-opt").nth(1).click(); await page.waitForTimeout(150);
  expect((await page.locator("#nv-b2").innerText()).includes("You chose"), `${tag}: the choice didn't show what was chosen`);
  // Idea card: mark the lesson's questions answered the way the card would, then reload.
  expect((await kind()) === "idea", `${tag}: no idea card after the first scenes`);
  await page.evaluate(() => { const s = EB.get("sf", {}); s.novel.ch[1].idea = { "z-units": 2 }; EB.set("sf", s); });
  await page.reload(); await page.waitForTimeout(300);
  expect((await kind()) === "maths", `${tag}: idea card didn't open the maths`);
  // A wrong answer three times brings OHMI's worked version with different numbers.
  for (let t = 0; t < 3; t++) { await last().locator(".nv-q input:not([disabled])").fill("123456"); await last().locator(".nv-q button").click(); await page.waitForTimeout(60); }
  expect((await last().innerText()).includes("worked version with different numbers"), `${tag}: no worked version after three tries`);
  await answerMaths(1);
  expect((await kind()) === "estimate", `${tag}: maths didn't lead to the estimate`);
  await last().locator("input").fill("100"); await last().locator("button").click(); await page.waitForTimeout(120);
  await readOn();
  expect((await kind()) === "bench" && await page.locator("#bn-cv").count() === 1, `${tag}: no Bench in Chapter 1`);
  expect((await page.locator("#bn-hint").innerText()).includes("free"), `${tag}: hints aren't free in the novel`);
  // Five failed power-ons bring Patch's note, which puts a working design on the Bench.
  const cv = page.locator("#bn-cv"), box = await cv.boundingBox(), sz = box.width / 6;
  const dot = (x, y) => cv.click({ position: { x: (x + 0.5) * sz, y: (y + 0.5) * sz } });
  await page.click('#bn-tools [data-t="lamp"]'); await dot(4, 2); await dot(4, 3);
  for (let t = 0; t < 5; t++) { await page.fill("#bn-pred", String(10 + t)); await page.click("#bn-power"); await page.waitForTimeout(80); if (t < 4) { await page.click('#bn-tools [data-t="lamp"]'); await dot(2, 2 + (t % 2)); await dot(2, 3 + (t % 2)); } }
  expect(await page.locator("#bn-patch").count() === 1, `${tag}: Patch's note didn't appear after five failed tests`);
  await page.click("#bn-patch"); await page.waitForTimeout(150);
  const note = await page.locator("#bn-stuck").innerText();
  const want = note.match(/about ([\d.]+)/);
  expect(!!want, `${tag}: Patch's note gives no figure: ${note}`);
  await page.fill("#bn-pred", want ? want[1] : "0"); await page.click("#bn-power"); await page.waitForTimeout(150);
  expect(await page.locator("#bn-go").count() === 1, `${tag}: Patch's design didn't pass: ` + (await page.locator("#bn-out").innerText()).slice(0, 300));
  await shot("bench");
  await page.click("#bn-go"); await page.waitForTimeout(200);
  expect((await kind()) === "scene", `${tag}: Bench didn't open the next scene`);
  await readOn();
  // Tell Mags: the flag is saved and the next chapters can read it.
  expect((await kind()) === "choice", `${tag}: no choice about Mags`);
  await last().locator(".nv-opt").nth(0).click(); await page.waitForTimeout(150);
  expect(await page.evaluate(() => EB.get("sf", {}).novel.flags.told_mags === 1 && !EB.get("sf", {}).novel.flags.heat), `${tag}: choices weren't saved as flags`);
  // Real software: a reading with current when the switch is off is refused.
  await last().locator('input[data-k="on"]').fill("160"); await last().locator('input[data-k="off"]').fill("5");
  await last().locator(".nv-check").click(); await page.waitForTimeout(80);
  expect((await last().innerText()).includes("✘"), `${tag}: current with the switch off was accepted`);
  await last().locator('input[data-k="off"]').fill("0"); await last().locator(".nv-check").click(); await page.waitForTimeout(250);
  expect((await page.locator("#nv-end").innerText()).includes("End of Chapter 1"), `${tag}: Chapter 1 didn't finish`);
  expect((await page.locator("#nv-end").innerText()).includes("assisted"), `${tag}: Patch's help isn't marked as assisted`);
  await page.click("#nv-stamp"); await page.waitForTimeout(100);
  expect((await page.locator("#nv-end").innerText()).includes("Stamped"), `${tag}: built-for-real stamp didn't save`);
  await shot("end");
  await page.goto(base + "#sparkfall/notebook"); await page.waitForTimeout(200);
  const nb = await page.locator("#s-sparkfall").innerText();
  expect(nb.includes("I guessed 100 mA") && nb.includes("Assisted"), `${tag}: notebook doesn't show the estimate and the assisted mark`);
  expect(nb.includes("What you chose") && nb.includes("I told Mags"), `${tag}: notebook doesn't show the choices`);
  // Chapters 2 and 3 read: jump to Chapter 4's code blocks.
  await page.evaluate(() => { const s = EB.get("sf", {}); s.novel.ch[2] = { done: "2026-12-21", at: 99 }; s.novel.ch[3] = { done: "2026-12-21", at: 99 }; s.novel.ch[4] = { at: 3 }; EB.set("sf", s); });
  await page.goto(base + "#sparkfall/ch/4"); await page.waitForTimeout(250);
  await readOn();
  expect((await kind()) === "predict", `${tag}: no predict block in Chapter 4`);
  await last().locator("input").nth(0).fill("1"); await last().locator("input").nth(1).fill("3");
  await last().locator(".nv-lock").click(); await page.waitForTimeout(120);
  expect((await page.locator("#nv-b4").innerText()).includes("Let's see who's right"), `${tag}: a wrong prediction wasn't answered kindly`);
  await readOn();
  expect((await kind()) === "wokwi", `${tag}: no Wokwi block`);
  await last().locator(".nv-paste").fill("Hello, chip!\nBLINK 0\nHello, chip!\nBLINK 1000\nBLINK 2000\nBLINK 3000");
  await last().locator(".nv-check").click(); await page.waitForTimeout(80);
  expect((await last().innerText()).includes("2 times"), `${tag}: greeting in loop() wasn't caught`);
  await last().locator(".nv-paste").fill("[00:00:00.010] hello, CHIP!\n\nBLINK   2\nled on\nblink 1003\nBLINK 2001\nBLINK 3002");
  await last().locator(".nv-check").click(); await page.waitForTimeout(150);
  expect((await page.locator("#nv-b6").innerText()).includes("✔"), `${tag}: forgiving telemetry was refused`);
  await readOn();
  expect((await kind()) === "bug", `${tag}: no bug hunt`);
  await last().locator(".nv-line").nth(7).click(); await page.waitForTimeout(60);
  expect((await last().innerText()).includes("turns the LED on"), `${tag}: wrong line not explained`);
  await last().locator(".nv-line").nth(9).click(); await page.waitForTimeout(150);
  expect((await page.locator("#nv-b8").innerText()).includes("Found it"), `${tag}: the broken line wasn't accepted`);
  await shot("bug");
  expect((await kind()) === "choice", `${tag}: no choice about the rhythm`);
  await last().locator(".nv-opt").nth(1).click(); await page.waitForTimeout(150);
  await answerMaths(4);
  expect((await kind()) === "scene", `${tag}: Dez's questions didn't finish`);
  expect((await last().innerText()).includes("closed the laptop"), `${tag}: the hidden-rhythm text didn't follow the choice`);
  await readOn();
  expect((await last().innerText()).includes("Brandt") && !(await last().innerText()).includes("{{"), `${tag}: Brandt's report missing or not filled in`);
  await readOn();
  expect((await page.locator("#nv-end").innerText()).includes("End of Chapter 4"), `${tag}: Chapter 4 didn't finish`);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
  expect(!wide, `${tag}: the chapter scrolls sideways`);
  await page.close();
}
// The novel, read aloud: a pretend speech engine records who says what. Scenes run on,
// a choice stops the reading, and making it starts it again.
for (const size of [SIZES[0], SIZES[2]]) {
  const tag = "listen " + size.name;
  const page = await browser.newPage({ viewport: { width: size.width, height: size.height } });
  page.on("pageerror", (e) => errors.push(`${tag} pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${tag} console: ${m.text()}`); });
  await page.addInitScript(() => {
    window.said = []; let q = [];
    const vs = ["Hazel|en-GB", "George|en-GB", "Susan|en-GB", "David|en-US", "Zira|en-US", "Mark|en-US"].map((x) => { const [name, lang] = x.split("|"); return { name, lang, voiceURI: name, localService: true }; });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => vs, cancel() { q = []; }, speak(u) { q.push(u); setTimeout(() => { if (!q.includes(u)) return; window.said.push([u.voice.name, u.text]); u.onend(); }, 2); } } });
  });
  const turn = () => page.waitForFunction(() => EB.sfListen.mode === "turn", null, { timeout: 15000 }).catch(() => errors.push(`${tag}: the reading didn't stop at a puzzle`));
  await page.goto(base + "#sparkfall/ch/1"); await page.waitForTimeout(250);
  await page.click("#nv-listen"); await turn();
  let said = await page.evaluate(() => window.said);
  const voice = (t) => (said.find((x) => x[1].includes(t)) || [])[0];
  expect(await page.locator("#nv-b2 .nv-opt").count() > 0, `${tag}: scenes didn't run on to the choice`);
  expect(voice("At nine forty-one") === "Hazel" && !!voice("This is Null") && voice("This is Null") !== "Hazel", `${tag}: Null sounds like the narrator`);
  expect(said[said.length - 1][1].startsWith("2."), `${tag}: the options weren't read out`);
  const n0 = said.length;
  await page.locator("#nv-b2 .nv-opt").nth(1).click(); await page.waitForTimeout(700); await turn();
  said = (await page.evaluate(() => window.said)).slice(n0);
  expect(said.length > 0 && said[0][1].includes("She kept her hands in her lap"), `${tag}: what came of the choice wasn't read first: ${JSON.stringify(said[0])}`);
  await page.click('[data-l="voices"]');
  await page.selectOption('[data-who="juno"]', "Zira"); await page.waitForTimeout(60);
  expect((await page.evaluate(() => window.said)).pop()[0] === "Zira" && await page.evaluate(() => EB.get("castVoices", {}).juno === "Zira"), `${tag}: choosing a voice for Juno didn't work`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2), `${tag}: the listening bar scrolls sideways`);
  if (shots) await page.screenshot({ path: `${shots}/${tag.replace(" ", "-")}.png` });
  await page.goto(base + "#home"); await page.waitForTimeout(150);
  expect(await page.locator("#nv-bar").count() === 0, `${tag}: the reading carried on after leaving the chapter`);
  await page.close();
}
// Learning check: predictions, reviews, quizzes, and a redo that hides the working until the answer.
for (const size of [SIZES[0], SIZES[2]]) {
  const tag = "check " + size.name;
  const page = await browser.newPage({ viewport: { width: size.width, height: size.height } });
  page.on("pageerror", (e) => errors.push(`${tag} pageerror: ${e.message}`));
  await page.goto(base + "#check"); await page.waitForTimeout(250);
  const text = await page.locator("#s-check").innerText();
  expect(text.includes("Learning check") && text.includes("Redo without the worked example"), `${tag}: learning check page missing`);
  expect(text.includes("Stage quizzes") && text.includes("Predictions"), `${tag}: check page missing quizzes or predictions`);
  await page.evaluate(() => { EB.set("learn", { "b-ohm": 1 }); });
  await page.goto(base + "#check/redo"); await page.waitForTimeout(200);
  expect((await page.locator("#s-check").innerText()).includes("Ohm"), `${tag}: redo does not offer a started lesson`);
  await page.goto(base + "#check/redo/b-ohm"); await page.waitForTimeout(200);
  expect(await page.locator("#s-check .work").count() === 0, `${tag}: worked answer showed before the redo was answered`);
  await page.click("#ck-no"); await page.waitForTimeout(150);
  expect(await page.locator("#s-check .work").count() === 1, `${tag}: worked answer stayed hidden after the redo`);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
  expect(!wide, `${tag}: learning check scrolls sideways`);
  if (shots) await page.screenshot({ path: `${shots}/${tag.replace(" ", "-")}.png`, fullPage: true });
  await page.close();
}
// ---------- Degree syllabus ----------
// Every written unit plays through at phone size, then a module exam gives a mark. The website page opens a unit from its link.
for (const size of SIZES) {
  const page = await browser.newPage({ viewport: { width: size.width, height: size.height } });
  const tag = size.name + " degree";
  page.on("pageerror", (e) => errors.push(`${tag} pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${tag} console: ${m.text()}`); });
  const fits = async (what) => expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 2), `${tag}: ${what} scrolls sideways`);
  await page.goto(base + "#degree"); await page.waitForTimeout(200);
  expect(await page.locator("#s-degree h2", { hasText: "Year" }).count() >= 4, `${tag}: syllabus is missing a year`);
  await fits("syllabus");
  await page.goto(base + "#degree/cir"); await page.waitForTimeout(150);
  expect(await page.locator("#s-degree [data-any]").count() === 7, `${tag}: units 2 to 8 should wait for the one before`);
  await fits("module page");
  await page.goto(base + "#degree/u/cir3"); await page.waitForTimeout(150);
  expect(page.url().endsWith("#degree/cir"), `${tag}: a waiting unit opened without being asked to`);
  await page.click("#s-degree [data-any=cir3]"); await page.waitForTimeout(150);
  expect(await page.locator("#s-degree .m-step").count() === 1, `${tag}: Open anyway did not open the unit`);
  const units = await page.evaluate(() => EB.DEGREE.UNITS.map((u) => u.id));
  for (const id of size.name === "phone" ? units : [units[0]]) {
    await page.goto(base + "#degree/u/" + id); await page.waitForTimeout(150);
    const ok = await playModule(page, "#s-degree", (m) => errors.push(`${tag} ${id}: ${m}`));
    expect(ok && await page.evaluate((i) => EB.mathsDone(i), id), `${tag}: unit ${id} did not finish`);
  }
  // The exam: three wrong on purpose, so the mark is 85% and it says what to go over again.
  await page.goto(base + "#degree/exam/cir"); await page.waitForTimeout(150);
  for (let k = 0; k < 20; k++) {
    const q = await page.evaluate(() => { const e = document.querySelector("#s-degree .mq").parentElement.mq; return { kind: e.kind, answer: e.answer, est: !!e.est && e.kind === "calc", txt: e.kind === "plain" ? String(EB.M.round(e.a, 4)) : e.kind === "calc" ? EB.M.eng(e.a, e.unit).replace(/\s/g, "") : "" }; });
    if (q.kind === "choice") await page.locator("#s-degree .opt").nth(k < 3 ? (q.answer ? 0 : 1) : q.answer).click();
    else {
      if (q.est) { await page.fill("#s-degree .mq-ein", "1"); await page.click("#s-degree [data-q=est]"); }
      await page.fill("#s-degree .mq-in", k < 3 ? "123456" : q.txt); await page.click("#s-degree [data-q=go]");
    }
    await page.click("#ex-next");
  }
  expect((await page.locator("#s-degree .ex-q").innerText()).includes("85%: First"), `${tag}: exam mark is wrong`);
  expect(await page.locator("#s-degree .ex-q li a").count() >= 1, `${tag}: exam did not list units to go over again`);
  await page.goto(base + "#degree/cir"); await page.waitForTimeout(150);
  expect((await page.locator("#s-degree").innerText()).includes("Best so far: 85%"), `${tag}: exam mark was not saved`);
  await page.goto(base + "../degree.html#cir4"); await page.waitForTimeout(300);
  expect(await page.locator("#cir4[open] .mcard").count() >= 4, `${tag}: website unit did not open from its link`);
  expect(await page.locator("#cir4 a[href='build-deg-a1.html']").count() === 1, `${tag}: website unit does not link to its lab`);
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; })); await page.waitForTimeout(300);
  await fits("website page");
  await page.close();
}
// ---------- Maths track ----------
// Every module plays through at phone size; the screens, header buttons and guide step at all three sizes.
for (const size of SIZES) {
  const page = await browser.newPage({ viewport: { width: size.width, height: size.height } });
  const tag = size.name + " maths";
  page.on("pageerror", (e) => errors.push(`${tag} pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${tag} console: ${m.text()}`); });
  await page.goto(base + "#maths"); await page.waitForTimeout(200);
  expect(await page.locator("#s-maths .mrow").count() >= 7, `${tag}: maths track lists too few modules`);
  const mods = size.name === "phone" ? ["m0", "m1", "m2", "torch", "m3", "m4", "m5", "m6", "m7", "m8", "m9", "m10", "m11", "m12", "m13", "l1", "l2", "l3", "l4", "l5", "l6", "l7", "l8"] : ["m0"];
  for (const id of mods) {
    await page.goto(base + "#maths/" + id); await page.waitForTimeout(150);
    const ok = await playModule(page, "#s-maths", (m) => errors.push(`${tag} ${id}: ${m}`));
    expect(ok && await page.evaluate((i) => EB.mathsDone(i), id), `${tag}: module ${id} did not finish`);
  }
  // Dragging tiles builds the equation (mouse here; the same pointer code handles touch).
  await page.evaluate(() => { const s = EB.get("maths", {}); s.m2 = Object.assign({}, s.m2, { i: 6 }); delete s.m2.done; EB.set("maths", s); });
  await page.goto(base + "#home"); await page.goto(base + "#maths/m2"); await page.waitForTimeout(200);
  for (const t of ["(", "Vs", "−", "Vf", ")", "÷", "I"]) {
    const s = await page.locator("#s-maths .eq-tray .eq-tile", { hasText: t }).first().boundingBox(), d = await page.locator("#s-maths .eq-line").boundingBox();
    await page.mouse.move(s.x + s.width / 2, s.y + s.height / 2); await page.mouse.down();
    await page.mouse.move(s.x + 20, s.y - 20, { steps: 3 }); await page.mouse.move(d.x + d.width - 8, d.y + d.height / 2, { steps: 5 }); await page.mouse.up();
  }
  expect((await page.locator("#s-maths .eq-live").innerText()).includes("66.7 Ω"), `${tag}: dragged equation did not give 66.7 Ω`);
  await page.click("#s-maths [data-eq=check]");
  expect(await page.locator("#s-maths .eq-out .ok").count() === 1, `${tag}: dragged equation not accepted`);
  // Wrong order: the unit strip says so before checking.
  await page.click("#s-maths [data-eq=clear]");
  await page.click("#s-maths [data-m=type]"); await page.fill("#s-maths .eq-in", "I / (Vs - Vf)");
  expect((await page.locator("#s-maths .eq-live").innerText()).includes("✗"), `${tag}: upside-down equation not flagged`);
  for (const s of ["drill", "sheet", "diagrams", "journal"]) { await page.goto(base + "#maths/" + s); await page.waitForTimeout(150); }
  await page.goto(base + "#maths/diagrams"); await page.waitForTimeout(200);
  await page.locator("#s-maths .bb-hole[data-h='c7']").first().click();
  expect((await page.locator("#s-maths .bb-info").first().innerText()).includes("column 7"), `${tag}: tapping a hole did not show its column`);
  await page.goto(base + "#maths/sheet"); await page.waitForTimeout(150);
  expect((await page.locator("#s-maths .fsheet").innerText()).includes("k ×1,000"), `${tag}: formula sheet missing the prefixes after M0`);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
  expect(!wide, `${tag}: maths screens scroll sideways`);
  // One tap from anywhere: the reference panel and the Bench.
  await page.goto(base + "#learn"); await page.waitForTimeout(150);
  await page.click("#hdr-ref"); await page.waitForTimeout(100);
  expect(await page.locator("#refp:not([hidden])").count() === 1, `${tag}: reference panel did not open`);
  for (const t of ["prefix", "vf", "circuits", "calc", "sheet"]) await page.click(`#refp [data-rt=${t}]`);
  await page.click("#refp-x");
  if (size.name === "phone") {
    await page.goto(base + "#maths/m1"); await page.waitForTimeout(150);
    await page.click("#hdr-bench"); await page.waitForTimeout(200);
    expect(page.url().endsWith("#sandbox"), `${tag}: Bench button did not open the Bench`);
    await page.click("#bench-back a"); await page.waitForTimeout(150);
    expect(page.url().endsWith("#maths/m1"), `${tag}: Bench did not go back to where you were`);
  }
  // The guide runs the module inside its own step.
  await page.evaluate(() => { EB.set("start", "zero"); EB.ensure("learn"); const s = EB.guideSteps(), i = s.findIndex((x) => x.route === "m/m0"); EB.set("skipped", Object.fromEntries(s.slice(0, i).map((x) => [x.route, "2026-01-01"]))); });
  await page.goto(base + "#learn/m/m0"); await page.waitForTimeout(200);
  expect(await page.locator("#s-learn #gm .m-head").count() === 1, `${tag}: guide step does not show the maths module`);
  expect(await page.locator("#s-learn .stepbar #sb-next").count() === 1, `${tag}: finished maths module does not unlock Next in the guide`);
  if (shots) await page.screenshot({ path: `${shots}/${tag.replace(" ", "-")}.png`, fullPage: true });
  await page.close();
}

// Code the chips: lessons in strict order, each one's 7 steps unlock in turn, and the boss opens after the level.
for (const size of [SIZES[0], SIZES[2]]) {
  const tag = "code " + size.name;
  const page = await browser.newPage({ viewport: { width: size.width, height: size.height } });
  page.on("pageerror", (e) => errors.push(`${tag} pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`${tag} console: ${m.text()}`); });
  await page.goto(base + "#code"); await page.waitForTimeout(250);
  const home = await page.locator("#s-code").innerText();
  expect(home.includes("Code the chips") && home.includes("C2 · Time and states"), `${tag}: coding track levels missing`);
  expect(await page.locator("#s-code .ct-lock").count() > 10, `${tag}: later lessons are not locked`);
  await page.goto(base + "#code/lesson/c0-2"); await page.waitForTimeout(200);
  expect((location => location)(await page.evaluate(() => location.hash)) === "#code", `${tag}: a locked lesson opened`);
  await page.goto(base + "#code/lesson/c0-1"); await page.waitForTimeout(200);
  const l = await page.evaluate(() => CTCore.find("c0-1").l);
  const next = async () => { await page.click("#s-code .ct-step.current [data-act=next]"); await page.waitForTimeout(60); };
  await next();
  await page.click("#s-code [data-act=predict] >> nth=0"); await next();
  expect(await page.locator("#s-code .ct-code").count() >= 1, `${tag}: build step has no code`);
  const [file] = await Promise.all([page.waitForEvent("download"), page.click("#s-code [data-act=voltwren]")]);
  expect(file.suggestedFilename().endsWith(".voltwren"), `${tag}: Open in Voltwren did not save a project file`); await next();
  await page.click("#s-code [data-act=reroll]"); await next();
  await page.click(`#s-code [data-act=bug][data-n="${l.bug.line}"]`); await next();
  for (let n = 0; n < l.quiz.length; n++) await page.click(`#s-code [data-act=quiz][data-n="${n}"][data-k="${l.quiz[n].a}"]`);
  await next(); await next();
  expect(await page.evaluate(() => EB.get("codeTrack", {})["c0-1"]) === 7, `${tag}: lesson not recorded as finished`);
  expect(await page.locator("#ct-fwd a").count() === 1, `${tag}: next lesson did not unlock`);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
  expect(!wide, `${tag}: a lesson scrolls sideways`);
  if (shots) await page.screenshot({ path: `${shots}/${tag.replace(" ", "-")}.png`, fullPage: true });
  await page.evaluate(() => { const p = {}; CTCore.all()[0].lessons.forEach((x) => { p[x.id] = 7; }); EB.set("codeTrack", p); });
  await page.goto(base + "#code/boss/c0"); await page.waitForTimeout(200);
  await page.click("#s-code [data-act=hint]"); await page.click("#s-code [data-act=beat]"); await page.waitForTimeout(100);
  expect(await page.evaluate(() => CTCore.unlocked(EB.get("codeTrack", {}), "c1-1")), `${tag}: beating the boss did not open level C1`);
  await page.goto(base + "#build/steady-hand"); await page.waitForTimeout(200);
  expect((await page.locator("#s-build").innerText()).includes("The code skills for this build"), `${tag}: build page does not link its code lessons`);
  await page.click('#s-build a[href="#code/boss/c2"]'); await page.waitForTimeout(150);
  expect(await page.evaluate(() => location.hash) === "#code", `${tag}: a locked boss opened from a build page`);
  // C5 runs on the XIAO ESP32-S3: its build step says so, and the wrap-up points into the novel.
  await page.evaluate(() => { const p = {}; CTCore.all().forEach((lv) => { if (lv.id !== "c5") { lv.lessons.forEach((x) => { p[x.id] = 7; }); p["boss:" + lv.id] = "2026-12-22"; } }); p["c5-1"] = 6; EB.set("codeTrack", p); });
  await page.goto(base + "#code/lesson/c5-1"); await page.waitForTimeout(250);
  const c5 = await page.locator("#s-code").innerText();
  expect(c5.includes("XIAO ESP32-S3") && c5.includes("Whisper Net"), `${tag}: C5 lesson missing its board or novel chapter`);
  expect((await page.locator("#s-code .ct-step.done details").first().innerHTML()).length > 0, `${tag}: C5 steps not shown`);
  // OHMI code review panel sits on the build step (no AI key here, so it explains how to turn it on).
  await page.goto(base + "#code/lesson/c0-1"); await page.waitForTimeout(200);
  expect(await page.locator("#s-code .ct-review").count() >= 1, `${tag}: no code review panel`);
  // Daily drill: 5 questions (answers are checked by tests/unit and tools/exact/ct-drills-check.mjs; here, walk the flow).
  await page.goto(base + "#check/drill"); await page.waitForTimeout(200);
  for (let k = 0; k < 5; k++) {
    if (k === 0) { await page.fill("#dr-in", "nonsense"); await page.click("#dr-go"); } else await page.click("#dr-no");
    await page.waitForTimeout(40); await page.click("#dr-next"); await page.waitForTimeout(40);
  }
  expect((await page.locator("#s-check").innerText()).includes("of 5"), `${tag}: drill did not finish`);
  expect(await page.evaluate(() => EB.get("codeDrill", {}).streak) === 1, `${tag}: drill streak not saved`);
  // Code review: finished lessons' questions come back; answer them all.
  await page.goto(base + "#check/code"); await page.waitForTimeout(200);
  for (let k = 0; k < 8; k++) {
    const b = page.locator("#s-check .ct-opt, #s-check .ct-line").first();
    if (!(await b.count())) break;
    await b.click(); await page.waitForTimeout(30); await page.click("#cr-next"); await page.waitForTimeout(30);
  }
  expect(Object.keys(await page.evaluate(() => EB.get("codeSR", {}))).length >= 4, `${tag}: code review not scheduled`);
  await page.close();
}
// Design reviews: the early sandbox tasks and the Status Band PCB reviewer hold their answers back.
for (const size of [SIZES[0], SIZES[1]]) {
  const page = await browser.newPage({ viewport: { width: size.width, height: size.height } }), tag = size.name + " design";
  page.on("pageerror", (e) => errors.push(`${tag} pageerror: ${e.message}`));
  await page.goto(base + "#briefs"); await page.waitForTimeout(200);
  await page.click("[data-design=torch]"); await page.waitForTimeout(200);
  expect(!(await page.locator("#sb-preset").isVisible()), `${tag}: ready-made examples shown on a design task`);
  await page.click("#ms-review");
  const q = page.locator("#ms-out .dr-ask").first();
  expect(await q.isVisible(), `${tag}: an empty design raised no question`);
  expect(!(await q.locator("[data-k=hint]").isVisible()) && !(await q.locator("[data-k=answer]").isVisible()), `${tag}: help shown before it was asked for`);
  await q.locator(".dr-btn").click();
  expect(await q.locator("[data-k=hint]").isVisible() && !(await q.locator("[data-k=answer]").isVisible()), `${tag}: first tap should show only the hint`);
  await q.locator(".dr-btn").click();
  expect(await q.locator("[data-k=answer]").isVisible(), `${tag}: second tap should show the answer`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag}: sandbox scrolls sideways`);
  await page.click("#ms-exit");
  await page.goto(base + "#build/status-band-pcb"); await page.waitForTimeout(300);
  expect(await page.locator("#s-build .dr").count() === 7, `${tag}: PCB reviewer missing from the build page`);
  await page.evaluate(() => document.querySelectorAll("#s-build details").forEach((d) => { d.open = true; }));
  await page.fill("#s-build [data-pcb=charge] [name=mah]", "150"); await page.fill("#s-build [data-pcb=charge] [name=set]", "1000"); await page.click("#s-build [data-pcb=charge] [data-go]");
  expect((await page.locator("#s-build [data-pcb=charge] .dr-res").innerText()).includes("Too fast"), `${tag}: a 1 A charge into 150 mAh wasn't questioned`);
  await page.close();
}
await browser.close();
server.close();
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("e2e: all screens and flows passed at phone, laptop and desktop sizes");
