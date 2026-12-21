# Level C4: Read a datasheet, drive a new chip. Bits and hex, registers over raw I2C, BCD, a shift register, your own driver.
from ct.common import L, Boss, join, led, buzzer, mpu, rtc

BAR_595 = ([('sr', 'wokwi-74hc595', {}, '74HC595 shift register'), ('bar', 'wokwi-led-bar-graph', {'color': 'lime'}, '10-segment LED bar (8 used)')],
           [('uno:2', 'sr:DS', 'green'), ('uno:3', 'sr:SHCP', 'yellow'), ('uno:4', 'sr:STCP', 'orange'), ('sr:OE', 'uno:GND.1', 'black'), ('sr:MR', 'uno:5V', 'red'),
            ('sr:VCC', 'uno:5V', 'red'), ('sr:GND', 'uno:GND.1', 'black')]
           + [(f'sr:Q{i}', f'bar:A{i + 1}', 'green') for i in range(8)] + [(f'bar:C{i + 1}', 'uno:GND.2', 'black') for i in range(8)])

REGMAP = '''<table class="ct-table"><tr><th>Register</th><th>Name</th><th>What it does</th></tr>
<tr><td>0x75</td><td>WHO_AM_I</td><td>Read only. Always 0x68 on a genuine MPU6050.</td></tr>
<tr><td>0x6B</td><td>PWR_MGMT_1</td><td>Bit 6 = SLEEP. Resets to 0x40: the chip <strong>starts asleep</strong>. Write 0x00 to wake it.</td></tr>
<tr><td>0x1C</td><td>ACCEL_CONFIG</td><td>Bits 4–3 = AFS_SEL range: 0 = ±2 g, 1 = ±4 g, 2 = ±8 g, 3 = ±16 g.</td></tr>
<tr><td>0x3B–0x40</td><td>ACCEL_XOUT_H … ACCEL_ZOUT_L</td><td>Six bytes: X high, X low, Y high, Y low, Z high, Z low. Each pair is a signed 16-bit number.</td></tr>
<tr><td>0x41–0x42</td><td>TEMP_OUT_H, TEMP_OUT_L</td><td>Signed 16-bit. °C = raw ÷ 340 + 36.53.</td></tr></table>
<p class="ct-small">Sensitivity: 16384 counts per g at ±2 g, 8192 at ±4 g, 4096 at ±8 g, 2048 at ±16 g. I²C address 0x68 (0x69 with AD0 high).</p>'''

LEVEL = dict(
    id='c4', title='C4 · Read a datasheet, drive a new chip', icon='📄',
    blurb='Talk to chips with no library at all: bits and hex, registers, multi-byte readings, BCD, shift registers, and finally your own driver. This is what "if I had the chip, I could program it" means.',
    lessons=[
L('c4-1', 'Bits, bytes and hex',
  idea='''<p>Chips are configured with <strong>bytes</strong>: 8 bits, each bit a separate on/off switch. Datasheets write bytes in <strong>hex</strong> (base 16): each hex digit is exactly 4 bits, so <code>0x6B</code> = <code>0110 1011</code>. Bits are numbered from 0 on the right.</p>
<p>Four moves you'll use constantly:</p>
<ul><li>Set bit n: <code>x |= (1 &lt;&lt; n);</code></li><li>Clear bit n: <code>x &amp;= ~(1 &lt;&lt; n);</code></li><li>Flip bit n: <code>x ^= (1 &lt;&lt; n);</code></li><li>Test bit n: <code>if (x &amp; (1 &lt;&lt; n))</code></li></ul>
<p><code>&lt;&lt;</code> shifts bits left: <code>1 &lt;&lt; 3</code> is <code>0000 1000</code>. The maths track's logic levels cover AND, OR and NOT; these are the same gates, done on 8 bits at once.</p>''',
  why='A register like "bits 4–3 set the range" is unreadable without this. With it, any configuration table in any datasheet becomes a few lines of code.',
  predict=('''byte x = 0b10100000;
x |= (1 << 1);
x &= ~(1 << 7);
Serial.println(x, BIN);''', 'What prints?', ['100010', '10100010', '00100010', '10000010'], 0,
     'Set bit 1: 1010 0010. Clear bit 7: 0010 0010. Serial.print drops leading zeros, so it shows 100010.'),
  sketch='''// Lesson C4-1: a settings byte, bit by bit
// Board: Arduino Uno

// Our pretend chip's CONFIG register:
// bit 7 = ENABLE, bit 6 = SLEEP, bits 4-3 = RANGE (0..3), bit 0 = LED
byte config = 0x40;            // like a real chip: starts asleep (bit 6 set)

void show(const char *label) {
  Serial.print(label);
  Serial.print(": 0x");
  if (config < 16) Serial.print("0");
  Serial.print(config, HEX);
  Serial.print("  ");
  for (int b = 7; b >= 0; b--) Serial.print((config >> b) & 1);   // all 8 bits, leading zeros too
  Serial.println();
}

void setup() {
  Serial.begin(9600);
  show("start");
  //@TODO clear the SLEEP bit (6) without touching any other bit
  config &= ~(1 << 6);
  //@END
  show("awake");
  //@TODO set ENABLE (bit 7) and LED (bit 0)
  config |= (1 << 7) | (1 << 0);
  //@END
  show("on");
  //@TODO put the value 2 into the RANGE bits 4-3: clear both, then OR in 2 shifted left by 3
  config = (config & ~(0b11 << 3)) | (2 << 3);
  //@END
  show("range 2");
  Serial.print("Range is ");
  Serial.println((config >> 3) & 0b11);   // read the field back out
}

void loop() {}''',
  circuit=([], []),
  explain=[('0x40', 'Hex 40 = 0100 0000: only bit 6 is set.'),
           ('(config >> b) & 1', 'Slide bit b down to position 0 and keep only that bit: 0 or 1.'),
           ('~(1 << 6)', 'Every bit set except bit 6. AND with it clears bit 6 and leaves the rest.'),
           ('(config & ~(0b11 << 3)) | (2 << 3)', 'Clear the two-bit field, then drop the new value into it. The standard "write a field" move.')],
  done='The monitor shows start 0x40 01000000, awake 0x00, on 0x81 10000001, range 2 0x91 10010001, and "Range is 2".',
  challenges=[dict(t='Set the RANGE field to {r} instead, and predict the hex value before you run it.', v=dict(r=[1, 3]), done='The printed hex matches your prediction.'),
              dict(t='Write a function setField(byte &reg, int shift, int width, int value) and use it for RANGE.', v={}, done='It gives the same results, and works for any field.'),
              dict(t='Count how many bits are set in the byte 0x{h}. Do it in your head first.', v=dict(h=['B6', '5A', 'F0', '3C']), done='Your loop and your head agree.')],
  bug=('''byte flags = 0;

void setup() {
  Serial.begin(9600);
  flags |= (1 << 2);
  flags |= (1 << 5);
  flags &= ~(1 << 2);
  Serial.println(flags, BIN);
}
void loop() {}''', 'flags &= ~(1 << 2);', 'flags &= (1 << 2);',
       'It should print 100000 (only bit 5 left), but prints 100.',
       'Without the ~, AND keeps ONLY bit 2 and wipes every other bit, including bit 5. To clear one bit, AND with everything EXCEPT that bit, which is what ~ makes.'),
  quiz=[('What is 0x0F in binary?', ['0000 1111', '1111 0000', '0000 1010', '0001 0101'], 0, 'F = 15 = 1111, and 0 = 0000.'),
        ('Which line sets bit 4 of x?', ['x |= (1 << 4);', 'x &= (1 << 4);', 'x = 4;', 'x ^= 4;'], 0, 'OR with a single 1 in position 4.'),
        ('A datasheet says "bits 2:1 = MODE". How do you read MODE from register r?', ['(r >> 1) & 0b11', 'r & 2', 'r >> 2', 'r & 0b110'], 0, 'Shift the field down to bit 0, then keep 2 bits.')],
  look='In the MPU6050 register map, find PWR_MGMT_1 (0x6B). Which bit is SLEEP, and what is the register\'s value after reset?'),

L('c4-2', 'Read a datasheet: who are you?',
  idea='''<p>For any new chip you need four facts from its datasheet: <strong>supply voltage</strong>, <strong>bus</strong> (I²C, SPI or UART), <strong>address</strong>, and the <strong>register map</strong>: a table of numbered boxes inside the chip that you read and write.</p>
<p>Most chips have an ID register so you can check you're talking to the right thing. On the MPU6050 it's <strong>WHO_AM_I</strong>, register 0x75, which always reads 0x68.</p>
<p>Reading a register over I²C is two steps: <strong>write</strong> the register number (the chip moves its pointer there), then <strong>request</strong> bytes back.</p>
<p>The register table for this level:</p>''' + REGMAP,
  why='Libraries don\'t exist for every chip, and when one misbehaves you need to see what it\'s really doing. This is the skill behind your SHT40 breakout and the ghost meter\'s compass.',
  predict=('''Wire.beginTransmission(0x68);
Wire.write(0x75);
Wire.endTransmission(false);
Wire.requestFrom(0x68, 1);
byte id = Wire.read();''', 'Talking to an MPU6050, what is id?', ['0x68', '0x75', '0', '104 and 117'], 0,
     'You asked register 0x75 (WHO_AM_I), and it always holds 0x68. (It\'s a coincidence that it matches the address.)'),
  sketch='''// Lesson C4-2: read a register with raw I2C, no library
// Board: Arduino Uno. MPU6050 on A4 (SDA), A5 (SCL).

#include <Wire.h>

const byte MPU = 0x68;          // I2C address (from the datasheet)
const byte WHO_AM_I = 0x75;     // register number (from the register map)

// Read one register. Returns -1 if the chip didn't answer.
int readReg(byte reg) {
  Wire.beginTransmission(MPU);
  Wire.write(reg);                          // "point at this register"
  if (Wire.endTransmission(false) != 0) return -1;   // false = keep the bus for the read
  //@TODO ask for 1 byte; if it arrives, return it, otherwise return -1
  if (Wire.requestFrom(MPU, (byte)1) != 1) return -1;
  return Wire.read();
  //@END
}

void setup() {
  Serial.begin(9600);
  Wire.begin();
  int id = readReg(WHO_AM_I);
  Serial.print("WHO_AM_I = 0x");
  Serial.println(id, HEX);
  //@TODO print "MPU6050 found" if id is 0x68, "no answer" if -1, otherwise "unexpected chip"
  if (id == 0x68) Serial.println("MPU6050 found");
  else if (id < 0) Serial.println("no answer");
  else Serial.println("unexpected chip");
  //@END
  Serial.print("PWR_MGMT_1 = 0x");
  Serial.println(readReg(0x6B), HEX);       // should be 0x40: asleep
}

void loop() {}''',
  circuit=mpu(),
  explain=[('Wire.write(reg);', 'The first byte you send to most I²C chips is a register number.'),
           ('Wire.endTransmission(false)', 'false means "don\'t let go of the bus": a repeated start, which many chips need between write and read.'),
           ('Wire.requestFrom(MPU, (byte)1)', 'Ask for 1 byte. It returns how many actually arrived.'),
           ('return -1;', 'A value a real register can never hold (0–255), so the caller can tell "failed" from "read 0".')],
  done='The monitor shows WHO_AM_I = 0x68, MPU6050 found, and PWR_MGMT_1 = 0x40 (the datasheet\'s reset value: asleep).',
  challenges=[dict(t='Change MPU to 0x{a} (a wrong address) and check your error message appears.', v=dict(a=['69', '3C', '50']), done='It prints "no answer", not a crash or a random number.'),
              dict(t='Dump registers 0x{s} to 0x{e} in a table of hex values.', v=dict(s=['3B', '6B'], e=['40', '75']), done='Each register prints with its number, and the values match the table where the datasheet gives them.'),
              dict(t='Read the temperature registers (0x41, 0x42) and print the raw 16-bit number.', v={}, done='You get a number. (It\'ll be odd until the next lesson wakes the chip.)')],
  bug=('''#include <Wire.h>

int readReg(byte reg) {
  Wire.beginTransmission(0x68);
  Wire.write(reg);
  Wire.endTransmission(false);
  Wire.requestFrom(0x68, 1);
  return Wire.read();
}

void setup() {
  Serial.begin(9600);
  Wire.begin();
  Serial.println(readReg(0x75), HEX);
}
void loop() {}''', '  Wire.write(reg);\n', '',
       'It prints a value, but not 0x68, and it changes depending on what was read last.',
       'Without writing the register number, the chip returns whatever its pointer happened to be on. Always point first, then read.'),
  quiz=[('What are the four facts to find first in a new chip\'s datasheet?', ['Supply voltage, bus, address, register map', 'Price, size, colour, pins', 'Speed, memory, cores, flash', 'Library, examples, forum, video'], 0, 'With those four you can say hello to almost any chip.'),
        ('Why check WHO_AM_I first?', ['It proves the wiring, address and bus all work', 'It wakes the chip', 'It\'s required by I²C', 'It sets the range'], 0, 'If it reads right, any later problem is in your register logic, not the wiring.'),
        ('What does endTransmission(false) do?', ['Keeps the bus for the read that follows (repeated start)', 'Cancels the write', 'Turns off I²C', 'Waits forever'], 0, 'The datasheet\'s I²C timing diagram shows this "repeated start".')],
  look='Open the MPU6050 register map and find a register this lesson didn\'t use. Write down what each of its bits does.'),

L('c4-3', 'Write registers, read big numbers',
  idea='''<p>Writing a register is one transmission: address, register number, value. To wake the MPU6050: write 0x00 to PWR_MGMT_1 (0x6B).</p>
<p>Measurements are bigger than one byte. Acceleration X is a <strong>signed 16-bit</strong> number split across two registers, high byte first (0x3B, 0x3C). Most chips let you read several registers in one go: point at the first and request 6 bytes to get X, Y and Z.</p>
<p>Stick the bytes back together: <code>int16_t x = (hi &lt;&lt; 8) | lo;</code>. Then <strong>scale</strong> with the datasheet's sensitivity: at ±2 g, 16384 counts = 1 g.</p>''',
  why='Every sensor works this way: temperature, pressure, distance, light. Wake it, configure it, read raw counts, scale them to real units.',
  predict=('''byte hi = 0xC0, lo = 0x00;
int16_t raw = (hi << 8) | lo;
Serial.println(raw / 16384.0);''', 'What prints?', ['-1.00', '3.00', '0.75', '49152'], 0,
     '0xC000 as a signed 16-bit number is -16384 (the top bit means negative). ÷ 16384 = -1.00 g: the sensor is upside down.'),
  sketch='''// Lesson C4-3: wake the MPU6050 and read acceleration, no library
// Board: Arduino Uno. MPU6050 on A4 (SDA), A5 (SCL).

#include <Wire.h>

const byte MPU = 0x68;

void writeReg(byte reg, byte value) {
  Wire.beginTransmission(MPU);
  Wire.write(reg);
  Wire.write(value);
  Wire.endTransmission();
}

void setup() {
  Serial.begin(9600);
  Wire.begin();
  //@TODO wake the chip: write 0x00 to PWR_MGMT_1 (0x6B)
  writeReg(0x6B, 0x00);
  //@END
}

void loop() {
  Wire.beginTransmission(MPU);
  Wire.write(0x3B);                         // start at ACCEL_XOUT_H
  Wire.endTransmission(false);
  Wire.requestFrom(MPU, (byte)6);           // X, Y and Z: 2 bytes each

  int16_t raw[3];
  for (int i = 0; i < 3; i++) {
    //@TODO read the high byte then the low byte, and join them into raw[i]
    byte hi = Wire.read();
    byte lo = Wire.read();
    raw[i] = (int16_t)((hi << 8) | lo);
    //@END
  }
  for (int i = 0; i < 3; i++) {
    Serial.print("XYZ"[i]);
    Serial.print(": ");
    //@TODO print the reading in g (16384 counts per g at the default ±2 g range)
    Serial.print(raw[i] / 16384.0, 2);
    //@END
    Serial.print(" g   ");
  }
  Serial.println();
  delay(200);
}''',
  circuit=mpu(),
  explain=[('Wire.write(reg); Wire.write(value);', 'Register number, then the new value: the usual way to write a register.'),
           ('Wire.requestFrom(MPU, (byte)6);', 'A burst read: the chip moves to the next register by itself after each byte.'),
           ('(int16_t)((hi << 8) | lo)', 'Put the high byte in the top 8 bits and the low byte in the bottom 8. int16_t makes the top bit mean "negative".'),
           ('"XYZ"[i]', 'Text is an array (lesson C0-6): this picks the letter X, Y or Z.')],
  done='X, Y and Z print in g. In Wokwi, the defaults read about 0, 0, 1 g; dragging the MPU6050\'s acceleration sliders changes them to match.',
  challenges=[dict(t='Switch to the ±{g} g range by writing ACCEL_CONFIG (0x1C), and change the scale factor to match.', v=dict(g=[4, 8]), done='Readings in g are the same as before, but the raw numbers are smaller.'),
              dict(t='Read the temperature (0x41, 0x42) and print it in °C using the datasheet formula.', v={}, done='It prints a sensible temperature, and Wokwi\'s temperature slider changes it.'),
              dict(t='Print the total acceleration √(x² + y² + z²). What is it when still?', v={}, done='About 1.00 g whichever way you tilt it: that\'s gravity.')],
  bug=('''#include <Wire.h>

void setup() {
  Serial.begin(9600);
  Wire.begin();
  Wire.beginTransmission(0x68);
  Wire.write(0x6B);
  Wire.write(0x00);
  Wire.endTransmission();
}

void loop() {
  Wire.beginTransmission(0x68);
  Wire.write(0x3B);
  Wire.endTransmission(false);
  Wire.requestFrom(0x68, 2);
  byte hi = Wire.read(), lo = Wire.read();
  int16_t x = (hi << 8) | lo;
  Serial.println(x / 16384.0);
  delay(200);
}''', 'int16_t x = (hi << 8) | lo;', 'int16_t x = (lo << 8) | hi;',
       'Tiny tilts make the reading leap about wildly, and it\'s never near 0 when flat.',
       'The bytes are joined the wrong way round, so the fine low byte is treated as the coarse high byte. The register map says which comes first: here, high (0x3B) then low (0x3C).'),
  quiz=[('At ±2 g, the raw reading is 8192. How many g is that?', ['0.5 g', '2 g', '8 g', '1 g'], 0, '8192 ÷ 16384 = 0.5.'),
        ('Why does the MPU6050 read all zeros until you write 0x00 to 0x6B?', ['It starts asleep', 'The range is wrong', 'I²C is off', 'It needs a library'], 0, 'PWR_MGMT_1 resets to 0x40: SLEEP set. Datasheets\' "reset value" column matters.'),
        ('What makes 0xFFFF mean -1 instead of 65535?', ['Storing it in a signed type like int16_t', 'Reading it twice', 'Dividing by 16384', 'Nothing, it\'s always 65535'], 0, 'Same bits, different meaning: two\'s complement.')],
  look='Search "two\'s complement explained". Work out by hand what 0xFFF0 is as a signed 16-bit number.'),

L('c4-4', 'BCD and a real-time clock',
  idea='''<p>A <strong>real-time clock</strong> (RTC) like the DS1307 keeps the time on a coin cell. Its register map is 7 bytes: seconds, minutes, hours, day of week, date, month, year.</p>
<p>The numbers are stored in <strong>BCD</strong> (binary-coded decimal): each 4 bits holds one decimal digit. 45 seconds is stored as <code>0x45</code>, not as 45 (which would be 0x2D). To decode: tens = top 4 bits, units = bottom 4: <code>(b &gt;&gt; 4) * 10 + (b &amp; 0x0F)</code>.</p>
<p>A classic datasheet trap: bit 7 of the seconds register is <strong>CH</strong>, "clock halt". If it's set, the clock doesn't run. Mask it off when reading, and clear it to start the clock.</p>''',
  why='Every chip has quirks like CH that only the datasheet tells you. Finding them is what turns "it doesn\'t work" into a two-minute fix.',
  predict=('''byte b = 0x59;
Serial.println((b >> 4) * 10 + (b & 0x0F));''', 'What prints?', ['59', '89', '0x59', '14'], 0,
     'Top 4 bits = 5, bottom 4 = 9: 5 × 10 + 9 = 59. As plain binary 0x59 would be 89; that\'s the mistake BCD decoding avoids.'),
  sketch='''// Lesson C4-4: read and set a DS1307 clock from its register map
// Board: Arduino Uno. DS1307 on A4 (SDA), A5 (SCL).

#include <Wire.h>

const byte RTC = 0x68;

byte bcdToDec(byte b) {
  //@TODO turn a BCD byte into a normal number
  return (b >> 4) * 10 + (b & 0x0F);
  //@END
}

byte decToBcd(byte d) {
  //@TODO turn a normal number (0..99) into BCD
  return ((d / 10) << 4) | (d % 10);
  //@END
}

void setTime(byte h, byte m, byte s) {
  Wire.beginTransmission(RTC);
  Wire.write(0x00);                 // start at the seconds register
  Wire.write(decToBcd(s) & 0x7F);   // bit 7 (CH) = 0, so the clock runs
  Wire.write(decToBcd(m));
  Wire.write(decToBcd(h));          // bit 6 = 0 means 24-hour mode
  Wire.endTransmission();
}

void setup() {
  Serial.begin(9600);
  Wire.begin();
  setTime(23, 59, 50);              // watch it roll over midnight
}

void loop() {
  Wire.beginTransmission(RTC);
  Wire.write(0x00);
  Wire.endTransmission(false);
  Wire.requestFrom(RTC, (byte)3);
  byte s = bcdToDec(Wire.read() & 0x7F);   // mask off CH
  byte m = bcdToDec(Wire.read());
  byte h = bcdToDec(Wire.read() & 0x3F);   // mask off the 12/24 bit
  char line[9];
  sprintf(line, "%02d:%02d:%02d", h, m, s);
  Serial.println(line);
  delay(1000);
}''',
  circuit=rtc(),
  explain=[('(b >> 4) * 10 + (b & 0x0F)', 'Tens digit from the top 4 bits, units from the bottom 4.'),
           ('decToBcd(s) & 0x7F', '0x7F = 0111 1111: makes sure bit 7 (clock halt) is 0.'),
           ('Wire.read() & 0x3F', 'Hours: bits 6 and 7 are flags, not part of the number. Mask them off before decoding.'),
           ('sprintf(line, "%02d:%02d:%02d", h, m, s);', 'Build text with each number as 2 digits with a leading zero: 09, not 9.')],
  done='The time prints from 23:59:50 and rolls over to 00:00:00 ten seconds later, then keeps counting.',
  challenges=[dict(t='Also read and set the date (registers 0x04–0x06) to {d}.', v=dict(d=['25/12/26', '01/01/27', '31/10/26']), done='The date prints in the same line and is right.'),
              dict(t='Start the clock at a random time and make an alarm: buzzer on pin 8 when the minutes reach {m}.', v=dict(m=[1, 5]), done='The alarm goes off at minute {m}.'),
              dict(t='Find the "square wave output" register in the DS1307 datasheet and make SQW tick once a second.', v={}, done='You found register 0x07 and the right value. (Wokwi may not show it, so explain it.)')],
  bug=('''#include <Wire.h>

byte bcdToDec(byte b) { return (b >> 4) * 10 + (b & 0x0F); }

void setup() { Serial.begin(9600); Wire.begin(); }

void loop() {
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission(false);
  Wire.requestFrom(0x68, 1);
  Serial.println(bcdToDec(Wire.read() & 0x7F));
  delay(1000);
}''', 'bcdToDec(Wire.read() & 0x7F)', 'bcdToDec(Wire.read())',
       'On a fresh real DS1307 the seconds show as 80 and never change.',
       'A new chip powers up with CH (bit 7) set: the clock is halted, and the set bit also gets decoded as 8 tens. Mask with 0x7F, and clear CH when you set the time.'),
  quiz=[('What is 37 in BCD?', ['0x37', '0x25', '37', '0x73'], 0, 'Each decimal digit gets its own 4 bits: 3 and 7.'),
        ('Your RTC reads correctly but never moves. First suspect?', ['The CH (clock halt) bit is set', 'Wrong address', 'BCD bug', 'The baud rate'], 0, 'A classic. Read the seconds register raw and look at bit 7.'),
        ('Why does the DS1307 share address 0x68 with the MPU6050 a problem?', ['They can\'t both be on one bus', 'It isn\'t', 'They\'d be faster', 'The RTC would reset'], 0, 'Move the MPU6050 to 0x69 with its AD0 pin (lesson C3-3).')],
  look='Find the DS1307\'s "Timekeeper Registers" table in its datasheet. Which register holds the year, and what range can it store?'),

L('c4-5', 'Shift registers: 8 outputs from 3 pins',
  idea='''<p>A <strong>74HC595</strong> shift register turns 3 pins into 8 outputs (and more if you chain them). You feed it bits one at a time:</p>
<ol><li>Put a bit on <strong>DS</strong> (data).</li><li>Pulse <strong>SHCP</strong> (shift clock) HIGH then LOW: the bit moves in, pushing the others along.</li><li>After 8 bits, pulse <strong>STCP</strong> (latch): all 8 outputs Q0–Q7 update at once.</li></ol>
<p>That's exactly the <strong>timing diagram</strong> on the datasheet. Doing it by hand with digitalWrite is called <strong>bit-banging</strong>; then you'll see Arduino's <code>shiftOut()</code> does the same.</p>
<p>Real LEDs on the outputs each need their own 220 Ω resistor. (Wokwi's LED bar doesn't, which keeps the diagram tidy.)</p>''',
  why='Running out of pins is a real problem on a XIAO. Shift registers drive LED bars, 7-segment displays and dozens of lights from three pins.',
  predict=('''// Sending the byte 0b00000101, most significant bit first, then latching.''', 'Which outputs are on?', ['Q0 and Q2', 'Q5 and Q7', 'Q0 to Q4', 'Only Q5'], 0,
     '0b00000101 has bits 0 and 2 set. Sent MSB first, bit 7 shifts all the way to Q7 and bit 0 ends at Q0.'),
  sketch='''// Lesson C4-5: bit-banging a 74HC595
// Board: Arduino Uno. DS = 2, SHCP = 3, STCP = 4. Outputs Q0..Q7 drive an LED bar.

const int DATA = 2, CLOCK = 3, LATCH = 4;

void sendByte(byte value) {
  for (int b = 7; b >= 0; b--) {          // most significant bit first
    //@TODO put bit b of value on DATA, then pulse CLOCK high and low
    digitalWrite(DATA, (value >> b) & 1);
    digitalWrite(CLOCK, HIGH);
    digitalWrite(CLOCK, LOW);
    //@END
  }
  //@TODO pulse LATCH so all 8 outputs change together
  digitalWrite(LATCH, HIGH);
  digitalWrite(LATCH, LOW);
  //@END
}

void setup() {
  pinMode(DATA, OUTPUT);
  pinMode(CLOCK, OUTPUT);
  pinMode(LATCH, OUTPUT);
}

void loop() {
  for (int i = 0; i < 8; i++) {            // a single light runs up the bar...
    sendByte(1 << i);
    delay(80);
  }
  for (int i = 0; i <= 8; i++) {           // ...then the bar fills up
    sendByte((1 << i) - 1);
    delay(80);
  }
}''',
  circuit=BAR_595,
  explain=[('(value >> b) & 1', 'Bit b of value, as 0 or 1 (lesson C4-1).'),
           ('CLOCK HIGH then LOW', 'The 595 takes the DS bit on the rising edge of SHCP. The datasheet\'s timing diagram shows it.'),
           ('LATCH HIGH then LOW', 'Copies the 8 shifted bits to the outputs at once, so you never see them sliding along.'),
           ('(1 << i) - 1', 'i ones in a row: 1 << 3 is 1000, minus 1 is 0111.')],
  done='A single light runs up the bar, then the bar fills from the bottom, over and over.',
  challenges=[dict(t='Replace your loop in sendByte with Arduino\'s shiftOut(DATA, CLOCK, MSBFIRST, value). Same result?', v={}, done='Identical pattern. Now you know what shiftOut does inside.'),
              dict(t='Make a knight-rider bounce using << and >> on one byte.', v={}, done='One light bounces end to end.'),
              dict(t='Show the knob on A0 as a level meter: 0 to 8 lights, like a VU meter.', v={}, done='Turning the knob fills and empties the bar.')],
  bug=('''const int DATA = 2, CLOCK = 3, LATCH = 4;

void sendByte(byte v) {
  for (int b = 7; b >= 0; b--) {
    digitalWrite(DATA, (v >> b) & 1);
    digitalWrite(CLOCK, HIGH);
    digitalWrite(CLOCK, LOW);
  }
  digitalWrite(LATCH, HIGH);
  digitalWrite(LATCH, LOW);
}

void setup() {
  pinMode(DATA, OUTPUT); pinMode(CLOCK, OUTPUT); pinMode(LATCH, OUTPUT);
  sendByte(0b00000001);
}
void loop() {}''', '  for (int b = 7; b >= 0; b--) {', '  for (int b = 0; b < 8; b++) {',
       'Sending 0b00000001 lights the TOP LED (Q7) instead of the bottom one.',
       'Sending the bits least-significant first reverses the order: bit 0 goes in first and gets pushed all the way to Q7. The order (MSB or LSB first) must match how you wired and think about the outputs.'),
  quiz=[('How many Uno pins does one 74HC595 need for 8 outputs?', ['3', '8', '1', '2'], 0, 'Data, clock and latch. Chain more 595s and it\'s still 3.'),
        ('What does the latch (STCP) pulse do?', ['Copies the shifted bits to the outputs all at once', 'Clears the chip', 'Shifts one bit', 'Turns outputs off'], 0, 'Without it the outputs never change.'),
        ('Bit-banging means…', ['Making a protocol\'s signals yourself with digitalWrite', 'A hardware bug', 'Sending random bits', 'Using SPI'], 0, 'The 595 is actually SPI-compatible: SPI.transfer() would do the same, in hardware, faster.')],
  look='Find the timing diagram in the 74HC595 datasheet. Which pin do you pull LOW to clear every output at once, and what is it called?'),

L('c4-6', 'Write your own driver',
  idea='''<p>A <strong>driver</strong> is a small set of functions that hides a chip's registers behind names that make sense: <code>rtcBegin()</code>, <code>rtcRead(t)</code>. The rest of your sketch never sees a register number again.</p>
<p>A good driver:</p>
<ul><li>checks the chip is really there, and says so (returns <code>true</code>/<code>false</code>),</li><li>puts the chip into a known state (wake it, clear CH),</li><li>returns readings in real units in a <code>struct</code>,</li><li>never hangs if the chip disappears: it checks how many bytes arrived.</li></ul>
<p>A <code>struct</code> groups related values: <code>struct Time { byte h, m, s; };</code> then <code>t.h</code>, <code>t.m</code>, <code>t.s</code>.</p>''',
  why='This is how every library you\'ve used was made. Once you can write one, a chip with no library is just an afternoon\'s work.',
  predict=('''struct Time { byte h, m, s; };
Time t = {9, 5, 0};
t.m += 60;''', 'What is t.m now?', ['65', '5 (it wraps at 60)', '0', '9'], 0,
     'A struct is just named boxes; nothing knows minutes stop at 59. Keeping values valid is the driver\'s job.'),
  sketch='''// Lesson C4-6: a tiny DS1307 driver, then a sketch that only uses the driver
// Board: Arduino Uno. DS1307 on A4 (SDA), A5 (SCL).

#include <Wire.h>

// ---------- driver ----------
const byte RTC_ADDR = 0x68;
struct Time { byte h, m, s; };

byte bcd2dec(byte b) { return (b >> 4) * 10 + (b & 0x0F); }
byte dec2bcd(byte d) { return ((d / 10) << 4) | (d % 10); }

// Is the clock there? Also make sure it's running (CH = 0).
bool rtcBegin() {
  Wire.begin();
  Wire.beginTransmission(RTC_ADDR);
  if (Wire.endTransmission() != 0) return false;           // nobody home
  Wire.beginTransmission(RTC_ADDR);
  Wire.write(0x00);
  Wire.endTransmission(false);
  if (Wire.requestFrom(RTC_ADDR, (byte)1) != 1) return false;
  byte sec = Wire.read();
  if (sec & 0x80) {                                         // halted: clear CH, keep the seconds
    Wire.beginTransmission(RTC_ADDR);
    Wire.write(0x00);
    Wire.write(sec & 0x7F);
    Wire.endTransmission();
  }
  return true;
}

// Read the time into t. Returns false if the chip didn't answer properly.
bool rtcRead(Time &t) {
  Wire.beginTransmission(RTC_ADDR);
  Wire.write(0x00);
  if (Wire.endTransmission(false) != 0) return false;
  //@TODO request 3 bytes; if fewer arrive return false; otherwise decode s, m, h into t (mask the flag bits) and return true
  if (Wire.requestFrom(RTC_ADDR, (byte)3) != 3) return false;
  t.s = bcd2dec(Wire.read() & 0x7F);
  t.m = bcd2dec(Wire.read());
  t.h = bcd2dec(Wire.read() & 0x3F);
  return true;
  //@END
}

// ---------- the sketch: no register numbers below this line ----------
void setup() {
  Serial.begin(9600);
  if (!rtcBegin()) {
    Serial.println("No clock found");
    while (true) {}
  }
}

void loop() {
  Time now;
  if (rtcRead(now)) {
    Serial.print(now.h); Serial.print(":");
    if (now.m < 10) Serial.print("0");
    Serial.print(now.m); Serial.print(":");
    if (now.s < 10) Serial.print("0");
    Serial.println(now.s);
  } else {
    Serial.println("read failed");
  }
  delay(1000);
}''',
  circuit=rtc(),
  explain=[('struct Time { byte h, m, s; };', 'A new type that holds three bytes with names. Time now; makes one.'),
           ('bool rtcRead(Time &t)', 'The & means "work on the caller\'s Time, not a copy", so the function can fill it in.'),
           ('if (Wire.requestFrom(...) != 3) return false;', 'Never read bytes that didn\'t arrive: report the failure instead.'),
           ('// no register numbers below this line', 'The point of a driver. In level C6 you\'ll move the driver into its own file.')],
  done='The time prints once a second from the clock. Delete the RTC\'s SDA wire in diagram.json and run again: "No clock found" instead of rubbish or a hang.',
  challenges=[dict(t='Add rtcSet(const Time &t) to the driver, and use it to set {h}:00:00.', v=dict(h=[7, 18]), done='The sketch sets the time with one call and no register numbers.'),
              dict(t='Add the date to Time (day, month, year) and to rtcRead.', v={}, done='The date prints too, and the sketch part only changed its print lines.'),
              dict(t='Make rtcRead check the values are valid (s < 60, m < 60, h < 24) and return false if not.', v={}, done='A corrupted read can\'t give 25:61:99.')],
  bug=('''#include <Wire.h>
struct Time { byte h, m, s; };

bool rtcRead(Time &t) {
  Wire.beginTransmission(0x68);
  Wire.write(0x00);
  Wire.endTransmission(false);
  if (Wire.requestFrom(0x68, 3) != 3) return false;
  t.s = Wire.read() & 0x7F;
  t.m = Wire.read();
  t.h = Wire.read() & 0x3F;
  return true;
}

void setup() { Serial.begin(9600); Wire.begin(); }

void loop() {
  Time now = {0, 0, 0};
  if (rtcRead(now)) Serial.println(now.s);
  delay(1000);
}''', 'bool rtcRead(Time &t) {', 'bool rtcRead(Time t) {',
       'The clock is running, but the seconds always print 0.',
       'Without &, rtcRead fills in its own copy of Time and throws it away when it returns, so the caller\'s now stays 0. Pass by reference (Time &t) to fill in the caller\'s struct.'),
  quiz=[('What should a driver\'s begin() function return?', ['Whether the chip was found and set up', 'The temperature', 'Nothing', 'The address'], 0, 'So the sketch can say "No clock found" instead of printing nonsense.'),
        ('Why does the sketch part of a driver-based program contain no register numbers?', ['The driver hides them behind named functions', 'Registers aren\'t needed', 'It\'s faster', 'Wokwi forbids it'], 0, 'Swap the chip, rewrite the driver, and the sketch doesn\'t change.'),
        ('Time &t in a function\'s inputs means…', ['Use the caller\'s variable itself, not a copy', 'The address of the chip', 'A pointer to time', 'A constant'], 0, 'A reference. Add const (const Time &t) when the function only reads it.')],
  look='Open the source of a small Adafruit driver on GitHub (try Adafruit_SHT4x). Find its begin() and spot the same three jobs: check, set up, report.'),
    ],
    boss=Boss('spell-gloves', 'Boss build: Your own MPU6050 driver',
  brief='''<p>No library allowed. Using only this excerpt from the MPU6050 register map, write a driver and a tilt alarm.</p>''' + REGMAP + '''
<ul><li><code>imuBegin()</code>: check WHO_AM_I, wake the chip, set the ±4 g range. Return false if anything fails.</li>
<li><code>imuRead(Accel &amp;a)</code>: fill a struct with x, y and z in g, and the temperature in °C. Return false on a failed read.</li>
<li>The sketch: print tilt and temperature twice a second. Light the LED (pin 9) and sound the buzzer (pin 8) when tilted more than 30° from flat.</li>
<li>No register numbers in the sketch part: only in the driver.</li></ul>''',
  hints=['Write the range: ACCEL_CONFIG = 1 << 3 (AFS_SEL = 1). Then divide by 8192, not 16384.', 'Read 8 bytes from 0x3B in one go: X, Y, Z, then the temperature comes right after.', 'Tilt from flat: acos(z ÷ total) × 180 ÷ π, where total = √(x² + y² + z²).'],
  circuit=join(mpu(), led('alarm', 9, 'red'), buzzer('bz', 8)),
  starter='''// Boss C4: your own MPU6050 driver. MPU6050 on A4/A5, alarm LED 9, buzzer 8.
// Board: Arduino Uno. No MPU6050 library allowed: only Wire.

#include <Wire.h>

// ---------- driver ----------
const byte MPU = 0x68;
struct Accel { float x, y, z, tempC; };

// TODO: imuBegin() and imuRead(Accel &a), using the register table in the brief

// ---------- the sketch (no register numbers below here) ----------
const int ALARM_LED = 9, BUZZER = 8;

void setup() {
  Serial.begin(9600);
  pinMode(ALARM_LED, OUTPUT);
  // TODO: start the driver, stop with a message if it fails
}

void loop() {
  // TODO: read, work out the tilt, print, sound the alarm past 30 degrees
}''',
  solution='''// Board: Arduino Uno
#include <Wire.h>
const byte MPU = 0x68;
struct Accel { float x, y, z, tempC; };
bool writeReg(byte r, byte v) { Wire.beginTransmission(MPU); Wire.write(r); Wire.write(v); return Wire.endTransmission() == 0; }
int readReg(byte r) { Wire.beginTransmission(MPU); Wire.write(r); if (Wire.endTransmission(false) != 0) return -1; if (Wire.requestFrom(MPU, (byte)1) != 1) return -1; return Wire.read(); }
bool imuBegin() { Wire.begin(); if (readReg(0x75) != 0x68) return false; return writeReg(0x6B, 0x00) && writeReg(0x1C, 1 << 3); }
bool imuRead(Accel &a) {
  Wire.beginTransmission(MPU); Wire.write(0x3B); if (Wire.endTransmission(false) != 0) return false;
  if (Wire.requestFrom(MPU, (byte)8) != 8) return false;
  int16_t v[4];
  for (int i = 0; i < 4; i++) { byte hi = Wire.read(), lo = Wire.read(); v[i] = (int16_t)((hi << 8) | lo); }
  a.x = v[0] / 8192.0; a.y = v[1] / 8192.0; a.z = v[2] / 8192.0; a.tempC = v[3] / 340.0 + 36.53;
  return true;
}
const int ALARM_LED = 9, BUZZER = 8;
void setup() { Serial.begin(9600); pinMode(ALARM_LED, OUTPUT); if (!imuBegin()) { Serial.println("MPU6050 not found"); while (true) {} } }
void loop() {
  Accel a;
  if (!imuRead(a)) { Serial.println("read failed"); delay(500); return; }
  float total = sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
  float tilt = total > 0.1 ? acos(constrain(a.z / total, -1.0, 1.0)) * 180.0 / PI : 0;
  Serial.print("tilt "); Serial.print(tilt, 1); Serial.print("  temp "); Serial.println(a.tempC, 1);
  bool alarm = tilt > 30;
  digitalWrite(ALARM_LED, alarm);
  if (alarm) tone(BUZZER, 1200); else noTone(BUZZER);
  delay(500);
}''',
  done='Flat, it prints a tilt near 0° and a sensible temperature. Drag the MPU6050\'s X or Y acceleration in Wokwi past about 30° worth and the LED and buzzer come on; back to flat, they stop. Change the address to 0x69 in your driver and it reports "not found" instead of hanging.',
  real='The spell gloves read this same chip to recognise gestures. Your driver now does the job of the library they use.'),
)
