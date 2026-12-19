from lib import *
S = Steps(); st = S.step

WHY = [
("Arrays keep eight strings tidy", "const int BEAM_PIN[BEAMS] = { D0, D1, ... };\nbool broken[BEAMS];",
 "Instead of eight copies of the same code, each string is a number from 0 to 7, and arrays hold its pin, its note and whether it's broken. One <code>for</code> loop checks them all. Want 12 strings? Change <code>BEAMS</code> and add pins and notes, and nothing else changes."),
("Notes are numbers", "float frequency(int midiNote) { return 440.0 * pow(2, (midiNote - 69) / 12.0); }",
 "Musicians and computers number every note: 60 is middle C, 69 is the A that orchestras tune to (440 Hz). Each step up multiplies the frequency by the 12th root of 2, so 12 steps doubles it: one octave. This formula turns any note number into hertz for <code>tone()</code>. <code>NAMES[note % 12]</code> gives its letter, and <code>note / 12 − 1</code> its octave, so 60 prints as C4."),
("A scale is a pattern of steps", "const int SCALE[BEAMS] = { 0, 2, 4, 5, 7, 9, 11, 12 };",
 "A major scale goes up in steps of 2, 2, 1, 2, 2, 2, 1, which gives these offsets from the root note. Every note in it sounds good with every other, so anyone can play the harp and it sounds musical. Swap in <code>{ 0, 3, 5, 7, 10, 12, 15, 17 }</code> for a minor pentatonic: instantly bluesy, and impossible to play a 'wrong' note."),
("Only act when something changes", "if (b != broken[i] && now - changedAt[i] > 15) { ... }",
 "The loop runs thousands of times a second, but a note should start once, when your hand first enters the beam, and stop once when it leaves. Comparing with the last state (<code>broken[i]</code>) finds those moments: an 'edge'. The 15 ms check ignores the flicker as your fingers' edge passes through the beam, which would otherwise retrigger the note."),
("One speaker, many hands", "playing = i;\n...\nfor (int j = BEAMS - 1; j >= 0; j--) if (broken[j]) { playing = j; break; }",
 "<code>tone()</code> can only play one note at a time (it's 'monophonic'). So the newest string wins. When you let go of it, the code looks for any other string you're still holding and goes back to that, like a synthesiser's 'last note priority'. MIDI doesn't have this limit: every string sends its own note on and off, so your computer can play chords."),
("Talking MIDI", "uint8_t msg[3] = { 0x90, note, 100 };  // note on\n{ 0x80, note, 0 }                       // note off",
 "MIDI is a 40-year-old language that every music app still speaks. A message is three bytes: what happened (0x90 = note on, channel 1; 0x80 = note off), which note, and how hard (velocity, 0–127). With USB MIDI the XIAO looks like a keyboard to your computer, so any free synth or music app can turn your harp into a piano, strings or a choir."),
]

PARTS = [
("🧠 Seeed XIAO ESP32-S3", "Your ESP32-S3 board. Its USB is built into the chip ('native USB').", "Native USB lets it pretend to be a MIDI keyboard. Its 11 pins handle 8 beams and a speaker."),
("🔦 8 × IR break-beam sensor pairs (3 mm or 5 mm, e.g. Adafruit 2167/2168)", "An infrared LED (the emitter) and a receiver that faces it. The receiver's output goes LOW when the beam is broken.", "Infrared is invisible and eye-safe, and works in daylight. Each pair is one string. 3 mm pairs work up to about 25 cm apart, 5 mm pairs up to about 50 cm."),
("🔊 PAM8302 mini amplifier + 4–8 Ω speaker", "A tiny amplifier that makes the XIAO's tone loud enough to fill a room.", "A pin can only drive a quiet piezo. The amp gives you real volume with a volume knob."),
("🪵 Frame", "Two uprights (or a U shape) about 40 cm wide, holding the emitters on one side and the receivers on the other.", "The beams need to line up and stay lined up, so the frame must be stiff."),
("✨ (Optional) visible beams: low-power Class 2 red laser modules or bright LEDs + a little haze", "Purely for show, next to each IR beam.", "The IR beams do the sensing; visible light just makes it look like a harp of light. See the safety step."),
]

simsec = [
st("Open a XIAO ESP32-S3 in Wokwi", '<p>Go to <a href="https://wokwi.com/projects/new/esp32-s3" target="_blank" rel="noopener">wokwi.com/projects/new/esp32-s3</a>. This build needs no libraries online.</p>'),
st("Paste the circuit", code("🔌 diagram.json", "harp-diagram.json") + '<p class="check"><strong>✅ Done when:</strong> A XIAO, a buzzer and eight buttons, S1 to S8. Each button stands in for one beam of light.</p>'),
st("Paste the code and play", '<p>Paste this into <code>sketch.ino</code> and press ▶. Click and hold the buttons one at a time, low to high.</p>' + code("⌨️ sketch.ino (online and real harp)", "harp.ino") + '<p class="check"><strong>✅ Done when:</strong> A C major scale: do, re, mi, fa, so, la, ti, do. The Serial Monitor prints each note, like <code>String 1: C4 (261.6 Hz)</code>.</p><p class="hint">💡 No sound? Click the page first, and check your computer\'s volume.</p>'),
st("Play a tune", '<p>Try "Twinkle Twinkle": S1 S1 S5 S5 S6 S6 S5, S4 S4 S3 S3 S2 S2 S1.</p><p class="check"><strong>✅ Done when:</strong> You recognise the tune.</p>'),
st("Hold two strings", '<p>Hold S3, then press and release S6 while still holding S3.</p><p class="check"><strong>✅ Done when:</strong> You hear S3, then S6, then S3 again when you let go of S6.</p><p class="why">🤔 Find the loop that searches for "another held string" in the code. Why does it count down from 7?</p>'),
st("Understand the code (the why)", whys(WHY, '<p>Every part of the program, and why it\'s written that way.</p>') + '<p class="check"><strong>✅ Done when:</strong> Test yourself: change <code>ROOT</code> to 48. Predict how the harp sounds, then check.</p>'),
st("Make it yours", '<p>Change the scale to the minor pentatonic above and improvise. Then add a ninth string on D9 that plays a low "bass" note (ROOT − 12).</p><p class="check"><strong>✅ Done when:</strong> Both work, and you can explain what <code>SCALE</code> does.</p>'),
]

realsec = [
st("Know your parts", parts(PARTS, '<p>What each part is and why it\'s here.</p>')),
st("Get the parts", table(["Part", "About"], [
  ["8 × IR break-beam pairs (3 mm or 5 mm)", "£16–30"],
  ["PAM8302 amplifier + 40 mm 4–8 Ω speaker", "£5–8"],
  ["Wood or printed frame, hook-up wire, a breadboard or stripboard", "£5–10"],
  ["Optional: 8 × low-power Class 2 (≤ 1 mW) laser modules, or bright LEDs", "£5–10"],
  ["USB-C cable to power it from a computer or USB supply", "you have one"]]) + '<p class="muted">About £30–50 with the XIAO you have.</p>'),
st("Test one beam", table(["From", "To"], [
  ["Emitter red / black", "<strong>3V3</strong> / <strong>GND</strong>"],
  ["Receiver red / black", "<strong>3V3</strong> / <strong>GND</strong>"],
  ["Receiver white (signal)", "XIAO <strong>D0</strong>"]]) +
  '<p>Point the emitter at the receiver, 20 cm apart, and upload the harp code.</p><p class="check"><strong>✅ Done when:</strong> Your hand in the beam plays C on the speaker (wire it in the next step, or watch the Serial Monitor for now).</p><p class="why">🤔 <strong>Why no resistor on the signal wire?</strong> The receiver only ever pulls the wire to GND. <code>INPUT_PULLUP</code> turns on a resistor inside the XIAO that holds it HIGH the rest of the time, exactly like a button.</p>'),
st("Wire all eight and the speaker", table(["From", "To"], [
  ["Receiver 1–8 signal", "XIAO <strong>D0 … D7</strong> (in order, low to high)"],
  ["All emitters and receivers +/−", "<strong>3V3</strong> / <strong>GND</strong> (use a power rail)"],
  ["XIAO <strong>D8</strong>", "1 kΩ → PAM8302 <strong>A+</strong>"],
  ["PAM8302 <strong>A−</strong> and <strong>GND</strong>", "<strong>GND</strong>"],
  ["PAM8302 <strong>VIN</strong>", "XIAO <strong>5V</strong>"],
  ["PAM8302 <strong>+ / −</strong> outputs", "speaker"]]) +
  '<p class="check"><strong>✅ Done when:</strong> Every beam plays its own note, and the volume knob on the amp works.</p><p class="hint">💡 A note that won\'t stop? That beam is misaligned, so the receiver never sees the emitter. Line them up, or move them closer.</p>'),
st("Become a USB MIDI instrument", '''<ol><li>Install the <strong>Adafruit TinyUSB Library</strong>.</li>
<li>In the Tools menu, set <strong>USB Mode</strong> to <strong>USB-OTG (TinyUSB)</strong>. (Check the library's readme if your menu names it differently.)</li>
<li>Set <code>#define USB_MIDI 1</code> and upload.</li>
<li>Open a free browser synth that accepts MIDI (search "Web MIDI synth") or a music app such as GarageBand or LMMS.</li></ol>
<p class="check"><strong>✅ Done when:</strong> Your computer lists a MIDI device called "Light Harp", and playing the beams plays the app's instrument, with chords when you break several beams.</p>
<p class="hint">💡 After switching USB mode, the Serial Monitor may disappear: that's normal. To upload again, hold BOOT while plugging in.</p>'''),
]

buildsec = [
st("Build the frame", '''<ol><li>Make two uprights about 40 cm tall and 30–40 cm apart, joined at the bottom (a U shape), or one long arch.</li>
<li>Drill or print holders for the emitters on one side and receivers on the other, 4–5 cm apart, so a hand fits between strings.</li>
<li>Run the wires down inside the uprights to the XIAO in the base.</li></ol>
<p class="check"><strong>✅ Done when:</strong> All eight beams line up, and the harp still works after you pick it up and put it down.</p>'''),
st("Visible beams (optional) and safety", '''<p>Add a visible beam beside each IR beam: a bright LED shining up through a slot, or a low-power laser module pointing straight up at the ceiling. A little haze (from a cheap fog machine) makes the light show as glowing strings.</p>
<p class="warn">⚠️ Use only Class 2 laser modules (1 mW or less), point every one straight up, keep them above the frame and away from faces, and never look into one. Keep them away from children and pets. LEDs are the safe choice for a party.</p>
<p class="check"><strong>✅ Done when:</strong> Glowing strings in the haze, and nobody can look down a beam.</p>'''),
st("Play it for someone", '<p>Set up the harp, the speaker (or your computer with a nice instrument) and teach someone a tune.</p><p class="check"><strong>✅ Done when:</strong> Someone else plays it without you explaining how.</p>'),
]

MORE = '''<h2>💡 What else you can do with it</h2>
<ul>
<li><strong>Height control:</strong> add a VL53L0X distance sensor pointing up between two strings: hand height bends the pitch or changes MIDI volume.</li>
<li><strong>Better sound without a computer:</strong> generate smooth sine waves with fade-in and fade-out (an 'envelope') through an I²S amplifier (MAX98357A), so it sounds like a real instrument and can play chords.</li>
<li><strong>Light-up strings:</strong> put a NeoPixel under each string that flashes when it's played.</li>
<li><strong>Scale switcher:</strong> a button cycles major, minor, pentatonic and a spooky scale of your own.</li>
<li><strong>Wireless MIDI:</strong> send notes over Bluetooth MIDI (BLE-MIDI) to a tablet.</li>
<li><strong>Room-sized harp:</strong> one beam across a doorway plays a chime when someone walks through.</li>
</ul>
<section class="challenge"><h2>🏆 Challenges (no hints)</h2><ul>
<li>Add an octave button: hold it and every string plays 12 notes higher.</li>
<li>Record a tune and play it back on a button press.</li>
<li>Make the speaker play a chord (three notes) using three pins and three tones.</li></ul></section>'''

HOWTO = '''<h2>What it does</h2>
<ul>
<li>Eight invisible infrared beams are the strings. Break one with your hand and it plays a note.</li>
<li>Plays through its own speaker, or as a <strong>USB MIDI instrument</strong> on your computer, so it can sound like anything.</li>
<li>Optional visible beams and haze make it look like a harp made of light.</li>
</ul>
<p class="muted">Time: an evening online, then 2–3 weekends. Cost: about £30–50.</p>'''

page("light-harp.html", "Light-beam harp", "guide.html?p=laser-harp", "Light-beam harp guide",
     "Exact build · ✨ Fun builds",
     "A harp with strings made of light. Prototype it in Wokwi with buttons as the beams, then build it with infrared beams, a speaker and USB MIDI.",
     HOWTO,
     [("💻 Part A: Prototype it online (free, no parts)", "", simsec),
      ("🔧 Part B: Make the electronics", "", realsec),
      ("🪵 Part C: Build and play it", "", buildsec)],
     MORE, "light-harp")
print("steps", S.n)
