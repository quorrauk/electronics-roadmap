// Runs the real check-in sketch (both jewels) through what can go wrong. Run by tests/checkin.test.mjs.
#include "mock.h"
#include SKETCH
enum { GEM = 0, ASK_GEM = 18, LINK = 22 };                    // the necklace's gem, the bracelet's gem, the radio
int failures = 0;
#define CHECK(c) do { if (!(c)) { failures++; printf("FAIL %s:%d %s\n", __func__, __LINE__, #c); } } while (0)
Jewel &asker = jewels[0], &wearer = jewels[1];
bool sawGreen, sawRed, sawWhite, sawBlue;
void run(unsigned long ms) {
  sawGreen = sawRed = sawWhite = sawBlue = false;
  for (unsigned long end = now_ms + ms; now_ms < end;) {
    loop();
    uint32_t a = lights.px[0], w = lights.px[1]; int r = a >> 16, g = a >> 8 & 255, b = a & 255;
    if (g > 0 && r == 0 && b == 0) sawGreen = true;
    if (r > 0 && g == 0 && b == 0) sawRed = true;
    if (r > 0 && r == g && g == b) sawWhite = true;
    if ((w & 255) > 0 && w >> 8 == 0) sawBlue = true;
  }
}
void push(int pin, int ms) { pins[pin] = LOW; run(ms); pins[pin] = HIGH; run(50); }
void press(int pin) { push(pin, 200); }
void hold(int pin) { push(pin, 1700); }
void fresh() { Jewel a = { asker.name, false, 18, 20, 0 }, w = { wearer.name, true, 0, 21, 1 };
  asker = a; wearer = w; for (int p : { GEM, ASK_GEM, LINK }) pins[p] = HIGH; lossPercent = 0; run(100); }
void askAndWait() { press(ASK_GEM); run(900); }               // long enough for the guard time to pass

void ok() { fresh(); askAndWait(); CHECK(sawBlue); CHECK(!sawGreen); press(GEM); run(500); CHECK(sawGreen); run(11000); run(100); CHECK(!sawGreen); CHECK(asker.asking == IDLE); }
void notOk() { fresh(); askAndWait(); hold(GEM); run(120000); CHECK(sawRed); CHECK(!sawGreen); press(ASK_GEM); run(500); CHECK(sawRed); hold(ASK_GEM); run(500); CHECK(!sawRed); CHECK(asker.asking == IDLE); }
void knock() { fresh(); push(ASK_GEM, 50); CHECK(asker.asking == IDLE); askAndWait(); push(GEM, 50); run(1000); CHECK(!sawGreen); CHECK(wearer.replying == QUESTION); }
void pressTooSoon() { fresh(); press(ASK_GEM); press(GEM); run(1000); CHECK(!sawGreen); CHECK(wearer.replying == QUESTION); press(GEM); run(300); CHECK(sawGreen); }
void pressedBeforeTheQuestion() { fresh(); pins[GEM] = LOW; run(1000); press(ASK_GEM); run(800); pins[GEM] = HIGH; run(1000); CHECK(!sawGreen); CHECK(!sawRed); CHECK(wearer.replying == QUESTION); }
void lyingOnIt() { fresh(); pins[GEM] = LOW; run(20000); CHECK(wearer.replying == QUIET); press(ASK_GEM); run(3000); CHECK(sawRed); CHECK(!sawGreen); }
void nothingWithoutAQuestion() { fresh(); press(GEM); hold(GEM); run(500); CHECK(wearer.replying == QUIET); CHECK(!sawGreen); CHECK(!sawRed); }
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
// Random radio loss and random presses: green may only show if the gem was pressed, not held, for this question.
void random_() {
  for (int trial = 0; trial < 400; trial++) {
    fresh(); lossPercent = rnd() % 100; askAndWait(); run(rnd() % 3000);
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
  ok(); notOk(); knock(); pressTooSoon(); pressedBeforeTheQuestion(); lyingOnIt(); nothingWithoutAQuestion(); okByMistake(); notOkCannotBecomeOk(); silence(); noLink();
  okLostOnTheWay(); notOkLostOnTheWay(); notOkAnswersTheNextQuestion(); changedMindWhileOffline(); oldOkDoesNotAnswerNewQuestion(); lateHoldStillCounts(); random_();
  printf(failures ? "%d checks failed\n" : "all scenarios pass\n", failures);
  return failures != 0;
}
