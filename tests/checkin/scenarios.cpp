// Runs the real status-checkin sketch (both bands) through what can go wrong. Run by tests/checkin.test.mjs.
#include "mock.h"
#include SKETCH
enum { GREEN = 0, YELLOW = 1, RED = 2, ASK_BTN = 18, LINK = 22 };
int failures = 0;
#define CHECK(c) do { if (!(c)) { failures++; printf("FAIL %s:%d %s\n", __func__, __LINE__, #c); } } while (0)
Band &asker = bands[0], &wearer = bands[1];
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
void hold(int pin, int ms = 700) { pins[pin] = LOW; run(ms); pins[pin] = HIGH; run(50); }
void fresh() { Band a = { asker.name, { -1, -1, -1, 18 }, { -1, -1, -1 }, 20, 0 }, w = { wearer.name, { 0, 1, 2, -1 }, { 3, 6, 7 }, 21, 1 };
  asker = a; wearer = w; for (int p : { GREEN, YELLOW, RED, ASK_BTN, LINK }) pins[p] = HIGH; lossPercent = 0; run(100); }

void ok() { fresh(); hold(ASK_BTN); run(500); CHECK(sawBlue); CHECK(!sawGreen); hold(GREEN); run(500); CHECK(sawGreen); CHECK(wearer.status == -1); run(11000); run(100); CHECK(!sawGreen); CHECK(asker.asking == IDLE); }
void notOk() { fresh(); hold(ASK_BTN); hold(RED); run(120000); CHECK(sawRed); CHECK(!sawGreen); run(500); CHECK(sawRed); hold(ASK_BTN); run(500); CHECK(!sawRed); CHECK(asker.asking == IDLE); }
void bump() { fresh(); hold(ASK_BTN, 300); CHECK(asker.asking == IDLE); hold(ASK_BTN); hold(GREEN, 300); run(1000); CHECK(!sawGreen); CHECK(wearer.replying == QUESTION); }
void silence() { fresh(); hold(ASK_BTN); run(29000); CHECK(!sawGreen); CHECK(!sawWhite); run(3000); CHECK(sawWhite); CHECK(!sawGreen); run(20000); CHECK(sawWhite); hold(GREEN); run(300); CHECK(sawGreen); }
void noLink() { fresh(); pins[LINK] = LOW; hold(ASK_BTN); run(6000); CHECK(asker.asking == NO_LINK); CHECK(sawWhite); CHECK(!sawGreen); }
void okLostOnTheWay() { fresh(); hold(ASK_BTN); run(300); pins[LINK] = LOW; hold(GREEN); run(6000); CHECK(wearer.replying == NOT_DELIVERED); run(60000); pins[LINK] = HIGH; run(5000); CHECK(!sawGreen); CHECK(asker.asking == NO_ANSWER); }
void notOkLostOnTheWay() { fresh(); hold(ASK_BTN); run(300); pins[LINK] = LOW; hold(RED); run(60000); pins[LINK] = HIGH; run(1000); CHECK(sawRed); CHECK(wearer.replying != NOT_DELIVERED); }
void notOkAnswersTheNextQuestion() { fresh(); hold(ASK_BTN); run(300); pins[LINK] = LOW; hold(RED); run(40000); hold(ASK_BTN); hold(ASK_BTN); pins[LINK] = HIGH; run(1000); CHECK(sawRed); CHECK(!sawGreen); }
void changedMind() { fresh(); hold(ASK_BTN); run(300); pins[LINK] = LOW; hold(GREEN); hold(RED); pins[LINK] = HIGH; run(1000); CHECK(sawRed); CHECK(!sawGreen); }
void oldOkDoesNotAnswerNewQuestion() { fresh(); hold(ASK_BTN); hold(GREEN); run(300); hold(ASK_BTN); run(31000); CHECK(!sawGreen); CHECK(asker.asking == NO_ANSWER); }
void heldBeforeTheQuestion() { fresh(); pins[ASK_BTN] = LOW; run(300); pins[GREEN] = LOW; run(500); pins[ASK_BTN] = HIGH; run(3000); CHECK(!sawGreen); CHECK(wearer.replying == QUESTION); pins[GREEN] = HIGH; run(50); hold(GREEN); run(300); CHECK(sawGreen); }
void statusStillWorks() { fresh(); hold(GREEN); CHECK(wearer.status == 0); run(500); CHECK(!sawGreen); hold(ASK_BTN); run(300); hold(RED); CHECK(wearer.status == 0); run(3000); hold(GREEN); CHECK(wearer.status == -1); }
// Random radio loss and random presses: green may only show if green was held for the latest question.
void random_() {
  for (int trial = 0; trial < 400; trial++) {
    fresh(); lossPercent = rnd() % 100; hold(ASK_BTN); run(rnd() % 3000);
    int press = rnd() % 4;                                   // 3 = never answers
    bool asked = wearer.replying == QUESTION;
    if (press < 3) hold(press);
    run(7000);
    if (sawGreen) CHECK(asked && press == 0);
    if (sawRed) CHECK(asked && press == 2);
    if (asker.asking == IDLE) CHECK(false);                  // the asker is always told something
    if (asker.asking == ANSWERED) CHECK(asked && asker.gotAnswer == press);
  }
}
int main() {
  for (int &p : pins) p = HIGH;
  setup();
  ok(); notOk(); bump(); silence(); noLink(); okLostOnTheWay(); notOkLostOnTheWay(); notOkAnswersTheNextQuestion(); changedMind(); oldOkDoesNotAnswerNewQuestion(); heldBeforeTheQuestion(); statusStillWorks(); random_();
  printf(failures ? "%d checks failed\n" : "all scenarios pass\n", failures);
  return failures != 0;
}
