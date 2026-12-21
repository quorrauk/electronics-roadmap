# Changelog

Notable changes to the Electronics Roadmap site and the Sparkbench app, newest first.

## Learning check, and the rest of Sparkfall Act 1

- Sparkbench has a **Learning check** at `#check`, linked from the guide and from More. It lists saved predictions, Sparkfall Bench predictions against the locked design, reviews that are due, and each stage quiz. **Redo without the worked example** asks a fresh question from a lesson you have started. The working appears only after the answer. A miss goes back into the review queue.
- Sparkfall Act 1 now continues after Kestrel's wing lights. **The hot resistor** teaches power and why one ¼ W resistor cooks. **The burnt labels** is resistor colour bands, then the 4.7 kΩ marker. **Two feeds, one return** is Kirchhoff: two branch currents add in the return. Each has a spec sheet, a worked example, a Bench prediction, and a Tinkercad rebuild.
- Finishing those missions unlocks the Act 1 boss: Glitch's 47 Ω LED killer, the same sandbox fight as the guide's basics boss.

## Tutorials you can follow inside the programs

- The homepage section is called **Tutorials**, and `tutorials.html` lists each program.
- Tinkercad, Wokwi and KiCad levels now start with the clicks: which menu, which part, which terminal.
- `meter.html` shows the Tinkercad multimeter, then a real meter: black lead in COM, red lead in VΩmA, voltage across a part, current only with the meter in the gap. Current enters at the red terminal or red probe and leaves at the black one.
- `falstad.html` and `fusion.html` are new. Wokwi has no multimeter, and the Wokwi tutorial says to measure current in Tinkercad.
- Sparkbench has a Tutorials screen. Every step is open, and a tick counts in the guide.
- Sparkbench is version 1.3.2. The offline cache name is `sparkbench-v23`. Pushing the `v1.3.2` tag builds the Windows installer and the signed updater files.

## Worked examples, from the spec sheet to the tools

A spec sheet gives the figures. The worked example shows the sum. The bench or the simulator is where you apply it and check it.

- Every Sparkfall mission now has a worked example after the spec sheet. For Wake OHMI that is the lamp resistance, then 25% power on 1.5 V, 100% on 3 V, and 900% on 9 V, before the blank Bench.
- Later missions show the method and check one value. The final resistor or divider choice stays on the Bench.
- The check question has to be answered before Next unlocks. Old saves move onto the new step, so a finished sheet does not skip the working, and a powered design keeps its prediction lock after a reload.
- Tinkercad and Wokwi circuit levels on the website say what reading to look for and show the sum. Sparkbench already walked some of those steps that way.
- `kicad.html` is a 7-level course: schematic, the 3 V resistor sum, ERC, footprints, layout and track width, DRC and Gerbers, then change 100 Ω to 220 Ω and predict 4.5 mA. It is linked from Learn the tools, and the guide uses it before the badge build.
- Exact-build part cards that were blank now say what the part is and why it is there.
- Review fixes in the same pass: torch and fuse checks compare typed readings with the locked design; wing lights must still give the white LED at least 8 mA if Vf is 3.2 V (56 Ω fails, 47 Ω can pass); the AI proxy measures the body that arrived; `tools/exact/check.sh` also compile-checks `code/b` sketches.

## One milestone per section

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

## Sparkbench instrument look

Sparkbench now reads as a bench instrument rather than a flat dark page.

- Warm top bar and, on a wide screen, a warm left rail. The page itself stays a dark workbench with a faint dot grid. On a phone the tab bar stays at the bottom.
- Level, XP and step counts use a segmented meter and tabular figures. Cyan fills the first part of the meter, orange the rest.
- The next step is the marked card, and the main action is orange with dark text, so the label stays readable.
- Tab icons are line drawings. Guide, Scan, Build, Fix and Projects have a faint schematic mark in the corner.
- Light theme, text size, easy-read and reduced motion still work. The website shares the same colours. Unlocked colour themes still change the website accents.
- The parts list prints as a bench sheet: navigation and buttons drop away, and parts already marked bought are left off.
- There are no decorative controls. Nothing that looks like a switch or a dial is there unless it does something.
