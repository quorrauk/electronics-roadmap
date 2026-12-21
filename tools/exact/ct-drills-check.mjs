// Checks every "What does this print?" drill generator (assets/code-drills.js) against a real compiler:
// makes N random questions per generator, compiles them all into one C++ program with a tiny Arduino Serial stand-in,
// runs it and compares the printed output with the answer the generator gives. Needs g++.
// Run: node tools/exact/ct-drills-check.mjs [N]
import fs from "node:fs"; import vm from "node:vm"; import { execFileSync } from "node:child_process"; import os from "node:os"; import path from "node:path";
const N = +(process.argv[2] || 40);
const ctx = { window: {}, Math }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL("../../assets/code-drills.js", import.meta.url), "utf8"), ctx);
const D = ctx.window.CTDrills, qs = [];
for (const g of D.GENS) for (let i = 0; i < N; i++) qs.push(D.make(g));
const shim = `#include <cstdio>
#include <cstdint>
#include <cmath>
typedef uint8_t byte;
enum { DEC = 10, HEX = 16, BIN = 2 };
#define constrain(x, lo, hi) ((x) < (lo) ? (lo) : ((x) > (hi) ? (hi) : (x)))
long map(long x, long a, long b, long c, long d) { return (x - a) * (d - c) / (b - a) + c; }
struct S {
  void begin(long) {}
  void num(unsigned long n, int base) { char buf[40]; int i = 0; if (!n) buf[i++] = '0'; while (n) { int r = n % base; buf[i++] = r < 10 ? '0' + r : 'A' + r - 10; n /= base; } while (i) putchar(buf[--i]); }
  void print(long n, int base = DEC) { if (base == DEC && n < 0) { putchar('-'); n = -n; } num(base == DEC ? (unsigned long)n : (unsigned long)(uint32_t)n, base); }
  void print(int n, int base = DEC) { print((long)n, base); }
  void print(unsigned long n, int base = DEC) { num((uint32_t)n, base); }
  void print(unsigned int n, int base = DEC) { num(n, base); }
  void print(byte n, int base = DEC) { num(n, base); }
  void print(double x, int digits = 2) { if (x < 0) { putchar('-'); x = -x; } double r = 0.5; for (int i = 0; i < digits; i++) r /= 10; x += r; unsigned long ip = (unsigned long)x; num(ip, 10); double rem = x - ip; if (digits) putchar('.'); while (digits-- > 0) { rem *= 10; int t = (int)rem; putchar('0' + t); rem -= t; } }
  void print(const char* s) { fputs(s, stdout); }
  template <class T> void println(T x) { print(x); putchar('\\n'); }
  template <class T> void println(T x, int b) { print(x, b); putchar('\\n'); }
  void println() { putchar('\\n'); }
} Serial;
`;
let src = shim;
qs.forEach((q, i) => {
  src += `namespace q${i} {\n${q.code}\n}\n`;
});
src += `int main() {\n${qs.map((_, i) => `  puts("@@${i}"); q${i}::setup();`).join("\n")}\n}\n`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "drills-"));
fs.writeFileSync(path.join(dir, "d.cpp"), src);
execFileSync("g++", ["-std=c++17", "-w", "-o", path.join(dir, "d"), path.join(dir, "d.cpp")], { stdio: "inherit" });
const out = execFileSync(path.join(dir, "d"), { encoding: "utf8" }).split(/^@@\d+\n/m).slice(1);
let bad = 0;
qs.forEach((q, i) => {
  const got = out[i].trim().split("\n").join(" ");
  // check() is what the app uses to mark an answer, so the compiled output must pass it
  if (!D.check(q, got)) { bad++; if (bad < 10) console.log(`✘ ${q.id}: expected "${q.answer}", compiled code printed "${got}"\n${q.code}\n`); }
});
console.log(`${qs.length - bad}/${qs.length} drill answers match the compiled code (${D.GENS.length} generators × ${N}).`);
process.exit(bad ? 1 : 0);
