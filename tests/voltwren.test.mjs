// "Open in Voltwren": the files must be what Voltwren accepts. Run: node --test tests/
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const ctx = vm.createContext({ Blob, TextEncoder, console });
ctx.window = ctx;
for (const f of ["data/code-track.js", "assets/code-track-core.js"]) vm.runInContext(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), ctx, { filename: f });
const all = ctx.CODE_TRACK.levels.flatMap((lv) => [...lv.lessons, lv.boss].map((x) => ({ lv, x }))).filter(({ x }) => x.vw);

// Reads the list at the end of the zip, as real unzip programs do.
async function unzip(blob) {
  const b = Buffer.from(await blob.arrayBuffer()), out = {};
  const end = b.length - 22;
  assert.equal(b.readUInt32LE(end), 0x06054b50);
  let at = b.readUInt32LE(end + 16);
  for (let n = b.readUInt16LE(end + 10); n; n--) {
    assert.equal(b.readUInt32LE(at), 0x02014b50);
    const size = b.readUInt32LE(at + 24), len = b.readUInt16LE(at + 28), from = b.readUInt32LE(at + 42), name = b.toString("utf8", at + 46, at + 46 + len);
    assert.equal(b.readUInt32LE(from), 0x04034b50);
    assert.equal(b.toString("utf8", from + 30, from + 30 + len), name);
    const data = b.subarray(from + 30 + len, from + 30 + len + size);
    out[name] = data.toString("utf8");
    at += 46 + len;
  }
  assert.equal(at, end);
  return out;
}

test("most lessons open in Voltwren", () => assert.ok(all.length >= 56, String(all.length)));

test("every file holds a project Voltwren accepts", async () => {
  const pins = { uno: /^(\d|1[0-3]|A[0-5])$/, xiao: /^D(\d|10)$/ };
  const kinds = ["led", "button", "dial", "buzzer", "servo", "strip", "oled", "motion"];
  for (const { lv, x } of all) {
    const f = await unzip(ctx.CTCore.voltwrenFile(lv, x));
    assert.deepEqual(Object.keys(f), ["voltwren.json", "wiring.json", "src/main.ino"]);
    const meta = JSON.parse(f["voltwren.json"]);
    assert.deepEqual(Object.keys(meta), ["name", "board", "lang", "libs", "maybePatent", "lesson"], "Voltwren refuses any other setting");
    assert.ok(meta.name && meta.name.length <= 60 && pins[meta.board], meta.name);
    for (const l of meta.libs) assert.match(l, /^[\w-]+\/[\w .-]+@\d+\.\d+\.\d+$/);
    for (const p of JSON.parse(f["wiring.json"]).parts) {
      assert.ok(kinds.includes(p.kind) && p.name && p.name.length <= 40, `${meta.name}: ${p.kind} ${p.name}`);
      for (const pin of Object.values(p.pins)) assert.match(pin, pins[meta.board], `${meta.name}: ${p.name}`);
    }
    assert.match(f["src/main.ino"], /void loop\(\)/);
    assert.equal(f["src/main.ino"].trim(), x.starter.trim());
  }
});
