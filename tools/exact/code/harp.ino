// Light-beam harp: break a beam of light to play a note. Plays on a speaker, and (optional) as a USB MIDI instrument.
// Board: Seeed XIAO ESP32-S3, ESP32 core 3.x. Library for USB MIDI only: Adafruit TinyUSB
// In Wokwi, buttons stand in for the beams: pressing a button = your hand breaking that beam.

#define USB_MIDI 0          // 1 = also be a USB MIDI instrument (real board only, see the steps)

#if USB_MIDI
#include <Adafruit_TinyUSB.h>
Adafruit_USBD_MIDI usbMidi;
#endif

// ---------- Your settings ----------
const int BEAMS = 8;
const int BEAM_PIN[BEAMS] = { D0, D1, D2, D3, D4, D5, D6, D7 };   // LOW = beam broken
const int SPEAKER_PIN = D8;
const int ROOT = 60;                                  // MIDI note of the lowest string: 60 = middle C
const int SCALE[BEAMS] = { 0, 2, 4, 5, 7, 9, 11, 12 }; // C major: steps above ROOT
const char *NAMES[12] = { "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B" };

bool broken[BEAMS];
unsigned long changedAt[BEAMS];
int playing = -1;                                     // which string the speaker is playing

float frequency(int midiNote) { return 440.0 * pow(2, (midiNote - 69) / 12.0); }

void midiSend(uint8_t status, uint8_t note, uint8_t velocity) {
#if USB_MIDI
  uint8_t msg[3] = { status, note, velocity };
  usbMidi.write(msg, 3);
#endif
}

void setup() {
#if USB_MIDI
  usbMidi.setStringDescriptor("Light Harp");
  usbMidi.begin();
#endif
  Serial.begin(115200);
  for (int i = 0; i < BEAMS; i++) pinMode(BEAM_PIN[i], INPUT_PULLUP);
}

void loop() {
  unsigned long now = millis();
  for (int i = 0; i < BEAMS; i++) {
    bool b = digitalRead(BEAM_PIN[i]) == LOW;
    if (b != broken[i] && now - changedAt[i] > 15) {        // 15 ms debounce
      broken[i] = b;
      changedAt[i] = now;
      int note = ROOT + SCALE[i];
      if (b) {
        midiSend(0x90, note, 100);                           // note on, channel 1
        Serial.printf("String %d: %s%d (%.1f Hz)\n", i + 1, NAMES[note % 12], note / 12 - 1, frequency(note));
        playing = i;                                         // newest string wins on the speaker
        tone(SPEAKER_PIN, frequency(note));
      } else {
        midiSend(0x80, note, 0);                             // note off
        if (playing == i) {                                  // fall back to another held string
          playing = -1;
          for (int j = BEAMS - 1; j >= 0; j--) if (broken[j]) { playing = j; break; }
          if (playing < 0) noTone(SPEAKER_PIN);
          else tone(SPEAKER_PIN, frequency(ROOT + SCALE[playing]));
        }
      }
    }
  }
}
