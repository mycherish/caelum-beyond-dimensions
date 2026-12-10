import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distPath = join(root, "dist", "index.html");
const legacyPath = join(root, "legacy", "index.html");
const sha256 = (value) => createHash("sha256").update(value).digest("hex");

const html = await readFile(distPath);
const text = html.toString("utf8");
const legacy = await readFile(legacyPath);

assert.equal(
  sha256(html),
  sha256(legacy),
  "Phase 1 baseline build must stay byte-identical to legacy/index.html",
);
assert.ok(html.byteLength <= 220 * 1024, "dist/index.html exceeds the 220 KB budget");

const forbidden = [
  [/<script\b[^>]*\bsrc\s*=/i, "external script"],
  [/<link\b[^>]*\brel\s*=\s*["']?stylesheet/i, "external stylesheet"],
  [/<(?:img|audio|video|source)\b[^>]*\bsrc\s*=/i, "external media"],
  [/@import/i, "CSS @import"],
  [/\bfetch\s*\(/, "runtime fetch"],
  [/XMLHttpRequest/, "XMLHttpRequest"],
  [/<script\b[^>]*type\s*=\s*["']module["']/i, "ES module script"],
];

for (const [pattern, label] of forbidden) {
  assert.ok(!pattern.test(text), `dist/index.html must not contain ${label}`);
}

for (const marker of [
  "Meadow",
  "Woodland",
  "Observatory",
  "Mistwater",
  "beyond-dimensions-v1",
  "meadow-run-theme",
  "dimension-copy",
]) {
  assert.ok(text.includes(marker), `missing preserved marker: ${marker}`);
}

const copy = text.match(
  /<script[^>]*id=["']dimension-copy["'][^>]*>([\s\S]*?)<\/script>/,
);
assert.ok(copy, "inline dimension-copy JSON is missing");
const messages = JSON.parse(copy[1]);
assert.deepEqual(Object.keys(messages).sort(), ["en", "zh-CN"]);
assert.equal(Object.keys(messages.en).length, Object.keys(messages["zh-CN"]).length);

console.log(
  JSON.stringify(
    {
      status: "pass",
      bytes: html.byteLength,
      sha256: sha256(html),
      checks: [
        "byte-identical baseline",
        "no external runtime resources",
        "four chapters and save markers present",
        "bilingual inline copy parses",
        "size budget",
      ],
    },
    null,
    2,
  ),
);
