# Electronics Roadmap

A personal learning roadmap and project catalogue for getting from breadboard basics to designing my own PCBs, and on to wearables, Iron Man–style armour, smart glasses, AI gadgets and home automation.

It's a plain static site (no build step) made for GitHub Pages.

## The step-by-step path

Build these in order. Full details (parts, costs, links) are on the site.

### Stage 1: Foundations (weeks 1–4)

1. **Breadboard LED & resistor lab** (Foundations, Beginner, £15–25)
2. **Solder your first kit** (Foundations, Beginner, £35–60 (iron is the main cost))
3. **555 timer & transistor switching** (Foundations, Improver, £10–15)
4. **Power, regulators & batteries** (Foundations, Improver, £15–25)

### Stage 2: Microcontrollers (months 1–3)

5. **Arduino sensor dashboard** (Microcontrollers, Beginner, £20–35)
6. **Set up Home Assistant** (Home automation, Beginner, £70–120)
7. **ESP32 Wi-Fi controlled LEDs** (Microcontrollers, Improver, £20–30)
8. **Pico servo & motor controller** (Microcontrollers, Improver, £15–25)
9. **ESPHome room sensors** (Home automation, Improver, £10–20 per room)
10. **Arc-reactor chest light** (Armour & props, Beginner, £20–35)
11. **Bluetooth LE remote & phone app link** (Microcontrollers, Intermediate, £10–20)
12. **Zigbee network & smart switches** (Home automation, Improver, £40–80)

### Stage 3: PCB design in KiCad (months 3–6)

13. **First PCB: LED badge in KiCad** (PCB design, Improver, £10–20 incl. shipping)
14. **SMD sensor breakout board** (PCB design, Intermediate, £40–90 (mostly tools))
15. **Glowing sound-reactive cuff** (Wearables, Improver, £20–35)
16. **Repulsor glove with sound** (Armour & props, Improver, £25–45)
17. **Your own ESP32 board** (PCB design, Advanced, £30–60 for 5 assembled)
18. **Whole-home energy monitor** (Home automation, Intermediate, £40–70)

### Stage 4: Wearables & armour (months 6–12)

19. **Gesture recognition on a microcontroller** (AI & edge ML, Intermediate, £15–35)
20. **DIY fitness band** (Wearables, Intermediate, £25–40)
21. **Motorised helmet faceplate** (Armour & props, Intermediate, £40–80 (+ filament))
22. **Offline wake word & voice commands** (AI & edge ML, Intermediate, £15–30)
23. **LED notification glasses** (Smart glasses, Intermediate, £20–35)
24. **Object-detecting camera** (AI & edge ML, Intermediate, £110–170)
25. **Flex PCB & tiny form factors** (PCB design, Advanced, £30–70)
26. **Custom multi-sensor PCB** (Home automation, Advanced, £50–100 for 5)

### Stage 5: Glasses, AI & integration (12 months +)

27. **Custom smartwatch on your own PCB** (Wearables, Advanced, £50–100)
28. **Clip-on HUD display** (Smart glasses, Advanced, £30–60)
29. **Helmet HUD with camera** (Armour & props, Advanced, £60–110)
30. **Local AI home assistant** (AI & edge ML, Advanced, £80–300 (depends on the PC))
31. **AI camera glasses** (Smart glasses, Stretch goal, £40–90)
32. **Networked suit: one brain, many limbs** (Armour & props, Stretch goal, £150–300)

## What's in it

- **Roadmap**: five stages, from foundations to microcontrollers, PCB design in KiCad, wearables & armour, then glasses/AI/integration.
- **Step-by-step guides** (`guide.html?p=<id>`, content in `data/guides.js`): numbered instructions, checkpoints and hidden hints for each project.
- **Side quests**: 68 optional guided builds (Step 1 spin-offs, showcase builds, goth, furry, sci-fi props, adult lifestyle and more), plus an idea bank. Guides in `data/side-guides.js`, `data/more-guides.js` and `data/scifi-guides.js`.
- **Project catalogue**: 136 projects across 13 tracks, each with level, skills, parts, rough GBP cost, time and starter links. Filter by track, level or keyword, and tick projects off as you build them (saved in your browser).
- **Degree path**: 36 university-level levels in 9 tracks (maths, circuit theory, analogue, digital/FPGA, signals and control, power and RF, embedded, PCB pro, professional skills and capstone). Each ramps gently and ends with a prototype, online or real. Defined in `data/degree-a.js` and `data/degree-b.js` with `addDegreeTrack(title, blurb, levels)`, which adds the projects (`degree: true`), guides, ONLINE entries and `window.DEGREE` groups. Finishing them all gives the Graduate Engineer rank.
- **Exact builds**: `scene-colour.html` is a fully spelled-out build (Wokwi diagram.json, complete code, wiring tables, bracelet and pendant). Degree levels get "Watch and read" YouTube and course links from `data/degree-videos.js`.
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
