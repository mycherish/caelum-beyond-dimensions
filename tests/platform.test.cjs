const assert = require("node:assert/strict");
const { test } = require("node:test");

async function simulateJump(heldTicks, airborne = false) {
  const { stepPlatform, releaseJump } =
    await import("../src/systems/platform.js");
  const player = {
    x: 78,
    y: airborne ? 355 : 356,
    w: 30,
    h: 42,
    grounded: !airborne,
    vx: 0,
    vy: airborne ? 2 : 0,
    squash: 0,
    stretch: 0,
    walk: 0,
    jumpFrames: 0,
  };
  const floor = [{ x: 0, y: 398, w: 850, h: 130 }];
  let state = { jumpBuffer: 8, coyote: 0, shake: 0 };
  let peak = 356;
  for (let i = 0; i < 80; i++) {
    if (i === heldTicks) releaseJump(player);
    state = stepPlatform(player, floor, 1120, 0, {
      ...state,
      jumpHeld: i < heldTicks,
    });
    peak = Math.min(peak, player.y);
  }
  assert.equal(player.y, 356);
  assert.equal(state.jumpBuffer, 0);
  return 356 - peak;
}

test("a press released before the first tick is the shortest platform jump", async () => {
  const heights = [];
  for (const frames of [0, 1, 2, 5, 13])
    heights.push(await simulateJump(frames));
  assert.ok(heights[0] > 0 && heights[0] < 55);
  assert.ok(
    heights.every(
      (height, index) => index === 0 || height > heights[index - 1],
    ),
  );
  assert.ok(heights.at(-1) > 150, "a held jump still clears high ledges");
});

test("a released jump buffered before landing is still a short hop", async () => {
  assert.equal(await simulateJump(0, true), await simulateJump(0));
});
