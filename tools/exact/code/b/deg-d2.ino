// Tests a 4-bit adder and subtractor with all 512 possible sums.
// Board: Arduino Uno
// SIMULATE 1: tests the gates written in code below. SIMULATE 0: tests your real chips.
#define SIMULATE 1

const int A_PINS[] = {2, 3, 4, 5};       // A, lowest bit first
const int B_PINS[] = {6, 7, 8, 9};       // B, lowest bit first
const int SUB_PIN = 10;                  // 1 = subtract
const int S_PINS[] = {A0, A1, A2, A3};   // the answer, lowest bit first
const int V_PIN = A4;                    // overflow

struct Result { byte sum; bool overflow; };

// The circuit, gate by gate. Each line is one row of chips.
Result gates(byte a, byte b, bool sub) {
  bool carry = sub;                                  // carry in = 1 when subtracting
  Result r = {0, false};
  for (int i = 0; i < 4; i++) {
    bool x = bitRead(a, i), y = bitRead(b, i) ^ sub; // XOR gates flip B when subtracting
    bitWrite(r.sum, i, x ^ y ^ carry);
    carry = (x & y) | (carry & (x ^ y));
  }
  bool a3 = bitRead(a, 3), y3 = bitRead(b, 3) ^ sub, s3 = bitRead(r.sum, 3);
  r.overflow = (a3 ^ s3) & (y3 ^ s3);                // same signs in, different sign out
  return r;
}

Result chips(byte a, byte b, bool sub) {
  for (int i = 0; i < 4; i++) {
    digitalWrite(A_PINS[i], bitRead(a, i));
    digitalWrite(B_PINS[i], bitRead(b, i));
  }
  digitalWrite(SUB_PIN, sub);
  delay(2);
  Result r = {0, (bool)digitalRead(V_PIN)};
  for (int i = 0; i < 4; i++) bitWrite(r.sum, i, digitalRead(S_PINS[i]));
  return r;
}

int toSigned(byte n) { return n & 8 ? n - 16 : n; }   // the top bit is worth -8

void setup() {
  Serial.begin(115200);
#if !SIMULATE
  for (int i = 0; i < 4; i++) { pinMode(A_PINS[i], OUTPUT); pinMode(B_PINS[i], OUTPUT); }
  pinMode(SUB_PIN, OUTPUT);
#endif
  int wrong = 0, overflows = 0;
  for (int sub = 0; sub < 2; sub++)
    for (byte a = 0; a < 16; a++)
      for (byte b = 0; b < 16; b++) {
        Result r = SIMULATE ? gates(a, b, sub) : chips(a, b, sub);
        int truth = sub ? toSigned(a) - toSigned(b) : toSigned(a) + toSigned(b);
        bool tooBig = truth > 7 || truth < -8;
        if (tooBig) overflows++;
        bool ok = r.overflow == tooBig && (r.sum == (truth & 15));
        if (!ok && wrong++ < 10) {
          Serial.print("WRONG: ");  Serial.print(toSigned(a));
          Serial.print(sub ? " - " : " + ");  Serial.print(toSigned(b));
          Serial.print(" gave ");  Serial.print(toSigned(r.sum));
          Serial.println(r.overflow ? " with overflow" : "");
        }
      }
  Serial.print("512 sums tested, ");  Serial.print(overflows);
  Serial.print(" should overflow, ");  Serial.print(wrong);
  Serial.println(" wrong");
}

void loop() { }
