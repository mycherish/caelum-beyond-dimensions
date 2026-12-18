const assert = require("node:assert/strict");
const { test } = require("node:test");

test("Meadow keeps the run cycle out of idle, airborne and landing poses", async () => {
  const { meadowPose } = await import("../src/chapters/meadow/pose.js");
  const player = Object.freeze({
    grounded: true,
    vx: 0,
    walk: 0,
    squash: 0,
    vy: 0,
  });
  assert.equal(meadowPose(player), "idle");
  for (const vx of [-5.1, 5.1]) {
    const moving = { ...player, vx };
    assert.equal(meadowPose(moving), "run");
    assert.equal(meadowPose({ ...moving, squash: 0.7 }), "land");
    const midair = { ...moving, grounded: false, squash: 0.34 };
    assert.equal(meadowPose({ ...midair, vy: -10 }), "jump");
    assert.equal(meadowPose(midair), "jump");
    assert.equal(meadowPose({ ...midair, vy: 4 }), "fall");
  }
});

test("two steps cover eight ordered frames with a smooth, bounded vertical arc", async () => {
  const { runCycle } = await import("../src/chapters/meadow/pose.js");
  const sample = (distance) => runCycle(distance * 0.14);
  const frames = Array.from({ length: 9 }, (_, i) => sample(i * 16 + 8).frame);
  assert.deepEqual(frames, [0, 1, 2, 3, 4, 5, 6, 7, 0]);
  for (const offset of [0, 64]) {
    assert.equal(sample(offset + 24).lift, 0);
    assert.equal(sample(offset + 56).lift, 3);
  }
  for (let x = 0; x <= 256; x++) {
    const { lift } = sample(x);
    assert.ok(lift >= 0 && lift <= 3);
    assert.ok(Math.abs(lift - sample(x + 5.1).lift) < 1);
  }
});
