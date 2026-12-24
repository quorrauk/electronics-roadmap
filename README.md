# Electronics Roadmap

A personal learning roadmap and project catalogue for getting from breadboard basics to designing my own PCBs, and on to wearables, Iron Man–style armour, smart glasses, AI gadgets and home automation. It also holds **Sparkbench**, a step-by-step learning app built from the same content.

- Live site: https://quorrauk.github.io/electronics-roadmap/
- Sparkbench in the browser: https://quorrauk.github.io/electronics-roadmap/app/
- What's new: [CHANGELOG.md](CHANGELOG.md)

The website is a plain static site (no build step) made for GitHub Pages.

## The step-by-step path

The homepage path and Sparkbench Projects follow skill order, in thirteen sections (`data/learn-path.js`). Each section has one milestone build, a software pass first, and optional practice projects that use the same skill. Milestone guides link to the next milestone.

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

Full details (parts, costs, links) are on the site.

## What's in it

- **Roadmap**: thirteen sections in `data/learn-path.js`, from circuits to the networked suit. Each section has one milestone build, a software-first pass in Tinkercad, Wokwi, KiCad or Fusion, and optional practice projects that use the same skill. The scene colour band is the Wokwi rebuild in the LED section, then the real bracelet after Bluetooth.
- **Step-by-step guides** (`guide.html?p=<id>`, content in `data/guides.js`): numbered instructions, checkpoints and hidden hints for each project.
- **Side quests**: 84 optional guided builds (Step 1 spin-offs, showcase builds, goth, furry, sci-fi props, adult lifestyle and more), plus an idea bank. Guides in `data/side-guides.js`, `data/more-guides.js` and `data/scifi-guides.js`.
- **Project catalogue**: 184 projects across 13 tracks, including the 32-step path, 84 side quests and 68 degree levels. Each has level, skills, parts, rough GBP cost, time and starter links. Filter by track, level or keyword, and tick projects off as you build them (saved in your browser).
- **Degree syllabus** (`degree.html`, and `#degree` in the app): four years of electronic engineering, following the published structure and topic order of Imperial College London's MEng in Electrical and Electronic Engineering, with our own lessons, problem sheets, labs and module exams. It isn't an Imperial course. The syllabus is `app/js/degree-data.js`; each module's lessons are a `app/js/degree-<module>.js` file that calls `EB.DEGREE.add(module, unit number, {...})` in the maths-module step format. So far: Mathematics 1A (8 units), Mathematics 1B (7), Analysis and Design of Circuits (8), Digital Electronics and Computer Architecture (8), Devices, Power and Communications (8), Programming for Engineers (6) and Electronics Design Project 1 (5). Their lab pages are in `tools/exact/b/g7_degree.py` and `g7_degree_*.py`.
- **Degree path**: 68 university-level levels in 9 tracks (maths, circuit theory, analogue, digital/FPGA, signals and control, power and RF, embedded, PCB pro, professional skills and capstone). Each ramps gently and ends with a prototype, online or real. Defined in `data/degree-a.js` and `data/degree-b.js` with `addDegreeTrack(title, blurb, levels)`, which adds the projects (`degree: true`), guides, ONLINE entries and `window.DEGREE` groups. Finishing them all gives the Graduate Engineer rank.
- **Exact builds**: fully spelled-out step-by-step pages. Each one has Part A, prototype it online (Wokwi diagram.json and full code, or exact Tinkercad, Falstad or KiCad steps); Part B, make it real (what each part is, shopping list, upload, wiring table, power); and Part C, assembly, safety, "what else you can do" and challenges. See [Exact build pages](#exact-build-pages) below.
- **Code the chips** (`code.html`): the microcontroller coding track, levels C0 to C8 (C0 to C4 on the Arduino Uno, C5 to C8 on the XIAO ESP32-S3; C8 is the capstone, all in Wokwi). A level picks its board with `board='xiao'` in its LEVEL dict. Lessons are plain data in `tools/exact/ct/c*.py`; mark the parts of a sketch the learner writes with `//@TODO …` and `//@END`. Run `python3 tools/exact/codetrack.py` to write `data/code-track.js` and copy `assets/code-track-core.js` (the lesson renderer, shared with the app) to `app/js/code-core.js`, then `node tools/app/build-data.mjs`. `tools/exact/ct-compile.sh [prefix]` compiles every sketch with arduino-cli (Uno for C0 to C4, XIAO_ESP32S3 with the esp32 core 3.1.1 from C5). The app shows each lesson's Sparkfall chapter by reading the novel's own `{ k: "lesson", track: "code", id }` blocks, so a chapter that uses a lesson links to it automatically.. The "What does this print?" drills live in `assets/code-drills.js` (copied to the app too); check their answers with `node tools/exact/ct-drills-check.mjs` (needs g++). `codetrack.py` also writes `data/code-links.js`, which `assets/game.js` uses to list the code lessons on each build page.
- **Zero to mega hero** (`hero.html`): 18 levels from motors, light and sensors to a repulsor, repair skills, a spinning "vinyl" LED display, then fantasy, real-tech and sci-fi inventions. Generated by `tools/exact/hero.py`.
- **Tool courses and tutorials**: `tinkercad.html`, `wokwi.html`, `kicad.html` (7 levels, schematic to Gerbers), `falstad.html`, `fusion.html` and `meter.html` (Tinkercad multimeter, then a real meter). `tutorials.html` lists them all, and each level starts with the clicks: which menu, which part, which terminal. Circuit and board levels say what reading to look for and show the sum worked through, so a simulation or a board can be checked rather than only copied.
- **Watch and read**: degree levels get YouTube and course links from `data/degree-videos.js`.
- **Learning resources**, including Paul McWhorter's lessons (toptechboy.com) linked from the matching steps.
- **Starter toolkit**, software (KiCad for boards, Fusion for enclosures and armour), UK suppliers, the best learning resources, and safety notes.

## Exact build pages

Every project has its own exact page, except 21 of the 68 degree levels, which get theirs as each module of the degree syllabus is written. The pages are generated, so edit the generator and its sketches, not the HTML.

- **149 `build-<id>.html` pages**, generated from specs. Each project is a small spec in `tools/exact/b/*.py` (one file per group, such as `g1a_foundations.py`), with sketches in `tools/exact/code/b/`. `tools/exact/builds.py` turns the specs into pages and writes `data/exact-builds.js` (`window.EXACT_BUILDS`), which the site and the app use to link to them. The Wokwi diagram.json and the wiring table come from one list of wires, so they always match. Run `python3 tools/exact/builds.py` for all groups, or `python3 tools/exact/builds.py g1a_foundations` for one.
- **12 hand-made showcase builds**: `scene-colour.html` (the signal-colour bracelet and pendant), `team-communicator.html`, `smart-visor.html`, `reactor.html` (the chest reactor), `pet-collar.html`, `light-harp.html`, `haunted-portrait.html`, `gem-gauntlet.html`, `storm-hammer.html`, `weather-cloud.html`, `wall-ghost.html` and `pet-translator.html`. Each comes from its own script in `tools/exact/` (for example `scene.py`, `reactor.py`) and the sketches in `tools/exact/code/`. Run `python3 tools/exact/<name>.py`.
- `tools/exact/check.sh` compile-checks every sketch, including `code/b`, against stub headers. The sketches have not yet been tested in Wokwi or on real hardware.

## Tool course scripts

- `tools/write-tutorials.py` writes `tutorials.html` and the click-by-click tool pages.
- `tools/expand-courses.py` adds click-by-click lists to the existing courses. Safe to run again.
- `tools/course-worked.py` adds the "what to look for" and worked-example blocks to course steps. Safe to run again.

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

- **Sparkfall (story mode)**: play Juno Vale, an inventor with no powers, who saves Brightwater by designing gadgets. Each mission teaches guide lessons (progress counts in both), then a spec sheet, a worked calculation from those figures, a design on a blank Bench to a strict spec (predict first, then power on), a field test driven by your own numbers, a rebuild in Tinkercad or Falstad with the readings typed in (checked against your design, not by AI), and the worked maths from your own design. Act 0 and Act 1 are in, including the Glitch boss; Acts 2 to 7 follow the course stages. Story and missions: `app/js/sparkfall-data.js`. **The novel** (Part I, chapters 1 to 4) reads as prose with the work between the scenes: idea cards, estimates, sums with fresh random numbers, the Bench, Tinkercad readings, Wokwi telemetry pasted back (a forgiving check), bug hunts, and Juno's notebook. Help is free and nobody gets stuck: OHMI works a version with different numbers after three tries, and Patch's note gets you through (marked as assisted). Chapters: `app/js/sparkfall-novel-data.js`; reader: `app/js/sparkfall-novel.js`.
- **Maths and logic track** (`#maths`, also `maths.html` on the site): modules M0 to M13 (units, Ohm's law, LEDs, power, series, parallel, Kirchhoff, dividers, batteries and regulators, RC and the 555 timer, transistors and MOSFETs, Thevenin, op-amps, AC and filters), the Pocket torch demo and the logic track L1 to L8 (binary and hex, gates, Boolean algebra, adders, flip-flops and the 74HC595, counters and state machines, memory, and a tiny 4-bit CPU you step through and then build in Logisim Evolution; truth tables, a bit flipper and the CPU stepper are their own step types), each run one step at a time: an idea card with "How would you know?", a worked example with every figure's source, the equation builder (drag tiles or type; it shows the unit as you build and flags wrong units), the rearranger, breadboard diagrams, then 10 random practice questions (8 to pass, 2 from earlier modules, estimate first) and predict, build, measure. The modules are also steps in the guide, straight after the lesson they build on. Daily drill, mistake journal and a printable formula sheet that fills in as modules finish. 📐 in the header opens the reference panel and 🔧 opens the Bench from any screen. Modules: `app/js/maths-data.js`; builder `app/js/eqb.js`; diagrams `app/js/bb.js`; screens `app/js/maths.js`.
- **Step-by-step guide**: tell it where you're starting (or take a quick check), then follow one list from zero to degree level: hands-on Tinkercad and Wokwi steps, short lessons with fresh questions and worked answers, and real builds, each stage ending with a "put it all together" project.
- **Help on every step**: a "Stuck?" panel with likely problems for that step, tap-to-explain jargon, "explain it back" before the answer is shown, a parts box that checks each build's parts list, and a photo check of your build.
- **Stages you earn**: each stage ends with a boss fight and a stage quiz; passing unlocks the next stage and gives a certificate. Predict-first simulator steps, spaced review of anything you got wrong, a safety coach, and a costed UK shopping list per stage.
- **Workshop**: component encyclopedia, datasheet trainer, symbol-to-breadboard practice, soldering simulator, design briefs, challenge mode, an AI tutor that gives hints (never answers), a skill map and a portfolio. The sandbox exports circuits to KiCad.
- **Design reviews**: draw a circuit in the sandbox, or a real board in KiCad (`status-band-pcb.html`), and ask what it thinks. It says what works and asks about what doesn't. Hints and answers appear only when asked for (`app/js/design.js`, `assets/pcb-check.js`).
- **Everyday comforts**: continue where you left off, search everything, keyboard shortcuts, bookmarks, a notebook per step (with whiteboard snapshots), a pop-out whiteboard for a second screen, light/dark theme, text size, easy-read text, read aloud, full backups and transfer codes to move to another device, an update check in the PC app, and an offline notice.
- **More practice**: a Wokwi wiring checker (paste diagram.json, get hints), "find it at home" tasks, a weekly recap, and teach mode where a parent or friend sets challenges from their own profile.
- **How do I…?**: recipes for everyday jobs (read resistor bands, pick an LED resistor, choose a battery), with the formula, an example and links. Only shows what fits your level.
- **My parts** (`#myparts`): a picture card for each part you own, with what it has, what it can do and which builds use it. Load many at once from a parts file (format in `app/docs/architecture.md`).
- **Parts scanner** that teaches what each colour band means; **circuit sandbox** where LEDs burn out, resistors overheat, capacitors burst and fuses blow; **fault clinic**; **scope** and **colour trainers**; **whiteboard** with a calculator and level-appropriate formulas.
- **Profiles** for several learners on one device; XP, levels and badges.
- No adult lifestyle content (it stays on the website).

### Commands

| Command | What it does |
| --- | --- |
| `npm test` | Unit tests. |
| `npm run test:e2e` | Browser tests at phone, laptop and desktop sizes (`tests/e2e.mjs`). |
| `npm run app:data` | Rebuilds the app's data from the site's `data/` files. CI checks it is up to date and has no adult content. |
| `npm run desktop:dev` | Runs the PC app (Tauri) in development. |
| `npm run desktop:build` | Builds the PC app locally. |

### Android app

The **Android app (APK)** GitHub Action adds `Sparkbench_<version>.apk` to each release after the PC installer. Download it on the phone and open it (Android asks once to allow installs from your browser). To sync with the PC, use Settings → Sync on both.

It needs one repository secret, `ANDROID_KEYSTORE_BASE64`: a signing key as a base64 PKCS#12 file with the password `sparkbench`. The secret itself is the protection, so never commit the file, and keep a backup: phones refuse updates signed with another key. On Windows, in PowerShell:

```powershell
$c = New-SelfSignedCertificate -Subject "CN=Sparkbench" -KeyAlgorithm RSA -KeyLength 2048 -KeyExportPolicy Exportable -CertStoreLocation Cert:\CurrentUser\My -NotAfter (Get-Date).AddYears(30)
$f = "$HOME\Documents\sparkbench-android-key.pfx"
Export-PfxCertificate -Cert $c -FilePath $f -Password (ConvertTo-SecureString "sparkbench" -AsPlainText -Force) | Out-Null
[Convert]::ToBase64String([IO.File]::ReadAllBytes($f)) | Set-Clipboard
```

To build it yourself (Android SDK, NDK and Rust needed): `cd native && npm ci && npm run android:init && npm run android:build`.

### Releasing

Bump the version, then push a tag such as `v1.3.2`. The "PC app (Windows installer)" workflow builds the installer and the signed updater files. Sparkbench is version 1.4.0 and the offline cache name is `sparkbench-v24`. Architecture, security and full release steps: `app/docs/architecture.md`.

### AI proxy (`server/ai-proxy`)

A small Cloudflare Worker that lets Sparkbench's **AI identify** work without an API key in the app. It holds the key as a secret, accepts only small JPEG photos from the app's own origins, rate-limits each IP and uses a fixed tutor prompt. It is not deployed yet. Deploy steps are in `server/ai-proxy/README.md`.
