import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (path) => readFile(new URL("../" + path, import.meta.url), "utf8");

function mergeMessages(original, controls) {
  const messages = JSON.parse(original);
  assert.deepEqual(Object.keys(controls).sort(), Object.keys(messages).sort());
  for (const locale of Object.keys(messages)) {
    assert.deepEqual(
      Object.keys(controls[locale]).sort(),
      Object.keys(controls.en).sort(),
    );
    for (const [key, value] of Object.entries(controls[locale])) {
      assert.ok(
        !Object.hasOwn(messages[locale], key),
        "duplicate message: " + key,
      );
      messages[locale][key] = value;
    }
  }
  return JSON.stringify(messages, null, 2).replaceAll("<", "\\u003c");
}

// Retain the original chapters and engine until each has a module of its own.
export async function composeGame() {
  const [snapshot, checksums, bridge, markup, styles, controls, meadowStyles] =
    await Promise.all([
      read("legacy/index.html"),
      read("legacy/SHA256SUMS"),
      read("src/bridge.js"),
      read("src/ui/game.html"),
      read("src/ui/pause.css"),
      read("src/copy/controls.json"),
      read("src/ui/meadow.css"),
    ]);
  assert.equal(
    createHash("sha256").update(snapshot).digest("hex"),
    checksums.split(/\s+/)[0],
    "legacy baseline changed",
  );
  const bundle = await build({
    absWorkingDir: root,
    entryPoints: ["src/runtime.js"],
    bundle: true,
    write: false,
    format: "iife",
    globalName: "Game",
    target: "es2020",
    loader: { ".webp": "dataurl" },
  });
  let html = snapshot;
  function position(anchor) {
    const index = html.indexOf(anchor);
    assert.ok(
      index >= 0 && index === html.lastIndexOf(anchor),
      "expected one integration point: " + anchor,
    );
    return index;
  }
  function replaceOnce(anchor, value) {
    position(anchor);
    html = html.replace(anchor, () => value);
  }
  function replaceSection(start, end, value = "") {
    const left = position(start),
      right = position(end);
    assert.ok(left < right, "invalid section: " + start);
    html = html.slice(0, left) + value + html.slice(right);
  }

  const copy = html.match(
    /<script type="application\/json" id="dimension-copy">([\s\S]+?)<\/script>/,
  );
  assert.ok(copy, "missing game messages");
  replaceOnce(
    copy[1],
    "\n" + mergeMessages(copy[1], JSON.parse(controls)) + "\n",
  );
  replaceSection("<main>", '<script type="application/json"', markup);
  replaceOnce("</style>", styles + meadowStyles + "\n</style>");
  replaceOnce(
    'content:"请将手机旋转为横屏，获得更好的游戏体验"',
    "content:attr(data-rotate)",
  );

  replaceOnce(
    'checkpoint.write();\n    showToast(word("bridgeSaved"), 2100);',
    'checkpoint.write("bridgeSaved");',
  );
  replaceOnce(
    'checkpoint.write();\n    audio.play("rune");\n    showToast(word("ferrySaved"), 2100);',
    'checkpoint.write("ferrySaved");\n    audio.play("rune");',
  );
  replaceOnce(
    'if (!coarsePointer.matches) showToast(word("lookHint")',
    'if (!coarsePointer.matches && !checkpoint.unsaved) showToast(word("lookHint")',
  );

  replaceSection("function movePlatformPlayer(", "function tick(){");
  replaceOnce(
    "if (!firstPerson() && p && p.vy < -4) p.vy *= 0.56;",
    "if (!firstPerson() && p) Game.releaseJump(p);",
  );
  replaceOnce(
    "function clearInput() {",
    "function clearInput() {\n  jumpBuffer = 0;",
  );
  replaceOnce(
    "  particles = [];\n  ripples = [];\n  updateHUD();",
    "  updateHUD();",
  );

  replaceOnce(
    "let toastTimer=0,fallbackFullscreen=false;",
    "let toastTimer=0;",
  );
  replaceSection("function nativeFullscreen()", "/* Suppress iOS Safari");
  replaceSection("function applyTheme(next)", "let last = null,");
  replaceOnce("applyTheme(theme);", "setupControls();");

  // Share the existing floor shadow and retain the original player as fallback.
  const shadow = "C.playerShadow);";
  replaceOnce(
    shadow,
    shadow +
      '\n if (chapter === "meadow" && Game.MeadowHero.draw(ctx, p, t, theme === "dark", reduceMotion.matches)) return;',
  );

  // Keep the original scenery as a fallback until the scene assets decode.
  replaceOnce(
    "function render(entering = 0){",
    "function renderLegacy(entering = 0){",
  );
  replaceOnce(
    "clamp(Math.floor(((p.x - 78) / (END - 78)) * 50), 0, 50)",
    'Game.Meadow.progress(p.x,78,END,mode==="crossing")',
  );
  replaceOnce(
    'mode = "crossing";\n  showOverlay();',
    'mode = "crossing";\n  updateHUD();\n  showOverlay();',
  );
  replaceOnce(
    "$(id).textContent = word(keys[i], fields);",
    'const label = word(keys[i], fields);\n    $(id).textContent = chapter==="meadow" && id==="action" ? label.replace(" →","") : label;',
  );
  const title = "Caelum · Beyond Dimensions";
  const cover =
    "https://mycherish.github.io/images/games/caelum-beyond-dimensions.jpg";
  const description = "跟随星露精灵穿过草甸上的石门，从二维山丘走进三维森林。";
  const coverAlt = "草甸上的星露精灵和长满青苔的石门";
  const oldTitle = "Mario · Beyond Dimensions";
  const oldCover = "https://mycherish.github.io/images/games/mario-preview.png";
  const oldDescription = "一场从二维草甸到三维森林的离线冒险。";
  const oldCoverAlt =
    "Mario · Beyond Dimensions 游戏画面：草甸、金币、砖块与蘑菇敌人";
  replaceOnce(`<title>${oldTitle}</title>`, `<title>${title}</title>`);
  for (const [attribute, key, before, after] of [
    [
      "name",
      "description",
      "穿过草甸的石门，走进第一人称森林。收集金币，找到山顶的传送门。",
      description,
    ],
    ["property", "og:title", oldTitle, title],
    ["property", "og:description", oldDescription, description],
    ["property", "og:image", oldCover, cover],
    ["property", "og:image:width", "1120", "1200"],
    ["property", "og:image:height", "490", "630"],
    ["property", "og:image:alt", oldCoverAlt, coverAlt],
    ["name", "twitter:title", oldTitle, title],
    ["name", "twitter:description", oldDescription, description],
    ["name", "twitter:image", oldCover, cover],
    ["name", "twitter:image:alt", oldCoverAlt, coverAlt],
  ]) {
    const prefix = `<meta ${attribute}="${key}" content="`;
    replaceOnce(`${prefix}${before}">`, `${prefix}${after}">`);
  }
  replaceOnce(
    "c.taken=true;score++;",
    "c.taken=true;score++;Game.Meadow.reward(reduceMotion.matches);",
  );
  // A single bridge keeps the modules independent of campaign globals.
  replaceSection(
    "const checkpoint = {",
    "const audio = {",
    bundle.outputFiles[0].text + "\n" + bridge + "\n",
  );
  return html;
}
