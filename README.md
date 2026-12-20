# Electronics Roadmap

A personal learning roadmap and project catalogue for getting from breadboard basics to designing my own PCBs, and on to wearables, Iron Man–style armour, smart glasses, AI gadgets and home automation.

It's a plain static site (no build step) made for GitHub Pages.

## What changed

### Learning check, and the rest of Sparkfall Act 1

- Sparkbench has a **Learning check** at `#check`, linked from the guide and from More. It lists saved predictions, Sparkfall Bench predictions against the locked design, reviews that are due, and each stage quiz. **Redo without the worked example** asks a fresh question from a lesson you have started. The working appears only after the answer. A miss goes back into the review queue.
- Sparkfall Act 1 now continues after Kestrel's wing lights. **The hot resistor** teaches power and why one ¼ W resistor cooks. **The burnt labels** is resistor colour bands, then the 4.7 kΩ marker. **Two feeds, one return** is Kirchhoff: two branch currents add in the return. Each has a spec sheet, a worked example, a Bench prediction, and a Tinkercad rebuild.
- Finishing those missions unlocks the Act 1 boss: Glitch's 47 Ω LED killer, the same sandbox fight as the guide's basics boss.

### Tutorials you can follow inside the programs

- The homepage section is called **Tutorials**, and `tutorials.html` lists each program.
- Tinkercad, Wokwi and KiCad levels now start with the clicks: which menu, which part, which terminal.
- `meter.html` shows the Tinkercad multimeter, then a real meter: black lead in COM, red lead in VΩmA, voltage across a part, current only with the meter in the gap. Current enters at the red terminal or red probe and leaves at the black one.
- `falstad.html` and `fusion.html` are new. Wokwi has no multimeter, and the Wokwi tutorial says to measure current in Tinkercad.
- Sparkbench has a Tutorials screen. Every step is open, and a tick counts in the guide.
- Sparkbench is version 1.3.1. The offline cache name is `sparkbench-v22`. The Windows installer on the releases page is still 1.3.0 until a new build is published.


This is the record of the learning-path, worked-example and Sparkbench look changes.

### Worked examples, from the spec sheet to the tools

A spec sheet gives the figures. The worked example shows the sum. The bench or the simulator is where you apply it and check it.

- Every Sparkfall mission now has a worked example after the spec sheet. For Wake OHMI that is the lamp resistance, then 25% power on 1.5 V, 100% on 3 V, and 900% on 9 V, before the blank Bench.
- Later missions show the method and check one value. The final resistor or divider choice stays on the Bench.
- The check question has to be answered before Next unlocks. Old saves move onto the new step, so a finished sheet does not skip the working, and a powered design keeps its prediction lock after a reload.
- Tinkercad and Wokwi circuit levels on the website say what reading to look for and show the sum. Sparkbench already walked some of those steps that way.
- `kicad.html` is a 7-level course: schematic, the 3 V resistor sum, ERC, footprints, layout and track width, DRC and Gerbers, then change 100 Ω to 220 Ω and predict 4.5 mA. It is linked from Learn the tools, and the guide uses it before the badge build.
- Exact-build part cards that were blank now say what the part is and why it is there.
- Review fixes in the same pass: torch and fuse checks compare typed readings with the locked design; wing lights must still give the white LED at least 8 mA if Vf is 3.2 V (56 Ω fails, 47 Ω can pass); the AI proxy measures the body that arrived; `tools/exact/check.sh` also compile-checks `code/b` sketches.

### One milestone per section

The homepage path and Sparkbench Projects now follow skill order. Each section has one milestone, a software pass first, and optional practice projects.

1. Circuits, before code — breadboard LED and resistor lab. Tinkercad, then the real breadboard.
2. Switching and power — 555 timer. Soldering and the bench supply come first.
3. Hello world and first sketches — Arduino sensor dashboard. Wokwi, then the real board.
4. Addressable LEDs — ESP32 Wi-Fi LEDs. The scene colour band is rebuilt in Wokwi here.
5. Servos and moving parts — Pico servo.
6. Home sensors — ESPHome room sensors, after Home Assistant is set up.
7. Wearable light — arc-reactor chest light.
8. Phone link — the real scene colour bracelet or pendant, after the Bluetooth remote. In Sparkbench the milestone is the Bluetooth remote, because the adult track stays on the website.
9. First boards in KiCad — LED badge.
10. Gloves and props — repulsor glove.
11. Gesture and the wrist — light blade, after gesture recognition.
12. Mechanisms and fitted cases — motorised helmet, designed in Fusion first.
13. Glasses, AI and the suit — networked suit.

The 148 projects are each in one section. Milestone guides link to the next milestone. The app guide’s build list uses the same order.

### Sparkbench instrument look

Sparkbench now reads as a bench instrument rather than a flat dark page.

- Warm top bar and, on a wide screen, a warm left rail. The page itself stays a dark workbench with a faint dot grid. On a phone the tab bar stays at the bottom.
- Level, XP and step counts use a segmented meter and tabular figures. Cyan fills the first part of the meter, orange the rest.
- The next step is the marked card, and the main action is orange with dark text, so the label stays readable.
- Tab icons are line drawings. Guide, Scan, Build, Fix and Projects have a faint schematic mark in the corner.
- Light theme, text size, easy-read and reduced motion still work. The website shares the same colours. Unlocked colour themes still change the website accents.
- The parts list prints as a bench sheet: navigation and buttons drop away, and parts already marked bought are left off.
- There are no decorative controls. Nothing that looks like a switch or a dial is there unless it does something.

Sparkbench is version 1.3.0. The offline cache name is `sparkbench-v21`.

## The step-by-step path

Follow the thirteen sections above, in that order. Full details (parts, costs, links) are on the site.

## What's in it

- **Roadmap**: thirteen sections in `data/learn-path.js`, from circuits to the networked suit. Each section has one milestone build, a software-first pass in Tinkercad, Wokwi, KiCad or Fusion, and optional practice projects that use the same skill. The scene colour band is the Wokwi rebuild in the LED section, then the real bracelet after Bluetooth.
- **Step-by-step guides** (`guide.html?p=<id>`, content in `data/guides.js`): numbered instructions, checkpoints and hidden hints for each project.
- **Side quests**: 80 optional guided builds (Step 1 spin-offs, showcase builds, goth, furry, sci-fi props, adult lifestyle and more), plus an idea bank. Guides in `data/side-guides.js`, `data/more-guides.js` and `data/scifi-guides.js`.
- **Project catalogue**: 148 projects across 13 tracks, including the 32-step path, 80 side quests and 36 degree levels. Each has level, skills, parts, rough GBP cost, time and starter links. Filter by track, level or keyword, and tick projects off as you build them (saved in your browser).
- **Degree path**: 36 university-level levels in 9 tracks (maths, circuit theory, analogue, digital/FPGA, signals and control, power and RF, embedded, PCB pro, professional skills and capstone). Each ramps gently and ends with a prototype, online or real. Defined in `data/degree-a.js` and `data/degree-b.js` with `addDegreeTrack(title, blurb, levels)`, which adds the projects (`degree: true`), guides, ONLINE entries and `window.DEGREE` groups. Finishing them all gives the Graduate Engineer rank.
- **Exact builds**: `scene-colour.html`, `team-communicator.html`, `smart-visor.html`, `reactor.html` (the chest reactor), `pet-collar.html`, `light-harp.html`, `haunted-portrait.html`, `gem-gauntlet.html`, `storm-hammer.html`, `weather-cloud.html`, `wall-ghost.html` and `pet-translator.html` are fully spelled-out builds, generated by `tools/exact/*.py` from the sketches in `tools/exact/code/` (run `python3 tools/exact/<name>.py`; `tools/exact/check.sh` compile-checks the sketches against stub headers). The scene colour page is (Wokwi diagram.json, complete code, wiring tables, bracelet and pendant). Degree levels get "Watch and read" YouTube and course links from `data/degree-videos.js`.
- **Tool courses**: `tinkercad.html`, `wokwi.html` and `kicad.html`. Circuit and board levels say what reading to look for and show the sum worked through, so a simulation or a board can be checked rather than only copied.
- **Learning resources**, including Paul McWhorter's lessons (toptechboy.com) linked from the matching steps.
- **Starter toolkit**, software (KiCad for boards, Fusion for enclosures and armour), UK suppliers, the best learning resources, and safety notes.

## Guide depth

`data/deep-*.js` use `enrich(id, {...})` to add per-step `why`, `lookup`, `code` (starter code with TODOs) and `quiz`, plus project-level `learn`, `quiz`, `bridge` (online to real parts) and `challenge`. Step numbers are final numbers after any inserts.

## Add or edit a project

Edit [`data/projects.js`](data/projects.js): copy an existing entry, give it a unique `id`, and pick a `track` and `level` (1–5).

## Run locally

Open `index.html` in a browser. No server needed.

## Publish with GitHub Pages

Settings → Pages → Source: *Deploy from a branch* → Branch: `main`, folder `/ (root)`.

## Player HQ, XP and the offline app

- `assets/game.js` (loaded on every page) works out XP from what this browser has saved: 100 per finished build, 10 per ticked step, 5 per right quiz answer, 25 per build log entry, 20 per fault fixed, and 10–30 per daily challenge. Levels, titles, colour themes and unlocks come from XP. Anything marked `data-unlock="N"` is covered until Level N, with a "Peek anyway" button.
- `hq.html` with `assets/hq.js` and `assets/hq-data.js`: level and XP breakdown, daily challenge (seeded by date, with streaks), parts inventory (matches each project's parts list against `PART_CATS`), fault finder (`FAULTS` tree), build log with photos, unlocks and themes, badges, and backup/restore of all progress as a JSON file.
- `manifest.webmanifest` and `sw.js` make the site installable and usable offline. After adding pages or assets, run `python3 tools/make-sw.py` to update the offline file list. The service worker leaves anything under `/app/` alone.

## Sparkbench app (`app/`)

A step-by-step learning app built from this site. **PC first** (a Windows installer built by GitHub Actions: Actions → "PC app (Windows installer)"), then Android and Google Play from the same code (`native/`, Tauri 2). It also runs in the browser at `/app/` and works offline.

- **Sparkfall (story mode)**: play Juno Vale, an inventor with no powers, who saves Brightwater by designing gadgets. Each mission teaches guide lessons (progress counts in both), then a spec sheet, a worked calculation from those figures, a design on a blank Bench to a strict spec (predict first, then power on), a field test driven by your own numbers, a rebuild in Tinkercad or Falstad with the readings typed in (checked against your design, not by AI), and the worked maths from your own design. Act 0 and Act 1 are in, including the Glitch boss; Acts 2 to 7 follow the course stages. Story and missions: `app/js/sparkfall-data.js`.
- **Step-by-step guide**: tell it where you're starting (or take a quick check), then follow one list from zero to degree level: hands-on Tinkercad and Wokwi steps, short lessons with fresh questions and worked answers, and real builds, each stage ending with a "put it all together" project.
- **Help on every step**: a "Stuck?" panel with likely problems for that step, tap-to-explain jargon, "explain it back" before the answer is shown, a parts box that checks each build's parts list, and a photo check of your build.
- **Stages you earn**: each stage ends with a boss fight and a stage quiz; passing unlocks the next stage and gives a certificate. Predict-first simulator steps, spaced review of anything you got wrong, a safety coach, and a costed UK shopping list per stage.
- **Workshop**: component encyclopedia, datasheet trainer, symbol-to-breadboard practice, soldering simulator, design briefs, challenge mode, an AI tutor that gives hints (never answers), a skill map and a portfolio. The sandbox exports circuits to KiCad.
- **Everyday comforts**: continue where you left off, search everything, keyboard shortcuts, bookmarks, a notebook per step (with whiteboard snapshots), a pop-out whiteboard for a second screen, light/dark theme, text size, easy-read text, read aloud, full backups and transfer codes to move to another device, an update check in the PC app, and an offline notice.
- **More practice**: a Wokwi wiring checker (paste diagram.json, get hints), "find it at home" tasks, a weekly recap, and teach mode where a parent or friend sets challenges from their own profile.
- **How do I…?**: recipes for everyday jobs (read resistor bands, pick an LED resistor, choose a battery), with the formula, an example and links. Only shows what fits your level.
- **Parts scanner** that teaches what each colour band means; **circuit sandbox** where LEDs burn out, resistors overheat, capacitors burst and fuses blow; **fault clinic**; **scope** and **colour trainers**; **whiteboard** with a calculator and level-appropriate formulas.
- **Profiles** for several learners on one device; XP, levels and badges.
- No adult lifestyle content (it stays on the website).

Tests: `npm test` (unit) and `node tests/e2e.mjs` (phone, laptop and desktop sizes). App data: `npm run app:data`. Architecture, security and release steps: `app/docs/architecture.md`.
