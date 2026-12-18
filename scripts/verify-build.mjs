import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { composeGame } from "./compose.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const distPath = join(root, "dist", "index.html");
const sha256 = (value) => createHash("sha256").update(value).digest("hex");

function inspectHtml(html, bytes) {
  assert.ok(bytes > 0, "dist/index.html is empty");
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

  const scripts = [
    ...html.matchAll(
      /<script(?![^>]*type=["']application\/json["'])[^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ];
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

function inspectOfflineResources(html) {
  const forbidden = [
    [/<script\b[^>]*\bsrc\s*=/i, "external script"],
    [
      /<link\b[^>]*\brel\s*=\s*["']?(?:stylesheet|preload|modulepreload|prefetch)\b/i,
      "external stylesheet or preload",
    ],
    [
      /<(?:img|audio|video|source|iframe)\b[^>]*\bsrc\s*=/i,
      "external media or frame",
    ],
    [/<(?:img|source)\b[^>]*\bsrcset\s*=/i, "external responsive image"],
    [/@import/i, "CSS @import"],
    [/\bfetch\s*\(/, "runtime fetch"],
    [/XMLHttpRequest/, "XMLHttpRequest"],
    [/<script\b[^>]*type\s*=\s*["']module["']/i, "ES module script"],
    [/\bimport\s*\(/, "dynamic import"],
    [/url\(\s*["']?https?:/i, "external CSS URL"],
  ];

  for (const [pattern, label] of forbidden) {
    assert.ok(!pattern.test(html), "dist/index.html must not contain " + label);
  }

  return forbidden.length;
}

async function smokeRun() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 800 },
      locale: "zh-CN",
    });
    const errors = [];
    const external = [];

    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("request", (request) => {
      if (/^https?:/i.test(request.url())) external.push(request.url());
    });

    await page.goto(pathToFileURL(distPath).href + "?lang=zh-CN", {
      waitUntil: "load",
    });
    await page.evaluate(() =>
      Promise.all([Game.MeadowHero.verifySheets(), Game.Meadow.verifyArt()]),
    );
    const initial = await page.evaluate(() => ({
      title: document.title,
      chapter,
      mode,
    }));
    assert.match(initial.title, /Beyond Dimensions/);
    assert.equal(initial.chapter, "meadow");
    assert.equal(initial.mode, "ready");

    await page.locator("#action").click();
    await page.waitForFunction(() => mode === "playing", null, {
      polling: 50,
      timeout: 5000,
    });
    const started = await page.evaluate(() => ({ chapter, mode }));
    assert.equal(started.chapter, "meadow");
    assert.equal(started.mode, "playing");

    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => resolve())),
    );
    assert.deepEqual(errors, [], "page errors during offline smoke test");
    assert.deepEqual(
      external,
      [],
      "external runtime requests during offline smoke test",
    );

    return {
      title: initial.title,
      chapter: started.chapter,
      mode: started.mode,
      externalRequests: external.length,
      pageErrors: errors.length,
    };
  } finally {
    await browser.close();
  }
}

async function main() {
  const info = await stat(distPath).catch(() => null);
  assert.ok(
    info?.isFile(),
    "dist/index.html is missing; run npm run build first",
  );

  const [dist, source] = await Promise.all([readFile(distPath), composeGame()]);
  assert.equal(
    dist.byteLength,
    Buffer.byteLength(source),
    "dist/index.html size differs from the composed game",
  );
  assert.equal(
    sha256(dist),
    sha256(source),
    "dist/index.html SHA-256 differs from the composed game",
  );

  const html = dist.toString("utf8");
  const integrity = inspectHtml(html, dist.byteLength);
  const forbiddenCount = inspectOfflineResources(html);
  const smoke = await smokeRun();

  console.log(
    JSON.stringify(
      {
        status: "pass",
        bytes: dist.byteLength,
        sha256: sha256(dist),
        checks: [
          "dist/index.html exists",
          "SHA-256 matches the composed game",
          "size matches the composed game",
          "HTML structure and content complete",
          "all Meadow sheets decoded with expected dimensions",
          "no external runtime dependencies (" + forbiddenCount + " patterns)",
          "standalone file:// smoke test",
        ],
        integrity,
        smoke,
      },
      null,
      2,
    ),
  );
}

try {
  await main();
} catch (error) {
  console.error(
    "verify failed: " +
      (error instanceof Error ? error.message : String(error)),
  );
  process.exitCode = 1;
}
