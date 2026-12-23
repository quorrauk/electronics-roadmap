// Packs a sensor reading into 8 bytes, sends it down a noisy line, and unpacks it.
// Board: Arduino Uno

struct Reading {
  byte id;                 // which sensor, 0 to 255
  int tenths;              // temperature in tenths of a degree, may be negative
  byte humidity;           // percent
  unsigned int millivolts; // battery
};

const byte START = 0xAA;   // marks the beginning of a message
const int SIZE = 8;

// All the bytes combined into one with XOR. One flipped bit always changes it.
byte checksum(const byte* data, int count) {
  byte x = 0;
  for (int i = 0; i < count; i++) x ^= data[i];
  return x;
}

void pack(const Reading& r, byte* out) {
  out[0] = START;
  out[1] = r.id;
  out[2] = highByte(r.tenths);      // big half first
  out[3] = lowByte(r.tenths);
  out[4] = r.humidity;
  out[5] = highByte(r.millivolts);
  out[6] = lowByte(r.millivolts);
  out[7] = checksum(out, 7);
}

bool unpack(const byte* in, Reading& r) {
  if (in[0] != START || checksum(in, 7) != in[7]) return false;
  r.id = in[1];
  r.tenths = (int)(in[2] << 8 | in[3]);
  r.humidity = in[4];
  r.millivolts = in[5] << 8 | in[6];
  return true;
}

void show(const byte* data) {
  for (int i = 0; i < SIZE; i++) {
    if (data[i] < 16) Serial.print("0");
    Serial.print(data[i], HEX);  Serial.print(" ");
  }
}

int received = 0, refused = 0, fooled = 0;

void receive(const byte* data, const Reading& sent) {
  Reading r;
  if (!unpack(data, r)) { refused++; return; }
  received++;
  if (r.id != sent.id || r.tenths != sent.tenths || r.humidity != sent.humidity || r.millivolts != sent.millivolts)
    fooled++;                       // damaged, and the checksum didn't notice
}

void setup() {
  Serial.begin(115200);
  Reading r = {7, -53, 81, 3712};   // -5.3 C, 81%, 3.712 V
  byte message[SIZE];
  pack(r, message);
  show(message);  Serial.println(" <- packed");

  Reading back;
  Serial.print(unpack(message, back) ? "Unpacked: " : "REFUSED: ");
  Serial.print(back.id);  Serial.print(", ");
  Serial.print(back.tenths / 10.0, 1);  Serial.print(" C, ");
  Serial.print(back.humidity);  Serial.print("%, ");
  Serial.print(back.millivolts);  Serial.println(" mV");

  for (int bits = 0; bits < 3; bits++) {          // flip 0, 1 or 2 bits in every message
    received = refused = fooled = 0;
    for (int i = 0; i < 1000; i++) {
      byte noisy[SIZE];
      memcpy(noisy, message, SIZE);
      int first = random(SIZE * 8), second = first;
      while (second == first) second = random(SIZE * 8);
      if (bits > 0) noisy[first / 8] ^= 1 << (first % 8);
      if (bits > 1) noisy[second / 8] ^= 1 << (second % 8);
      receive(noisy, r);
    }
    Serial.print(bits);          Serial.print(" bits flipped: ");
    Serial.print(received);      Serial.print(" accepted, ");
    Serial.print(refused);       Serial.print(" refused, ");
    Serial.print(fooled);        Serial.println(" wrong ones got through");
  }
}

void loop() { }
