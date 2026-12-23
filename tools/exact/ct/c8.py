# Level C8: the capstone. Ship one prop's firmware from a blank file, the way a professional would:
# spec and state table, a radio interface with a fake for Wokwi, events and actions, tests and a soak test,
# then a watchdog, a version and a release checklist. The running example is the team communicator badge.
# Sketches are raw strings (r'''...''') so C escapes like \n stay as written.
from ct.common import L, Boss, join, xled, xbutton, xpot, xring

LEVEL = dict(
    id='c8', title='C8 · Capstone: ship a prop', icon='🎓', board='xiao',
    blurb='Put everything together on one real project, your team communicator badge, and take it from a blank file to firmware you would trust on a night out: a written spec turned into a state table, a radio you can swap for a fake one in Wokwi, events and actions, tests that hammer it with lost packets, a watchdog, a version number and a release checklist.',
    lessons=[
L('c8-1', 'Write the spec first: a state table',
  idea='''<p>Pros don't start by typing code. They write down <strong>what the prop must do</strong>, in plain words, then turn it into a <strong>state table</strong>: every state, every event, and where each event leads.</p>
<p>The badge's spec, short version:</p>
<ul><li>Hold <strong>TALK</strong> to talk; let go to stop.</li>
<li>Hold <strong>SOS</strong> for 2 seconds to send an SOS, even mid-talk. It stays in SOS until a teammate presses <strong>SEEN</strong>.</li>
<li>20 seconds with nothing happening: sleep. Pressing TALK wakes it.</li></ul>
<p>As a table, each row is <em>from this state, on this event, go to that state</em>. The code then becomes one tiny function that looks the row up. Anything not in the table is ignored on purpose, which is exactly what you want: SEEN pressed while idle does nothing.</p>''',
  why='A table is easy to read, easy to check against the spec, and easy to change. When you add a feature later, you add rows, not another tangle of if statements.',
  predict=('''// The badge is Idle. Someone presses SEEN.
// The table has no row for (Idle, SeenAck).
state = step(state, Ev::SeenAck);''', 'What is the state afterwards?', ['Idle: an event with no row is ignored', 'Sos', 'Asleep', 'It crashes'], 0,
     'step() only changes state when it finds a matching row. No row means "this event doesn\'t matter here", and the state stays the same.'),
  sketch=r'''// Lesson C8-1: the badge's spec as a state table
// Board: XIAO ESP32-S3. Ring D0 shows the state. TALK D1 (hold), SOS D2 (hold 2 s), SEEN D3 (a teammate's button).

#include <Adafruit_NeoPixel.h>

Adafruit_NeoPixel ring(12, D0, NEO_GRB + NEO_KHZ800);
const int TALK = D1, SOS = D2, SEEN = D3;

enum class State : uint8_t { Idle, Talking, Sos, Asleep, None };
enum class Ev : uint8_t { TalkDown, TalkUp, SosHeld, SeenAck, IdleTimeout, None };
const char *NAMES[] = { "IDLE", "TALKING", "SOS", "ASLEEP" };

struct Rule { State from; Ev ev; State to; const char *why; };

const Rule RULES[] = {
  //@TODO one row per rule in the spec: talk and release, SOS from idle and from talking, SEEN ends SOS, idle timeout sleeps, TALK wakes
  { State::Idle,    Ev::TalkDown,    State::Talking, "push to talk" },
  { State::Talking, Ev::TalkUp,      State::Idle,    "released" },
  { State::Idle,    Ev::SosHeld,     State::Sos,     "SOS sent" },
  { State::Talking, Ev::SosHeld,     State::Sos,     "SOS beats talking" },
  { State::Sos,     Ev::SeenAck,     State::Idle,    "a teammate saw it" },
  { State::Idle,    Ev::IdleTimeout, State::Asleep,  "nothing for 20 s" },
  { State::Asleep,  Ev::TalkDown,    State::Idle,    "woken up" },
  //@END
  { State::None, Ev::None, State::None, nullptr }      // end marker
};

State step(State s, Ev e) {
  for (const Rule *r = RULES; r->why; r++) {
    if (r->from == s && r->ev == e) {
      Serial.printf("%s -> %s (%s)\n", NAMES[(int)s], NAMES[(int)r->to], r->why);
      return r->to;
    }
  }
  return s;                                            // no row: ignore the event
}

const uint32_t COLOURS[] = { 0x00FF40, 0xFFFFFF, 0xFF0000, 0x000000 };
State state = State::Idle;
bool talkWas, sosWas, seenWas, sosFired;
unsigned long sosAt, lastActivity;

void handle(Ev e) { lastActivity = millis(); state = step(state, e); }

void setup() {
  Serial.begin(115200);
  for (int p : { TALK, SOS, SEEN }) pinMode(p, INPUT_PULLUP);
  ring.begin();
  ring.setBrightness(50);
  lastActivity = millis();
}

void loop() {
  unsigned long now = millis();
  bool talk = digitalRead(TALK) == LOW, sos = digitalRead(SOS) == LOW, seen = digitalRead(SEEN) == LOW;
  if (talk && !talkWas) handle(Ev::TalkDown);
  if (!talk && talkWas) handle(Ev::TalkUp);
  if (sos && !sosWas) { sosAt = now; sosFired = false; }
  if (sos && !sosFired && now - sosAt >= 2000) { sosFired = true; handle(Ev::SosHeld); }
  if (seen && !seenWas) handle(Ev::SeenAck);
  if (now - lastActivity >= 20000 && state == State::Idle) handle(Ev::IdleTimeout);
  talkWas = talk; sosWas = sos; seenWas = seen;

  bool blink = state == State::Sos && now % 400 < 200;
  ring.fill(blink ? 0 : COLOURS[(int)state]);
  ring.show();
  delay(10);
}''',
  circuit=join(xring('ring', 'D0', 12, 'Badge ring (12 NeoPixels)'), xbutton('talk', 'D1', 'green', 'TALK'), xbutton('sos', 'D2', 'red', 'SOS (hold)'), xbutton('seen', 'D3', 'blue', 'SEEN (teammate)')),
  explain=[('struct Rule { State from; Ev ev; State to; const char *why; };', 'One row of the table. The why text makes the log read like the spec.'),
           ('const Rule RULES[] = { ... };', 'The whole behaviour of the badge in a few lines you can check against the spec, row by row.'),
           ('{ State::None, Ev::None, State::None, nullptr }', 'An end marker, so step() knows where the table stops without counting rows.'),
           ('for (const Rule *r = RULES; r->why; r++)', 'Walk the table with a pointer until the end marker (why is nullptr).'),
           ('return s;', 'No matching row: stay put. Ignoring events on purpose is part of the design.')],
  done='TALK lights the ring white while held, a 2-second SOS hold flashes it red until SEEN is pressed, and 20 quiet seconds turn it off until TALK wakes it, with every change logged with its reason.',
  challenges=[dict(t='Add a Muted state: a double-press of SEEN while idle mutes; TALK still works but incoming would be silent. Only new rows and one new event.', v={}, done='The new behaviour comes from table rows, and step() is unchanged.'),
              dict(t='Write the table out as a grid on paper (states down, events across) and find every empty square. Decide for each one: ignore, or a missing rule?', v={}, done='You have a list of "ignored on purpose" squares and found any rule the spec forgot.'),
              dict(t='Make the idle timeout {s} seconds and let SOS also time out back to Idle after 5 minutes.', v=dict(s=[10, 60]), done='Both timeouts are rows driven by the same IdleTimeout-style events.')],
  bug=(r'''enum class State : uint8_t { Idle, Sos, None };
enum class Ev : uint8_t { SosHeld, SeenAck, None };
struct Rule { State from; Ev ev; State to; };

const Rule RULES[] = {
  { State::Idle, Ev::SosHeld, State::Sos },
  { State::Sos,  Ev::SeenAck, State::Idle },
  { State::None, Ev::None,    State::None }
};

State step(State s, Ev e) {
  for (const Rule *r = RULES; r->from != State::None; r++)
    if (r->from == s && r->ev == e) return r->to;
  return s;
}

State state = State::Idle;
void setup() {
  Serial.begin(115200);
  state = step(state, Ev::SosHeld);
  state = step(state, Ev::SeenAck);
  Serial.println(state == State::Idle ? "back to idle" : "stuck in SOS");
}
void loop() {}''', '{ State::Sos,  Ev::SeenAck, State::Idle },', '{ State::Sos,  Ev::SeenAck, State::Sos },',
       'Once an SOS goes out, the badge flashes red for ever, however many times a teammate presses SEEN.',
       'The SEEN row leads from Sos back to Sos. The event is found, so nothing looks wrong in the log, but it goes nowhere. Reading the table against the spec ("SEEN ends SOS") spots it in seconds.'),
  quiz=[('What does a state table give you over a pile of if statements?', ['Every rule in one place, easy to check against the spec and to change', 'Faster code', 'Less memory always', 'Nothing'], 0, 'The behaviour becomes data you can read like a list. The code that runs it hardly ever changes.'),
        ('An event arrives that has no row for the current state. What should usually happen?', ['Nothing: it is ignored', 'The badge resets', 'It goes to Idle', 'An error is shown'], 0, 'Most events only matter in some states. Ignoring the rest is a deliberate choice, and the table makes it visible.'),
        ('Why write the spec in plain words before the code?', ['So you build the right thing, and can check the code against it later', 'Compilers need it', 'It makes the sketch shorter', 'To save battery'], 0, 'A spec you can read aloud catches missing rules ("what happens if SOS is held while talking?") before they become bugs.')],
  look='Look up "UML state machine diagram" and sketch the badge as circles (states) and arrows (events). Compare your drawing with the table.',
  libs=['Adafruit NeoPixel']),

L('c8-2', 'A radio you can swap: interfaces and fakes',
  idea='''<p>In C5 you used <code>#if SIMULATE</code> to swap ESP-NOW for a pretend radio. In a big project those <code>#if</code>s end up everywhere. The pro way is an <strong>interface</strong>: a base class that only says <em>what</em> a radio does.</p>
<p><code>class Radio { virtual bool send(const Packet &amp;p) = 0; virtual bool receive(Packet &amp;p) = 0; };</code></p>
<ul><li><code>FakeRadio</code> passes packets to another FakeRadio in the same sketch, and can lose some on purpose. It runs in Wokwi and in tests.</li>
<li><code>EspNowRadio</code> does the real thing on the real board.</li>
<li>The <code>Badge</code> class only ever holds a <code>Radio &amp;</code>. It doesn't know or care which one it got.</li></ul>
<p>That's called <strong>dependency injection</strong>: you hand the badge its radio from outside. The only <code>#if</code> left is the one line that picks which radio to make.</p>''',
  why='The badge logic is the hard part. With a fake radio you can run it in Wokwi, test it with 50% packet loss, and then trust it on the real board, where only the small EspNowRadio class is new.',
  predict=('''class Radio { public: virtual bool send(const Packet &p) = 0; /* ... */ };
Radio r;''', 'What happens?', ['It won\'t compile: Radio is abstract', 'It makes a radio that does nothing', 'It sends nothing at run time', 'It crashes'], 0,
     'A class with a "= 0" method is abstract: it\'s a promise, not a thing. You can only make the classes that fill the promise in, like FakeRadio.'),
  sketch=r'''// Lesson C8-2: the badge talks through a Radio interface. In Wokwi, two FakeRadios link two badges in one sketch.
// Board: XIAO ESP32-S3. Badge A: ring D0, STATUS button D1. Badge B: ring D6. Set SIMULATE 0 on real boards.
#define SIMULATE 1

#include <Adafruit_NeoPixel.h>
#if !SIMULATE
#include <WiFi.h>
#include <esp_now.h>
#endif

struct Packet { uint8_t type; uint8_t from; uint16_t seq; uint8_t status; };
enum : uint8_t { MSG_STATUS = 1, MSG_ACK = 2 };

class Radio {
public:
  virtual bool send(const Packet &p) = 0;
  virtual bool receive(Packet &p) = 0;      // true if a packet was waiting
};

class FakeRadio : public Radio {
public:
  FakeRadio(int lossPct) : loss_(lossPct) {}
  FakeRadio *peer = nullptr;
  bool send(const Packet &p) override {
    if (random(100) < loss_) { Serial.println("   (lost on the air)"); return true; }   // like real radio: sent, but nobody heard
    if (peer) peer->arrive(p);
    return true;
  }
  bool receive(Packet &p) override {
    //@TODO if the inbox has anything (head_ != tail_), copy the oldest into p, move head_ on (wrapping at 8) and return true; otherwise return false
    if (head_ == tail_) return false;
    p = inbox_[head_];
    head_ = (head_ + 1) % 8;
    return true;
    //@END
  }
  void arrive(const Packet &p) {
    int next = (tail_ + 1) % 8;
    if (next == head_) return;                   // inbox full: drop it
    inbox_[tail_] = p;
    tail_ = next;
  }
private:
  int loss_;
  Packet inbox_[8];
  int head_ = 0, tail_ = 0;
};

#if !SIMULATE
QueueHandle_t espInbox;
class EspNowRadio : public Radio {
public:
  bool begin() {
    WiFi.mode(WIFI_STA);
    espInbox = xQueueCreate(8, sizeof(Packet));
    if (esp_now_init() != ESP_OK) return false;
    esp_now_register_recv_cb([](const esp_now_recv_info_t *info, const uint8_t *data, int len) {
      if (len == sizeof(Packet)) xQueueSend(espInbox, data, 0);
    });
    esp_now_peer_info_t peer = {};
    memset(peer.peer_addr, 0xFF, 6);             // broadcast to every badge
    return esp_now_add_peer(&peer) == ESP_OK;
  }
  bool send(const Packet &p) override {
    const uint8_t all[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF };
    return esp_now_send(all, (const uint8_t *)&p, sizeof(p)) == ESP_OK;
  }
  bool receive(Packet &p) override { return xQueueReceive(espInbox, &p, 0) == pdTRUE; }
};
#endif

const uint32_t COLOURS[3] = { 0x00FF00, 0xFFB000, 0xFF0000 };

class Badge {
public:
  Badge(uint8_t id, Radio &radio, Adafruit_NeoPixel &ring) : id_(id), radio_(radio), ring_(ring) {}
  void setStatus(uint8_t s) {
    mine_ = s;
    Packet p = { MSG_STATUS, id_, ++seq_, s };
    radio_.send(p);
  }
  void update() {
    Packet p;
    while (radio_.receive(p)) {
      if (p.from == id_) continue;               // ignore our own broadcast
      if (p.type == MSG_STATUS) { theirs_ = p.status; Packet ack = { MSG_ACK, id_, p.seq, 0 }; radio_.send(ack); }
      if (p.type == MSG_ACK) Serial.printf("Badge %d: #%u delivered\n", id_, p.seq);
    }
    ring_.fill(theirs_ < 3 ? COLOURS[theirs_] : 0);
    ring_.show();
  }
private:
  uint8_t id_;
  Radio &radio_;
  Adafruit_NeoPixel &ring_;
  uint16_t seq_ = 0;
  uint8_t mine_ = 0, theirs_ = 255;
};

Adafruit_NeoPixel ringA(12, D0, NEO_GRB + NEO_KHZ800), ringB(12, D6, NEO_GRB + NEO_KHZ800);
#if SIMULATE
FakeRadio radioA(20), radioB(20);
Badge badgeA(1, radioA, ringA), badgeB(2, radioB, ringB);
#else
EspNowRadio radio;
Badge badgeA(1, radio, ringA);                   // on a real board each badge runs one of these
#endif

const int STATUS_BTN = D1;
bool wasDown = false;

void setup() {
  Serial.begin(115200);
  pinMode(STATUS_BTN, INPUT_PULLUP);
  ringA.begin(); ringB.begin();
  ringA.setBrightness(50); ringB.setBrightness(50);
#if SIMULATE
  radioA.peer = &radioB;
  radioB.peer = &radioA;
#else
  radio.begin();
#endif
}

void loop() {
  bool down = digitalRead(STATUS_BTN) == LOW;
  static uint8_t status = 0;
  if (down && !wasDown) { status = (status + 1) % 3; badgeA.setStatus(status); delay(20); }
  wasDown = down;
  badgeA.update();
#if SIMULATE
  badgeB.update();
#endif
}''',
  circuit=join(xring('ringA', 'D0', 12, 'Badge A ring'), xbutton('st', 'D1', 'green', 'A STATUS'), xring('ringB', 'D6', 12, 'Badge B ring')),
  explain=[('class Radio { virtual bool send(...) = 0; ... };', 'The interface: what any radio must do. No code of its own.'),
           ('class FakeRadio : public Radio', 'A pretend radio for Wokwi and tests. It can lose packets on purpose, which a real test bench can\'t easily do.'),
           ('Badge(uint8_t id, Radio &radio, ...)', 'The badge is handed its radio. It only ever calls radio_.send() and radio_.receive(), so any Radio will do.'),
           ('Radio &radio_;', 'A reference member: the badge uses the radio it was given and never makes its own.'),
           ('#if SIMULATE ... #else ... #endif', 'The only place that knows about fakes: which radio to build. Everything else is the same code on both.')],
  done='Each press of A STATUS turns badge B\'s ring green, then yellow, then red, and most changes print "delivered"; now and then one is lost on the air, just like a real radio.',
  challenges=[dict(t='Set the loss to {pct}% and add resends (lesson C5-5) inside Badge, not inside FakeRadio.', v=dict(pct=[40, 60]), done='Every change is eventually delivered, and the resend code doesn\'t care which radio it\'s using.'),
              dict(t='Write a LoggingRadio that wraps another Radio and prints every packet before passing it on.', v={}, done='Swapping in LoggingRadio(radioA) logs all traffic with no change to Badge.'),
              dict(t='Add a third badge C on the same fake network (each FakeRadio delivers to a list of peers).', v={}, done='A\'s status shows on both B and C, and both send ACKs.')],
  bug=(r'''struct Packet { uint8_t type, from; uint16_t seq; };

class FakeRadio {
public:
  FakeRadio *peer = nullptr;
  int received = 0;
  void send(const Packet &p) { if (peer) peer->arrive(p); }
  void arrive(const Packet &p) {
    received++;
    if (p.type == 1) { Packet ack = { 2, 0, p.seq }; send(ack); }   // reply to a status with an ACK
  }
};

FakeRadio radioA, radioB;

void setup() {
  Serial.begin(115200);
  radioA.peer = &radioB;
  radioB.peer = &radioA;
  Packet status = { 1, 1, 7 };
  radioA.send(status);
  Serial.printf("A got %d, B got %d\n", radioA.received, radioB.received);   // should be 1 and 1
}
void loop() {}''', 'radioB.peer = &radioA;', 'radioB.peer = &radioB;',
       'Badge B shows every status change, but badge A never hears a single ACK, so it thinks nothing was delivered.',
       'B\'s replies go to its own inbox instead of A\'s: the link is only wired one way. Fakes need wiring too, and a fake that\'s wrong gives you confident wrong answers.'),
  quiz=[('What is the point of the Radio interface?', ['The badge logic works with any radio: a fake in Wokwi and tests, ESP-NOW for real', 'It makes the radio faster', 'ESP-NOW requires it', 'It saves memory'], 0, 'Code that depends on an interface can be tested with a fake, then run unchanged on the real hardware.'),
        ('Why make the FakeRadio lose packets on purpose?', ['To prove the badge copes with the losses a real radio will have', 'To make Wokwi run faster', 'It\'s a bug', 'To save power'], 0, 'Real radios drop packets. A fake that never does would hide every bug in your resend code.'),
        ('What does "dependency injection" mean here?', ['The badge is given its radio from outside instead of making one itself', 'Adding a library', 'Injecting code into the chip', 'Calling a function twice'], 0, 'Because the badge doesn\'t build its own radio, you choose which radio it uses in one place.')],
  look='Look up "test double" (fake, stub, mock) and find which one FakeRadio is.',
  libs=['Adafruit NeoPixel']),

L('c8-3', 'Events in, actions out',
  idea='''<p>The state table (C8-1) says <em>where</em> to go. Now the badge needs to <em>do</em> things: send the SOS, light the ring, start a timer. The clean way to wire it all up:</p>
<ul><li><strong>Events in.</strong> Buttons, the radio and timers don't change the state themselves. They put an <code>Ev</code> into one queue (lesson C7-3).</li>
<li><strong>One dispatcher.</strong> A single place takes events off the queue, one at a time, and calls <code>step()</code>. Nothing else changes the state, so there are no races.</li>
<li><strong>Actions on entry.</strong> When the state <em>changes</em>, run that state's entry action once: entering Sos sends the SOS; entering Asleep switches the ring off.</li>
<li><strong>Activity.</strong> Every event counts as activity, which pushes the sleep timer back.</li></ul>''',
  why='This is the shape of almost all serious firmware: many inputs, one place that decides, and clear actions. When the badge does something odd, the log of events and state changes tells you exactly why.',
  predict=('''// The badge is in Sos. Two more SosHeld events arrive.
// The table has no (Sos, SosHeld) row, and the entry action only runs when the state changes.''', 'How many SOS messages are sent in total?', ['1, sent on entering Sos', '3', '2', '0'], 0,
     'The extra SosHeld events find no row, so the state doesn\'t change and the entry action doesn\'t run again. That\'s what stops a stuck button from spamming the team.'),
  sketch=r'''// Lesson C8-3: events go into one queue; one dispatcher steps the state and runs entry actions
// Board: XIAO ESP32-S3. Ring D0, TALK D1, SOS D2 (hold 2 s), SEEN D3. The teammate's SEEN arrives as an event, as a radio packet would.

#include <Adafruit_NeoPixel.h>

Adafruit_NeoPixel ring(12, D0, NEO_GRB + NEO_KHZ800);
const int TALK = D1, SOS = D2, SEEN = D3;

enum class State : uint8_t { Idle, Talking, Sos, Asleep };
enum class Ev : uint8_t { TalkDown, TalkUp, SosHeld, SeenAck, IdleTimeout };
const char *NAMES[] = { "IDLE", "TALKING", "SOS", "ASLEEP" };
struct Rule { State from; Ev ev; State to; };
const Rule RULES[] = {
  { State::Idle, Ev::TalkDown, State::Talking }, { State::Talking, Ev::TalkUp, State::Idle },
  { State::Idle, Ev::SosHeld, State::Sos },      { State::Talking, Ev::SosHeld, State::Sos },
  { State::Sos, Ev::SeenAck, State::Idle },      { State::Idle, Ev::IdleTimeout, State::Asleep },
  { State::Asleep, Ev::TalkDown, State::Idle },
};

State step(State s, Ev e) {
  for (const Rule &r : RULES) if (r.from == s && r.ev == e) return r.to;
  return s;
}

QueueHandle_t events;
State state = State::Idle;
unsigned long lastActivity = 0;
int sosSent = 0;

void post(Ev e) { xQueueSend(events, &e, 0); }

void onEnter(State s) {
  //@TODO the entry action for each state: Idle green, Talking white, Asleep off; Sos counts and prints "SOS sent to the team (#n)" then goes red
  switch (s) {
    case State::Idle:    ring.fill(ring.Color(0, 255, 60)); break;
    case State::Talking: ring.fill(ring.Color(255, 255, 255)); break;
    case State::Sos:     sosSent++; Serial.printf("SOS sent to the team (#%d)\n", sosSent); ring.fill(ring.Color(255, 0, 0)); break;
    case State::Asleep:  ring.clear(); break;
  }
  //@END
  ring.show();
}

void dispatch(Ev e) {
  lastActivity = millis();
  State next = step(state, e);
  if (next != state) {
    Serial.printf("%s -> %s\n", NAMES[(int)state], NAMES[(int)next]);
    state = next;
    onEnter(state);
  }
}

bool talkWas, sosWas, seenWas, sosFired, sleepPosted;
unsigned long sosAt;

void readInputs(unsigned long now) {
  bool talk = digitalRead(TALK) == LOW, sos = digitalRead(SOS) == LOW, seen = digitalRead(SEEN) == LOW;
  if (talk != talkWas) post(talk ? Ev::TalkDown : Ev::TalkUp);
  if (sos && !sosWas) { sosAt = now; sosFired = false; }
  if (sos && !sosFired && now - sosAt >= 2000) { sosFired = true; post(Ev::SosHeld); }
  if (seen && !seenWas) post(Ev::SeenAck);
  talkWas = talk; sosWas = sos; seenWas = seen;
}

void setup() {
  Serial.begin(115200);
  for (int p : { TALK, SOS, SEEN }) pinMode(p, INPUT_PULLUP);
  ring.begin();
  ring.setBrightness(50);
  events = xQueueCreate(16, sizeof(Ev));
  onEnter(state);
}

void loop() {
  unsigned long now = millis();
  readInputs(now);
  if (state == State::Idle && now - lastActivity >= 20000) post(Ev::IdleTimeout);
  Ev e;
  while (xQueueReceive(events, &e, 0)) dispatch(e);
  delay(10);
}''',
  circuit=join(xring('ring', 'D0', 12, 'Badge ring (12 NeoPixels)'), xbutton('talk', 'D1', 'green', 'TALK'), xbutton('sos', 'D2', 'red', 'SOS (hold)'), xbutton('seen', 'D3', 'blue', 'SEEN (teammate)')),
  explain=[('void post(Ev e)', 'Every input just posts an event. Inputs never touch the state directly.'),
           ('void dispatch(Ev e)', 'The one place that changes state. One event at a time, in order.'),
           ('if (next != state) { ... onEnter(state); }', 'Entry actions run only on a real change, so repeated events can\'t repeat the action.'),
           ('lastActivity = millis();', 'Any event at all counts as the badge being used, which pushes the sleep timer back.'),
           ('while (xQueueReceive(events, &e, 0)) dispatch(e);', 'Empty the queue each loop. With 0 as the wait, it never blocks.')],
  done='Holding SOS sends exactly one "SOS sent" however long you hold it, SEEN brings it back to green, and the badge only sleeps after 20 seconds with no presses at all.',
  challenges=[dict(t='Add exit actions too: leaving Talking prints how long you talked.', v={}, done='Each talk logs its length in seconds when you let go.'),
              dict(t='Move readInputs into its own FreeRTOS task (lesson C7-2), posting to the same queue.', v={}, done='Inputs and dispatching run in separate tasks, and nothing else changed.'),
              dict(t='Record the last {n} events in a black-box ring buffer (lesson C6-5) inside dispatch().', v=dict(n=[8, 16]), done='A dump shows the events that led to the current state.')],
  bug=(r'''enum class State : uint8_t { Idle, Asleep };
State state = State::Idle;
unsigned long startedAt, lastActivity;
bool wasDown;

void dispatchPress() {
  lastActivity = millis();
  if (state == State::Asleep) { state = State::Idle; Serial.println("awake"); }
  else Serial.println("press");
}

void setup() {
  Serial.begin(115200);
  pinMode(D1, INPUT_PULLUP);
  startedAt = lastActivity = millis();
}

void loop() {
  bool down = digitalRead(D1) == LOW;
  if (down && !wasDown) dispatchPress();
  wasDown = down;
  if (state == State::Idle && millis() - lastActivity >= 20000) { state = State::Asleep; Serial.println("asleep"); }
  delay(10);
}''', '  lastActivity = millis();\n  if (state', '  lastActivity = startedAt;\n  if (state',
       'The badge falls asleep 20 seconds after switching on, even while you\'re pressing the button every few seconds.',
       'Each event should push the sleep timer back to now. Setting it to the start time means the timer measures time since boot, not time since the last press.'),
  quiz=[('Why should only the dispatcher change the state?', ['So events are handled one at a time, in order, with no two places fighting', 'It\'s faster', 'The queue requires it', 'To save memory'], 0, 'One writer means no races and one log that explains every change.'),
        ('When does an entry action run?', ['Once, when the state actually changes to that state', 'Every loop while in the state', 'Only at boot', 'Whenever an event arrives'], 0, 'That\'s what makes "send the SOS" happen exactly once per SOS.'),
        ('A radio ACK, a button press and a timer all need to affect the badge. What do they have in common in this design?', ['They all become events in the same queue', 'They all call step() themselves', 'They all use interrupts', 'They all change the ring directly'], 0, 'Turning every input into an event keeps the decision-making in one place.')],
  look='Look up "event-driven architecture embedded" or the "active object" pattern, which is this design with a task and a queue per object.',
  libs=['Adafruit NeoPixel']),

L('c8-4', 'Prove it: tests, lost packets and a soak test',
  idea='''<p>Before the badge goes on a night out, prove it on your desk. Three kinds of check, all at boot when <code>RUN_TESTS</code> is on:</p>
<ul><li><strong>Unit tests</strong> (lesson C6-6) for the state table: every row in the spec gives the right next state.</li>
<li><strong>Fault injection:</strong> run the send-and-resend code through a fake link that <em>loses</em> packets, both the message and its ACK.</li>
<li><strong>A soak test:</strong> do it a thousand times and count. The spec says "99% of status changes delivered". Measure it instead of hoping.</li></ul>
<p>Use <code>randomSeed(42)</code> so the "random" losses are the same every run. A test that passes or fails by luck is worse than no test.</p>
<p>The maths: if each direction loses 30%, one try gets through and back with 0.7 × 0.7 = 49% chance, so it <em>fails</em> 51% of the time. Eight tries all failing: 0.51⁸ ≈ 0.5%. That's why the badge needs 8 tries, not 3.</p>''',
  why='A bug that shows up once in two hundred messages will happen at every party. A soak test finds it in a second on your desk, and the numbers tell you if the design can meet the spec at all.',
  predict=('''// Each try: the message gets through with 70% chance, and so does the ACK.
// What is the chance one try is fully delivered and confirmed?''', 'Pick the closest.', ['49%', '70%', '140%', '30%'], 0,
     'Both have to get through: 0.7 × 0.7 = 0.49. Losses in two directions multiply, which surprises most people.'),
  sketch=r'''// Lesson C8-4: unit tests, fault injection and a soak test, at boot
// Board: XIAO ESP32-S3. Green LED D0 = all tests pass; red LED D1 = something failed (see Serial).

#define RUN_TESTS 1
int passed = 0, failed = 0;
#define CHECK(c) do { if (c) passed++; else { failed++; Serial.printf("FAIL line %d: %s\n", __LINE__, #c); } } while (0)

// ---- the logic under test ----
enum class State : uint8_t { Idle, Talking, Sos, Asleep };
enum class Ev : uint8_t { TalkDown, TalkUp, SosHeld, SeenAck, IdleTimeout };
struct Rule { State from; Ev ev; State to; };
const Rule RULES[] = {
  { State::Idle, Ev::TalkDown, State::Talking }, { State::Talking, Ev::TalkUp, State::Idle },
  { State::Idle, Ev::SosHeld, State::Sos },      { State::Talking, Ev::SosHeld, State::Sos },
  { State::Sos, Ev::SeenAck, State::Idle },      { State::Idle, Ev::IdleTimeout, State::Asleep },
  { State::Asleep, Ev::TalkDown, State::Idle },
};
State step(State s, Ev e) {
  for (const Rule &r : RULES) if (r.from == s && r.ev == e) return r.to;
  return s;
}

// A fake link that loses messages and ACKs, with a seeded random so every run is the same.
struct FakeLink {
  int lossPct;
  bool carries() { return random(100) >= lossPct; }
};

const int MAX_TRIES = 8;
// Returns how many tries it took, or 0 if it gave up.
int sendWithRetry(FakeLink &link) {
  for (int t = 1; t <= MAX_TRIES; t++) {
    bool arrived = link.carries();
    bool acked = arrived && link.carries();
    if (acked) return t;
  }
  return 0;
}

void unitTests() {
  CHECK(step(State::Idle, Ev::TalkDown) == State::Talking);
  CHECK(step(State::Talking, Ev::SosHeld) == State::Sos);
  CHECK(step(State::Sos, Ev::TalkDown) == State::Sos);          // talk is ignored during SOS
  CHECK(step(State::Sos, Ev::SeenAck) == State::Idle);
  CHECK(step(State::Asleep, Ev::SeenAck) == State::Asleep);     // only TALK wakes it
  CHECK(step(State::Idle, Ev::IdleTimeout) == State::Asleep);
}

void soakTest() {
  randomSeed(42);
  FakeLink link = { 30 };
  int delivered = 0, totalTries = 0;
  const int RUNS = 1000;
  //@TODO send RUNS messages through sendWithRetry(link); count the delivered ones and add up their tries
  for (int i = 0; i < RUNS; i++) {
    int t = sendWithRetry(link);
    if (t) { delivered++; totalTries += t; }
  }
  //@END
  float rate = 100.0 * delivered / RUNS;
  Serial.printf("Soak: %d of %d delivered (%.1f%%), %.2f tries on average\n", delivered, RUNS, rate, delivered ? (float)totalTries / delivered : 0);
  CHECK(rate >= 99.0);
}

const int OK_LED = D0, FAIL_LED = D1;

void setup() {
  Serial.begin(115200);
  pinMode(OK_LED, OUTPUT);
  pinMode(FAIL_LED, OUTPUT);
#if RUN_TESTS
  unitTests();
  soakTest();
  Serial.printf("Tests: %d passed, %d failed\n", passed, failed);
#endif
  digitalWrite(failed ? FAIL_LED : OK_LED, HIGH);
}

void loop() {}''',
  circuit=join(xled('ok', 'D0', 'green'), xled('bad', 'D1', 'red')),
  explain=[('randomSeed(42)', 'The same seed gives the same "random" numbers every run, so a failure can be repeated and fixed.'),
           ('bool acked = arrived && link.carries();', 'The ACK only exists if the message arrived, and then it can be lost too: losses in both directions.'),
           ('const int MAX_TRIES = 8;', 'Chosen from the maths: 0.51 to the power 8 is about 0.5% failures, inside the spec\'s 1%.'),
           ('CHECK(rate >= 99.0);', 'The spec, written as a test. If a change makes delivery worse, the red LED says so at the next boot.'),
           ('#if RUN_TESTS', 'Tests run on your desk build, and can be left out of the one you wear.')],
  done='The Serial Monitor shows the soak result (around 99.5% delivered, about 2 tries on average) and "Tests: 7 passed, 0 failed", and the green LED lights.',
  challenges=[dict(t='Raise the loss to {pct}% and work out, then measure, how many tries you need to stay above 99%.', v=dict(pct=[40, 50]), done='Your worked number of tries and the soak test agree.'),
              dict(t='Add a time budget: each try costs 300 ms of waiting. Print the worst case and the average time to deliver.', v={}, done='You know how long a status change can take on a bad night.'),
              dict(t='Write a test that the table has no duplicate (from, event) pairs.', v={}, done='Adding a clashing row makes a test fail straight away.')],
  bug=(r'''struct FakeLink { int lossPct; bool carries() { return random(100) >= lossPct; } };

const int MAX_TRIES = 8;

bool sendWithRetry(FakeLink &link) {
  for (int t = 1; t <= MAX_TRIES; t++)
    if (link.carries() && link.carries()) return true;
  return false;
}

void setup() {
  Serial.begin(115200);
  randomSeed(42);
  FakeLink link = { 30 };
  int ok = 0;
  for (int i = 0; i < 1000; i++) if (sendWithRetry(link)) ok++;
  Serial.printf("%d of 1000 delivered: %s\n", ok, ok >= 990 ? "PASS" : "FAIL");
}
void loop() {}''', 'const int MAX_TRIES = 8;', 'const int MAX_TRIES = 3;',
       'The soak test FAILS: only about 870 of 1000 status changes get through. Everything looked fine when you tried a few by hand.',
       'With 30% loss each way, each try fails 51% of the time, and three failures in a row happen 0.51³ ≈ 13% of the time. Someone "tidied" the number without the maths. The test caught it; trying it by hand never would.'),
  quiz=[('Why seed the random numbers in a test?', ['So every run gives the same result and a failure can be repeated', 'To make it more random', 'To make it faster', 'Wokwi needs it'], 0, 'A test that sometimes passes and sometimes fails can\'t tell you whether your fix worked.'),
        ('Messages and ACKs are each lost 20% of the time. Roughly how often does one try fail?', ['36%', '20%', '40%', '4%'], 0, 'Success is 0.8 × 0.8 = 0.64, so failure is 1 − 0.64 = 0.36.'),
        ('What is a soak test?', ['Running something many times (or for a long time) and measuring how often it goes wrong', 'Testing in water', 'One careful try by hand', 'A test of the battery'], 0, 'Rare problems only show up over many runs. A soak test makes "many" happen in seconds.')],
  look='Look up "fault injection testing" and "flaky tests", and why seeded randomness is used in both.',
  libs=[]),

L('c8-5', 'Ship it: a watchdog, a version and a checklist',
  idea='''<p>The last mile from "works on my desk" to "works at 2 a.m. in a field":</p>
<ul><li><strong>A watchdog.</strong> If the code ever hangs (a stuck loop, a radio call that never returns), a timer that you must keep "feeding" runs out and <strong>restarts the chip</strong>. A badge that restarts in 3 seconds is far better than one that's frozen all night. <code>esp_task_wdt_add(NULL)</code> watches the current task; <code>esp_task_wdt_reset()</code> feeds it.</li>
<li><strong>A version</strong> printed at boot and sent in a "hello" message, so you always know what's running on each badge.</li>
<li><strong>The reset reason</strong> (lesson C6-5) logged at boot, so a watchdog restart doesn't go unnoticed.</li>
<li><strong>A release checklist</strong>, ticked every time: tests pass; soak test passes; version bumped; RUN_TESTS off; OTA password set (C7-6); tried on one real badge for an hour before updating them all; committed and tagged in git.</li></ul>
<p>Type <code>hang</code> in the Serial Monitor to freeze the loop on purpose and watch the watchdog save it.</p>''',
  why='Every real product does these things, because nobody can stand next to it with a USB cable. They\'re cheap to add and they turn a mysterious freeze into a 3-second hiccup with a log line explaining it.',
  predict=('''// The watchdog timeout is 3 s and loop() feeds it every pass.
// You type "hang", and loop() enters while (true) {} without feeding it.''', 'What happens next?', ['About 3 s later the chip restarts and logs a watchdog reset', 'It hangs for ever', 'It restarts at once', 'The Serial Monitor closes'], 0,
     'Nobody feeds the watchdog any more, so its timer runs out after 3 s and it resets the chip. The next boot logs the reason.'),
  sketch=r'''// Lesson C8-5: a watchdog, a version and the reset reason. Type "hang" to freeze the loop on purpose.
// Board: XIAO ESP32-S3. The LED blinks while the loop is healthy.

#include <esp_task_wdt.h>

const char *VERSION = "1.0.0";
const int LED = D0;
const uint32_t WDT_MS = 3000;
String line;

void setupWatchdog() {
  //@TODO configure the task watchdog for WDT_MS with a panic (restart) when it fires, then add this task (loop's) to it
  esp_task_wdt_config_t cfg = { .timeout_ms = WDT_MS, .idle_core_mask = 0, .trigger_panic = true };
  if (esp_task_wdt_reconfigure(&cfg) != ESP_OK) esp_task_wdt_init(&cfg);
  esp_task_wdt_add(NULL);
  //@END
}

void setup() {
  Serial.begin(115200);
  pinMode(LED, OUTPUT);
  esp_reset_reason_t r = esp_reset_reason();
  Serial.printf("Badge firmware %s (built %s %s)\n", VERSION, __DATE__, __TIME__);
  if (r == ESP_RST_TASK_WDT || r == ESP_RST_INT_WDT || r == ESP_RST_WDT) Serial.println("WARNING: last run was stopped by the watchdog");
  else if (r == ESP_RST_PANIC) Serial.println("WARNING: last run crashed");
  setupWatchdog();
  Serial.println("Type hang to freeze the loop on purpose.");
}

void loop() {
  esp_task_wdt_reset();                          // "I'm still alive": feed the watchdog every pass
  digitalWrite(LED, millis() % 600 < 300);

  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\n' || c == '\r') {
      if (line == "hang") { Serial.println("Freezing now..."); while (true) { } }
      line = "";
    } else line += c;
  }
  delay(10);
}''',
  circuit=join(xled('led', 'D0', 'green')),
  explain=[('esp_task_wdt_config_t cfg = { .timeout_ms = WDT_MS, ... };', 'The watchdog\'s settings: 3 seconds, and panic (which restarts the chip) when it runs out.'),
           ('esp_task_wdt_reconfigure(&cfg)', 'Arduino already starts the watchdog with its own settings; this changes them. If it wasn\'t running, init starts it.'),
           ('esp_task_wdt_add(NULL)', 'Watch the task that called this: loop()\'s. NULL means "me".'),
           ('esp_task_wdt_reset();', 'Feed it. As long as this runs at least every 3 s, nothing happens.'),
           ('__DATE__, __TIME__', 'Filled in by the compiler with when this firmware was built. Together with VERSION, no more guessing what\'s on a badge.')],
  done='The version and build time print at boot and the LED blinks; typing hang freezes it, and about 3 seconds later it restarts on its own and prints the watchdog warning.',
  challenges=[dict(t='Send a "hello" packet with VERSION when the badge starts (use your Radio from C8-2), and print other badges\' versions.', v={}, done='Each badge announces its firmware version on the team channel.'),
              dict(t='Count watchdog restarts in Preferences and show the count with "stats".', v={}, done='The count survives power cuts and goes up by one after each hang.'),
              dict(t='Write your release checklist as a comment block at the top of the sketch, with {n} items you\'ll really check.', v=dict(n=[6, 8]), done='The checklist lives with the code, so you see it every release.')],
  bug=(r'''#include <esp_task_wdt.h>

String line;

void setup() {
  Serial.begin(115200);
  esp_task_wdt_config_t cfg = { .timeout_ms = 3000, .idle_core_mask = 0, .trigger_panic = true };
  if (esp_task_wdt_reconfigure(&cfg) != ESP_OK) esp_task_wdt_init(&cfg);
  esp_task_wdt_add(NULL);
  Serial.printf("reset reason %d\n", (int)esp_reset_reason());
}

void loop() {
  esp_task_wdt_reset();
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\n') { if (line == "hang") while (true) { } line = ""; }
    else line += c;
  }
}''', '  esp_task_wdt_add(NULL);', '  esp_task_wdt_status(NULL);',
       'Typing hang freezes the badge, and it stays frozen for ever. The watchdog never restarts it.',
       'The watchdog is set up but this task was never added to it (esp_task_wdt_status only asks whether it is). An unwatched task can hang without the watchdog noticing.'),
  quiz=[('What does a watchdog do?', ['Restarts the chip if the code stops feeding it in time', 'Guards the Wi-Fi password', 'Watches the battery', 'Speeds up the loop'], 0, 'It\'s a timer your code must keep resetting. A hang stops the resets, and the timer restarts the chip.'),
        ('Where should esp_task_wdt_reset() go?', ['Somewhere that runs every pass of the healthy loop', 'Only in setup()', 'Inside every interrupt', 'In the code that hangs'], 0, 'Feed it where healthy code always runs. Feeding it inside a stuck loop would hide the hang.'),
        ('Why print a version and build time at boot?', ['So you know exactly which firmware each badge is running', 'The compiler needs it', 'To slow the boot down', 'For OTA to work'], 0, 'With four badges and several updates, "which version is that?" stops being a guess.')],
  look='Look up Espressif\'s "Watchdogs" page: the task watchdog (TWDT) and the interrupt watchdog (IWDT), and what each one catches.',
  libs=[]),
    ],
    boss=Boss('tap-badge', 'Capstone: Team badge firmware 1.0',
  brief='''<p>Start from an <strong>empty file</strong> and write version 1.0 of your team badge firmware, using everything in the track. In Wokwi, your badge talks to a <strong>simulated teammate</strong> through a FakeRadio.</p>
<ul><li><strong>Spec as a table</strong> (C8-1): Idle, Talking, Sos, Asleep. TALK (D1) held = talking. STATUS (D2) short press = next status (green, yellow, red); held 2 s = SOS. SEEN (D3) is the teammate's button. 20 s idle = sleep; TALK wakes.</li>
<li><strong>Radio interface</strong> (C8-2) with a FakeRadio (20% loss) for Wokwi and an EspNowRadio behind <code>SIMULATE 0</code>. Status and SOS messages carry a sequence number and are resent every 300 ms, up to 8 tries, until ACKed (C8-4's maths).</li>
<li><strong>Events and actions</strong> (C8-3): every input and radio packet is an event in one queue; one dispatcher; entry actions. The ring (D0) shows your status softly, white while talking, red flashes in SOS, and a white sparkle when a message is confirmed.</li>
<li><strong>Battery</strong> (C5-6): the knob on D4 stands in for the divider; below 15% the ring blinks amber every few seconds.</li>
<li>Status survives a reboot (Preferences). <strong>Self-tests and a soak test</strong> at boot when <code>RUN_TESTS</code> is 1. A <strong>watchdog</strong>, a <strong>VERSION</strong> and the reset reason at boot (C8-5). No delay() longer than 10 ms in loop().</li></ul>
<p>Write your release checklist at the top. When it all works in Wokwi, the build page takes it onto real badges.</p>''',
  hints=['Work in slices: get the table and buttons working with no radio, then add the FakeRadio with no resends, then resends, then battery, then tests and the watchdog. Commit after each slice.', 'The simulated teammate can be a tiny class with its own FakeRadio: it ACKs everything, shows nothing, and sends SEEN when D3 is pressed while it has an SOS.', 'Keep one "outbox" packet with its tries and sentAt time; the loop resends it every 300 ms until an ACK with the same seq arrives or tries run out.', 'Entry into Sos posts the SOS packet; SEEN arriving as a radio packet becomes the SeenAck event.'],
  circuit=join(xring('ring', 'D0', 12, 'Badge ring (12 NeoPixels)'), xbutton('talk', 'D1', 'green', 'TALK'), xbutton('status', 'D2', 'yellow', 'STATUS (hold = SOS)'), xbutton('seen', 'D3', 'blue', 'SEEN (teammate)'), xpot('batt', 'D4', 'Battery (stand-in knob)')),
  libs=['Adafruit NeoPixel'],
  starter=r'''// Capstone: team badge firmware 1.0. Start here, from (almost) nothing.
// Ring D0, TALK D1, STATUS D2 (hold 2 s = SOS), SEEN D3 (the simulated teammate's button), battery knob D4.
// Board: XIAO ESP32-S3.
//
// Release checklist (tick every time):
//  [ ] unit tests pass        [ ] soak test passes      [ ] VERSION bumped
//  [ ] RUN_TESTS set to 0     [ ] SIMULATE set to 0     [ ] OTA password set
//  [ ] an hour on one real badge before updating them all
//  [ ] committed and tagged in git

#define SIMULATE 1
#define RUN_TESTS 1

void setup() {
  Serial.begin(115200);
}

void loop() {
}''',
  solution=r'''// Capstone reference solution: team badge firmware 1.0 (state table, radio interface, event queue, resends,
// battery warning, saved status, self-tests and soak test, watchdog, version).
//
// Release checklist (tick every time):
//  [ ] unit tests pass        [ ] soak test passes      [ ] VERSION bumped
//  [ ] RUN_TESTS set to 0     [ ] SIMULATE set to 0     [ ] OTA password set
//  [ ] an hour on one real badge before updating them all
//  [ ] committed and tagged in git

#define SIMULATE 1
#define RUN_TESTS 1

#include <Adafruit_NeoPixel.h>
#include <Preferences.h>
#include <esp_task_wdt.h>
#if !SIMULATE
#include <WiFi.h>
#include <esp_now.h>
#endif

const char *VERSION = "1.0.0";
namespace pins { constexpr int RING = D0, TALK = D1, STATUS = D2, SEEN = D3, BATT = D4; }
namespace cfg {
  constexpr unsigned long RESEND_MS = 300, SOS_HOLD_MS = 2000, IDLE_MS = 20000, SPARKLE_MS = 250;
  constexpr int MAX_TRIES = 8, LOW_PCT = 15;
}

Adafruit_NeoPixel ring(12, pins::RING, NEO_GRB + NEO_KHZ800);
Preferences prefs;

// ---------- messages and radios ----------
enum : uint8_t { MSG_STATUS = 1, MSG_ACK, MSG_SOS, MSG_SEEN };
struct Packet { uint8_t type; uint8_t from; uint16_t seq; uint8_t status; };

class Radio {
public:
  virtual bool send(const Packet &p) = 0;
  virtual bool receive(Packet &p) = 0;
};

class FakeRadio : public Radio {
public:
  FakeRadio(int lossPct) : loss_(lossPct) {}
  FakeRadio *peer = nullptr;
  bool send(const Packet &p) override { if (random(100) >= loss_ && peer) peer->arrive(p); return true; }
  bool receive(Packet &p) override { if (head_ == tail_) return false; p = box_[head_]; head_ = (head_ + 1) % 8; return true; }
  void arrive(const Packet &p) { int n = (tail_ + 1) % 8; if (n != head_) { box_[tail_] = p; tail_ = n; } }
private:
  int loss_, head_ = 0, tail_ = 0;
  Packet box_[8];
};

#if !SIMULATE
QueueHandle_t espInbox;
class EspNowRadio : public Radio {
public:
  bool begin() {
    WiFi.mode(WIFI_STA);
    espInbox = xQueueCreate(8, sizeof(Packet));
    if (esp_now_init() != ESP_OK) return false;
    esp_now_register_recv_cb([](const esp_now_recv_info_t *info, const uint8_t *data, int len) { if (len == sizeof(Packet)) xQueueSend(espInbox, data, 0); });
    esp_now_peer_info_t peer = {};
    memset(peer.peer_addr, 0xFF, 6);
    return esp_now_add_peer(&peer) == ESP_OK;
  }
  bool send(const Packet &p) override { const uint8_t all[6] = { 0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF }; return esp_now_send(all, (const uint8_t *)&p, sizeof(p)) == ESP_OK; }
  bool receive(Packet &p) override { return xQueueReceive(espInbox, &p, 0) == pdTRUE; }
};
#endif

// ---------- the spec as a table ----------
enum class State : uint8_t { Idle, Talking, Sos, Asleep };
enum class Ev : uint8_t { TalkDown, TalkUp, StatusTap, SosHeld, SeenAck, IdleTimeout };
const char *NAMES[] = { "IDLE", "TALKING", "SOS", "ASLEEP" };
struct Rule { State from; Ev ev; State to; };
const Rule RULES[] = {
  { State::Idle, Ev::TalkDown, State::Talking }, { State::Talking, Ev::TalkUp, State::Idle },
  { State::Idle, Ev::SosHeld, State::Sos },      { State::Talking, Ev::SosHeld, State::Sos },
  { State::Sos, Ev::SeenAck, State::Idle },      { State::Idle, Ev::IdleTimeout, State::Asleep },
  { State::Asleep, Ev::TalkDown, State::Idle },
};
State step(State s, Ev e) { for (const Rule &r : RULES) if (r.from == s && r.ev == e) return r.to; return s; }

int percentFrom(int mv) {
  const int MV[] = { 3300, 3500, 3700, 3800, 3900, 4000, 4200 }, PCT[] = { 0, 5, 30, 50, 70, 85, 100 };
  if (mv <= MV[0]) return 0;
  if (mv >= MV[6]) return 100;
  int i = 1; while (MV[i] < mv) i++;
  return PCT[i - 1] + (mv - MV[i - 1]) * (PCT[i] - PCT[i - 1]) / (MV[i] - MV[i - 1]);
}

// ---------- the simulated teammate (Wokwi only) ----------
#if SIMULATE
FakeRadio myRadio(20), mateRadio(20);
class Teammate {
public:
  void update() {
    Packet p;
    while (mateRadio.receive(p)) {
      if (p.type == MSG_SOS) sos_ = true;
      if (p.type == MSG_STATUS || p.type == MSG_SOS) { Packet ack = { MSG_ACK, 2, p.seq, 0 }; mateRadio.send(ack); }
    }
    bool seen = digitalRead(pins::SEEN) == LOW;
    if (seen && !was_ && sos_) { sos_ = false; Packet s = { MSG_SEEN, 2, 0, 0 }; for (int i = 0; i < 3; i++) mateRadio.send(s); }
    was_ = seen;
  }
private:
  bool sos_ = false, was_ = false;
};
Teammate mate;
Radio &radio = myRadio;
#else
EspNowRadio espRadio;
Radio &radio = espRadio;
#endif

// ---------- events, actions and the outbox ----------
QueueHandle_t events;
State state = State::Idle;
uint8_t status = 0;
uint16_t nextSeq = 1;
struct Outbox { bool busy; Packet p; int tries; unsigned long sentAt; } out = {};
unsigned long lastActivity, sparkleUntil, failUntil;
const uint32_t COLOURS[3] = { 0x00FF00, 0xFFB000, 0xFF0000 };

void post(Ev e) { xQueueSend(events, &e, 0); }

void queueSend(uint8_t type) {
  out = { true, { type, 1, nextSeq++, status }, 1, millis() };
  radio.send(out.p);
  Serial.printf("send %s #%u\n", type == MSG_SOS ? "SOS" : "STATUS", out.p.seq);
}

void onEnter(State s) {
  if (s == State::Sos) queueSend(MSG_SOS);
  Serial.printf("-> %s\n", NAMES[(int)s]);
}

void dispatch(Ev e) {
  lastActivity = millis();
  if (e == Ev::StatusTap && state == State::Idle) { status = (status + 1) % 3; prefs.putUChar("status", status); queueSend(MSG_STATUS); return; }
  State next = step(state, e);
  if (next != state) { state = next; onEnter(state); }
}

void pumpRadio(unsigned long now) {
  Packet p;
  while (radio.receive(p)) {
    if (p.from == 1) continue;
    if (p.type == MSG_ACK && out.busy && p.seq == out.p.seq) { out.busy = false; sparkleUntil = now + cfg::SPARKLE_MS; Serial.printf("delivered #%u after %d tries\n", p.seq, out.tries); }
    if (p.type == MSG_SEEN) post(Ev::SeenAck);
  }
  if (out.busy && now - out.sentAt >= cfg::RESEND_MS) {
    if (out.tries < cfg::MAX_TRIES) { out.tries++; out.sentAt = now; radio.send(out.p); }
    else { out.busy = false; failUntil = now + 2000; Serial.printf("NOT delivered #%u\n", out.p.seq); }
  }
}

bool talkWas, statusWas, sosFired;
unsigned long statusAt;
void readInputs(unsigned long now) {
  bool talk = digitalRead(pins::TALK) == LOW, st = digitalRead(pins::STATUS) == LOW;
  if (talk != talkWas) post(talk ? Ev::TalkDown : Ev::TalkUp);
  if (st && !statusWas) { statusAt = now; sosFired = false; }
  if (st && !sosFired && now - statusAt >= cfg::SOS_HOLD_MS) { sosFired = true; post(Ev::SosHeld); }
  if (!st && statusWas && !sosFired) post(Ev::StatusTap);
  talkWas = talk; statusWas = st;
  if (state == State::Idle && now - lastActivity >= cfg::IDLE_MS) post(Ev::IdleTimeout);
}

void draw(unsigned long now) {
  int pct = percentFrom(map(analogRead(pins::BATT), 0, 4095, 3300, 4200));
  uint32_t c = COLOURS[status];
  if (state == State::Talking) c = 0xFFFFFF;
  if (state == State::Sos) c = now % 400 < 200 ? 0xFF0000 : 0;
  if (state == State::Asleep) c = 0;
  if (now < sparkleUntil) c = 0xFFFFFF;
  if (now < failUntil && now % 300 < 150) c = 0;
  if (state != State::Asleep && pct < cfg::LOW_PCT && now % 3000 < 200) c = 0xFF8000;
  ring.fill(c);
  ring.show();
}

// ---------- tests ----------
int passed = 0, failed = 0;
#define CHECK(x) do { if (x) passed++; else { failed++; Serial.printf("FAIL line %d: %s\n", __LINE__, #x); } } while (0)
void runTests() {
  CHECK(step(State::Idle, Ev::TalkDown) == State::Talking);
  CHECK(step(State::Talking, Ev::SosHeld) == State::Sos);
  CHECK(step(State::Sos, Ev::TalkDown) == State::Sos);
  CHECK(step(State::Sos, Ev::SeenAck) == State::Idle);
  CHECK(step(State::Asleep, Ev::StatusTap) == State::Asleep);
  CHECK(percentFrom(3850) == 60);
  randomSeed(42);
  int ok = 0;
  for (int i = 0; i < 1000; i++) {
    for (int t = 1; t <= cfg::MAX_TRIES; t++) if (random(100) >= 20 && random(100) >= 20) { ok++; break; }
  }
  Serial.printf("Soak: %d of 1000 delivered\n", ok);
  CHECK(ok >= 990);
  Serial.printf("Tests: %d passed, %d failed\n", passed, failed);
  randomSeed(esp_random());
}

void setup() {
  Serial.begin(115200);
  esp_reset_reason_t r = esp_reset_reason();
  Serial.printf("Team badge %s (built %s)%s\n", VERSION, __DATE__, r == ESP_RST_TASK_WDT ? "  WARNING: watchdog restart" : "");
  for (int p : { pins::TALK, pins::STATUS, pins::SEEN }) pinMode(p, INPUT_PULLUP);
  ring.begin();
  ring.setBrightness(50);
  prefs.begin("badge", false);
  status = prefs.getUChar("status", 0) % 3;
  events = xQueueCreate(16, sizeof(Ev));
#if RUN_TESTS
  runTests();
#endif
#if SIMULATE
  myRadio.peer = &mateRadio;
  mateRadio.peer = &myRadio;
#else
  espRadio.begin();
#endif
  esp_task_wdt_config_t wdt = { .timeout_ms = 3000, .idle_core_mask = 0, .trigger_panic = true };
  if (esp_task_wdt_reconfigure(&wdt) != ESP_OK) esp_task_wdt_init(&wdt);
  esp_task_wdt_add(NULL);
  lastActivity = millis();
  queueSend(MSG_STATUS);
}

void loop() {
  esp_task_wdt_reset();
  unsigned long now = millis();
  readInputs(now);
#if SIMULATE
  mate.update();
#endif
  pumpRadio(now);
  Ev e;
  while (xQueueReceive(events, &e, 0)) dispatch(e);
  draw(now);
  delay(10);
}''',
  done='Status taps cycle the ring\'s colour and sparkle when confirmed, TALK lights it white, a 2-second hold sends one SOS that flashes until SEEN, 20 quiet seconds put it to sleep, the tests and soak pass at boot, the status survives a reboot, and a low battery blinks amber.',
  real='The build page takes this firmware onto real XIAO ESP32-S3 Sense badges: SIMULATE 0 for ESP-NOW, push-to-talk audio through the microphone and MAX98357A amplifier, the real battery divider, and OTA updates (lesson C7-6) so the sealed badges never need opening.'),
)
