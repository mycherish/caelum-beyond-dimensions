const assert = require("node:assert/strict");
const { test } = require("node:test");

test("the game uses the Caelum title and cover in shared previews", async () => {
  const { composeGame } = await import("../scripts/compose.mjs");
  const [head] = (await composeGame()).split("</head>");
  const cover =
    "https://mycherish.github.io/images/games/caelum-beyond-dimensions.jpg";
  assert.ok(head.includes("<title>Caelum · Beyond Dimensions</title>"));
  for (const scope of ['property="og', 'name="twitter']) {
    assert.ok(
      head.includes(`${scope}:title" content="Caelum · Beyond Dimensions"`),
    );
    assert.ok(head.includes(`${scope}:image" content="${cover}"`));
    assert.ok(head.includes(`${scope}:image:alt" content="草甸上的星露精灵`));
  }
  assert.match(head, /og:image:width" content="1200"/);
  assert.match(head, /og:image:height" content="630"/);
  assert.doesNotMatch(head, /Mario · Beyond Dimensions|mario-preview\.png/);
});
