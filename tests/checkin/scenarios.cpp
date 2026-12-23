// Runs the real check-in sketch (both jewels) through what can go wrong. Run by tests/checkin.test.mjs.
#include "mock.h"
#include SKETCH
enum { GEM = 0, ASK_GEM = 18, LINK = 22 };                    // the necklace's gem, the bracelet's gem, the radio
int failures = 0;
#define CHECK(c) do { if (!(c)) { failures++; printf("FAIL %s:%d %s\n", __func__, __LINE__, #c); } } while (0)
Jewel &asker = jewels[0], &wearer = jewels[1];
// Only a MOVING light is a check-in: green counts as "OK" only if its brightness changes while it's lit.
bool sawGreen, sawRed, sawWhite, sawBlue;
void run(unsigned long ms) {
  sawGreen = sawRed = sawWhite = sawBlue = false;
  int lo = 999, hi = 0;
  for (unsigned long end = now_ms + ms; now_ms < end;) {
    loop();
    uint32_t a = lights.px[0], w = lights.px[1]; int r = a >> 16, g = a >> 8 & 255, b = a & 255;
    if (g > 0 && r == 0 && b == 0) { if (g < lo) lo = g; if (g > hi) hi = g; }
    if (r > 200 && g == 0 && b == 0) sawRed = true;            // the still "not now" red is 70
    if (r > 0 && r == g && g == b) sawWhite = true;
    if ((w & 255) > 0 && w >> 8 == 0) sawBlue = true;
  }
  sawGreen = hi - lo > 15;
}
void push(int pin, int ms) { pins[pin] = LOW; run(ms); pins[pin] = HIGH; run(50); }
void press(int pin) { push(pin, 200); }
void hold(int pin) { push(pin, 1700); }
void fresh() { Jewel a = { asker.name, false, 18, 20, 0 }, w = { wearer.name, true, 0, 21, 1 };
  asker = a; wearer = w; for (int p : { GEM, ASK_GEM, LINK }) pins[p] = HIGH; lossPercent = 0; run(100); }
void askAndWait() { press(ASK_GEM); run(1300); }              // long enough for the double-press wait and the guard time

void ok() { fresh(); askAndWait(); CHECK(sawBlue); CHECK(!sawGreen); press(GEM); run(500); CHECK(sawGreen); run(11000); run(100); CHECK(!sawGreen); CHECK(asker.asking == IDLE); }
void notOk() { fresh(); askAndWait(); hold(GEM); run(120000); CHECK(sawRed); CHECK(!sawGreen); press(ASK_GEM); run(500); CHECK(sawRed); hold(ASK_GEM); run(500); CHECK(!sawRed); CHECK(asker.asking == IDLE); }
void knock() { fresh(); push(ASK_GEM, 50); run(600); CHECK(asker.asking == IDLE); askAndWait(); push(GEM, 50); run(1000); CHECK(!sawGreen); CHECK(wearer.replying == QUESTION); }
void pressTooSoon() { fresh(); press(ASK_GEM); run(380); CHECK(wearer.replying == QUESTION); press(GEM); run(1000); CHECK(!sawGreen); CHECK(wearer.replying == QUESTION); press(GEM); run(300); CHECK(sawGreen); }
void pressedBeforeTheQuestion() { fresh(); press(ASK_GEM); pins[GEM] = LOW; run(1200); pins[GEM] = HIGH; run(1000); CHECK(!sawGreen); CHECK(!sawRed); CHECK(wearer.replying == QUESTION); }
void holdWithoutAQuestion() { fresh(); wearer.scene = 1; hold(GEM); run(500); CHECK(sawRed); CHECK(wearer.scene == NOT_NOW); hold(ASK_GEM); run(500); CHECK(!sawRed); run(6000); hold(GEM); run(500); CHECK(sawRed); }
void pressWithoutAQuestion() { fresh(); press(GEM); run(3000); CHECK(wearer.replying == QUIET); CHECK(wearer.scene == 0); CHECK(asker.asking == IDLE); CHECK(!sawGreen); }
void chooseScene(int pin, Jewel &j, int n) { press(pin); press(pin); for (int i = 0; i < n; i++) { run(300); press(pin); } run(4000); CHECK(!j.choosing); }
void scenes() { fresh(); for (Jewel *j : { &asker, &wearer }) { int pin = j == &asker ? ASK_GEM : GEM; chooseScene(pin, *j, 0); CHECK(j->scene == 0); chooseScene(pin, *j, 1); CHECK(j->scene == 1); chooseScene(pin, *j, 3); CHECK(j->scene == 4); chooseScene(pin, *j, 1); CHECK(j->scene == 0); CHECK(asker.asking == IDLE); CHECK(wearer.replying == QUIET); } }
void quickNotNow() { fresh(); asker.scene = 1; hold(ASK_GEM); CHECK(asker.scene == NOT_NOW); run(2000); CHECK(!sawRed); CHECK(asker.asking == IDLE); }
void sceneIsNotAnAnswer() { fresh(); asker.scene = 1; wearer.scene = 1; askAndWait(); run(40000); CHECK(!sawGreen); CHECK(sawWhite); CHECK(asker.asking == NO_ANSWER); }
void sceneComesBackAfterAGap() { fresh(); asker.scene = 1; askAndWait(); press(GEM); while (asker.asking != IDLE) loop(); run(500); CHECK((lights.px[0]) == 0); run(1000); CHECK(lights.px[0] == sceneColour(settings.scenes[1])); run(5000); CHECK(!sawGreen); }
void questionWhileChoosing() { fresh(); press(ASK_GEM); press(GEM); press(GEM); run(300); CHECK(wearer.replying == QUESTION || wearer.choosing); for (int i = 0; i < 4; i++) { press(GEM); run(200); } CHECK(!sawGreen); }
void lateOkCannotHideRed() { fresh(); hold(GEM); run(300); CHECK(asker.asking == ANSWERED); press(ASK_GEM); run(800); press(GEM); run(2000); CHECK(sawRed); CHECK(!sawGreen); }
void okByMistake() { fresh(); askAndWait(); press(GEM); run(30000); hold(GEM); run(500); CHECK(sawRed); CHECK(!sawGreen); }
void notOkCannotBecomeOk() { fresh(); askAndWait(); hold(GEM); run(500); press(GEM); run(2000); CHECK(sawRed); CHECK(!sawGreen); }
void silence() { fresh(); askAndWait(); run(28000); CHECK(!sawGreen); CHECK(!sawWhite); run(3000); CHECK(sawWhite); CHECK(!sawGreen); run(20000); CHECK(sawWhite); press(GEM); run(300); CHECK(sawGreen); }
void noLink() { fresh(); pins[LINK] = LOW; press(ASK_GEM); run(6000); CHECK(asker.asking == NO_LINK); CHECK(sawWhite); CHECK(!sawGreen); hold(ASK_GEM); run(300); CHECK(asker.asking == IDLE); CHECK(!sawWhite); }
void okLostOnTheWay() { fresh(); askAndWait(); pins[LINK] = LOW; press(GEM); run(6000); CHECK(wearer.replying == NOT_DELIVERED); run(60000); pins[LINK] = HIGH; run(5000); CHECK(!sawGreen); CHECK(asker.asking == NO_ANSWER); }
void notOkLostOnTheWay() { fresh(); askAndWait(); pins[LINK] = LOW; hold(GEM); run(60000); pins[LINK] = HIGH; run(1000); CHECK(sawRed); CHECK(wearer.replying != NOT_DELIVERED); }
void notOkAnswersTheNextQuestion() { fresh(); askAndWait(); pins[LINK] = LOW; hold(GEM); run(40000); press(ASK_GEM); pins[LINK] = HIGH; run(1000); CHECK(sawRed); CHECK(!sawGreen); }
void changedMindWhileOffline() { fresh(); askAndWait(); pins[LINK] = LOW; press(GEM); hold(GEM); pins[LINK] = HIGH; run(1000); CHECK(sawRed); CHECK(!sawGreen); }
void oldOkDoesNotAnswerNewQuestion() { fresh(); askAndWait(); press(GEM); run(300); press(ASK_GEM); run(300); run(31000); CHECK(!sawGreen); CHECK(asker.asking == NO_ANSWER); }
void lateHoldStillCounts() { fresh(); askAndWait(); run(40000); CHECK(asker.asking == NO_ANSWER); hold(GEM); run(300); CHECK(sawRed); }
void switchedOffSceneIsSkipped() { fresh(); settings.scenes[2].on = false; chooseScene(GEM, wearer, 2); CHECK(wearer.scene == 3); settings.scenes[2].on = true; }
void settingsAreChecked() {
  Scene s = settings.scenes[1];
  CHECK(readColour("#ff8800", s) && s.r == 255 && s.g == 136 && s.b == 0);
  for (const char *bad : { "", "#", "#000000", "ff8800", "#ff88zz", "#ff880", "#ff88001", "#-00001" }) CHECK(!readColour(bad, s));
  copyName(s.name, "a\nb"); CHECK(!strcmp(s.name, "ab"));
  copyName(s.name, "123456789012345678901234567890"); CHECK(strlen(s.name) == 24);
  copyName(s.name, "12345678901234567890123\xC3\xA9"); CHECK(strlen(s.name) == 23);                  // a two-byte letter that doesn't fit
  copyName(s.name, "1234567890123456789012\xC3\xA9"); CHECK(strlen(s.name) == 24);                   // and one that just does
  Settings t; CHECK(settingsOk(t)); t.brightness = 0; CHECK(!settingsOk(t)); t = Settings(); t.waitSeconds = 200; CHECK(!settingsOk(t));
}
// Random radio loss and random presses: green may only show if the gem was pressed, not held, for this question.
void random_() {
  for (int trial = 0; trial < 400; trial++) {
    fresh(); asker.scene = rnd() % NUM_SCENES; wearer.scene = rnd() % NUM_SCENES; lossPercent = rnd() % 100; askAndWait(); run(rnd() % 3000);
    int act = rnd() % 3;                                     // 0 press, 1 hold, 2 nothing
    bool before = wearer.replying == QUESTION;               // had the question arrived before the press?
    if (act == 0) press(GEM);
    if (act == 1) hold(GEM);
    run(7000);
    if (sawGreen) CHECK(before && act == 0);
    if (sawRed) CHECK(act == 1);
    CHECK(asker.asking != IDLE);                             // the asker is always told something
    if (asker.asking == ANSWERED) CHECK(asker.gotAnswer == act);
  }
}
int main() {
  for (int &p : pins) p = HIGH;
  setup();
  switchedOffSceneIsSkipped(); settingsAreChecked(); ok(); notOk(); knock(); pressTooSoon(); pressedBeforeTheQuestion(); holdWithoutAQuestion(); pressWithoutAQuestion(); scenes(); quickNotNow(); sceneIsNotAnAnswer(); sceneComesBackAfterAGap(); questionWhileChoosing(); lateOkCannotHideRed(); okByMistake(); notOkCannotBecomeOk(); silence(); noLink();
  okLostOnTheWay(); notOkLostOnTheWay(); notOkAnswersTheNextQuestion(); changedMindWhileOffline(); oldOkDoesNotAnswerNewQuestion(); lateHoldStillCounts(); random_();
  printf(failures ? "%d checks failed\n" : "all scenarios pass\n", failures);
  return failures != 0;
}
