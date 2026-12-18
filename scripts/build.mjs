import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "esbuild";
import { composeGame } from "./compose.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(root, "dist");
const outputPath = join(distDir, "index.html");
const tempPath = join(distDir, "index.html.tmp");

const sha256 = (value) => createHash("sha256").update(value).digest("hex");
const scriptPattern =
  /<script(?![^>]*type=["']application\/json["'])[^>]*>([\s\S]*?)<\/script>/gi;

function inspectHtml(html, bytes) {
  assert.ok(bytes > 0, "output is empty");
  assert.match(html.trimStart(), /^<!doctype html>/i, "missing doctype");
  assert.match(html.trimEnd(), /<\/html>$/i, "missing closing html tag");
  assert.match(html, /<head>[\s\S]*<\/head>/i, "missing head element");
  assert.match(html, /<body\b[\s\S]*<\/body>/i, "missing body element");
  assert.match(
    html,
    /<title>[^<]*Beyond Dimensions[^<]*<\/title>/i,
    "missing game title",
  );
  assert.equal(
    (html.match(/<style\b/gi) || []).length,
    1,
    "expected exactly one inline style block",
  );

  const scripts = [...html.matchAll(scriptPattern)];
  assert.ok(scripts.length >= 2, "expected at least two inline game scripts");

  const copy = html.match(
    /<script[^>]*id=["']dimension-copy["'][^>]*>([\s\S]*?)<\/script>/i,
  );
  assert.ok(copy, "missing dimension-copy JSON");
  const messages = JSON.parse(copy[1]);
  assert.deepEqual(
    Object.keys(messages).sort(),
    ["en", "zh-CN"],
    "unexpected copy locales",
  );
  assert.equal(
    Object.keys(messages.en).length,
    Object.keys(messages["zh-CN"]).length,
    "bilingual copy key counts differ",
  );

  for (const marker of [
    "Meadow",
    "Woodland",
    "Observatory",
    "Mistwater",
    "beyond-dimensions-v1",
    "meadow-run-theme",
  ]) {
    assert.ok(html.includes(marker), "missing preserved marker: " + marker);
  }

  return {
    inlineScripts: scripts.length,
    locales: Object.keys(messages),
    copyKeys: Object.keys(messages.en).length,
  };
}

async function main() {
  const sourceHtml = await composeGame();
  const source = Buffer.from(sourceHtml);
  const sourceSha = sha256(source);
  const sourceChecks = inspectHtml(sourceHtml, source.byteLength);

  const scripts = [...sourceHtml.matchAll(scriptPattern)];
  for (const [index, [, code]] of scripts.entries()) {
    try {
      await transform(code, { loader: "js", target: "es2020" });
    } catch (error) {
      throw new Error(
        "inline script " + (index + 1) + " failed to parse: " + error.message,
      );
    }
  }

  await mkdir(distDir, { recursive: true });
  await writeFile(tempPath, source);

  const output = await readFile(tempPath);
  assert.equal(
    output.byteLength,
    source.byteLength,
    "temporary output size differs from source",
  );
  assert.equal(
    sha256(output),
    sourceSha,
    "temporary output SHA-256 differs from source",
  );
  inspectHtml(output.toString("utf8"), output.byteLength);

  await rm(outputPath, { force: true });
  await rename(tempPath, outputPath);

  const final = await readFile(outputPath);
  assert.equal(
    final.byteLength,
    source.byteLength,
    "final output size differs from source",
  );
  assert.equal(
    sha256(final),
    sourceSha,
    "final output SHA-256 differs from source",
  );

  console.log(
    JSON.stringify(
      {
        status: "pass",
        mode: "composed",
        source: ["legacy/index.html", "src/runtime.js", "src/bridge.js"],
        output: "dist/index.html",
        bytes: final.byteLength,
        sha256: sha256(final),
        inlineScripts: sourceChecks.inlineScripts,
        locales: sourceChecks.locales,
        copyKeys: sourceChecks.copyKeys,
      },
      null,
      2,
    ),
  );
}

try {
  await main();
} catch (error) {
  await rm(tempPath, { force: true }).catch(() => {});
  console.error(
    "build failed: " + (error instanceof Error ? error.message : String(error)),
  );
  process.exitCode = 1;
}
