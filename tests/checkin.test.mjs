// The "are you OK?" check-in: silence or a lost link must never look like "I'm OK".
// Compiles the real sketch against a pretend Arduino and plays both jewels. Needs g++ (skipped without it).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const here = path.dirname(new URL(import.meta.url).pathname);
const sketch = path.resolve(here, "../tools/exact/code/b/status-checkin.ino");
const noGpp = spawnSync("g++", ["--version"]).status !== 0;

test("check-in jewels: answers, silence and lost links", { skip: noGpp && "g++ isn't installed" }, () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "checkin-"));
  try {
    for (const h of ["WiFi.h", "esp_now.h", "Adafruit_NeoPixel.h"]) fs.writeFileSync(path.join(dir, h), "");
    const exe = path.join(dir, "scenarios");
    const c = spawnSync("g++", ["-std=c++17", "-O1", "-I", dir, `-DSKETCH="${sketch}"`, "-x", "c++", path.join(here, "checkin/scenarios.cpp"), "-o", exe], { encoding: "utf8" });
    assert.equal(c.status, 0, c.stderr);
    const r = spawnSync(exe, { encoding: "utf8" });
    assert.equal(r.status, 0, r.stdout);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
