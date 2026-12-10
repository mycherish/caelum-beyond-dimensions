import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = join(root, "legacy", "index.html");
const distDir = join(root, "dist");
const outputPath = join(distDir, "index.html");

const html = await readFile(sourcePath, "utf8");
const inlineScripts = [
  ...html.matchAll(
    /<script(?![^>]*type=["']application\/json["'])[^>]*>([\s\S]*?)<\/script>/gi,
  ),
];

if (inlineScripts.length === 0) {
  throw new Error("No inline game scripts found in legacy/index.html");
}

// Phase 1 parses every inline script with esbuild but keeps the file byte-for-byte
// identical. Phase 3 replaces this copy step with the module bundle.
for (const [, source] of inlineScripts) {
  await transform(source, { loader: "js", target: "es2020" });
}

await mkdir(distDir, { recursive: true });
await copyFile(sourcePath, outputPath);

const output = await readFile(outputPath);
const sha256 = createHash("sha256").update(output).digest("hex");

console.log(
  JSON.stringify(
    {
      mode: "baseline",
      source: "legacy/index.html",
      output: "dist/index.html",
      bytes: output.byteLength,
      sha256,
    },
    null,
    2,
  ),
);
