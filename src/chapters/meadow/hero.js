import primary from "./starlight.webp";
import motion from "./starlight-motion.webp";
import running from "./run.webp";
import { meadowPose, runCycle } from "./pose.js";

const tile = 240;
const standingHeight = 76;

function loadSheet(url) {
  const image = new Image();
  image.src = url;
  return image;
}

const main = loadSheet(primary);
const extra = loadSheet(motion);
const run = loadSheet(running);

// Verification exercises the same images as draw(), including poses that the
// title screen never displays. Gameplay can still fall back while loading.
export async function verifySheets() {
  for (const [name, image, columns, rows] of [
    ["starlight.webp", main, 3, 1],
    ["starlight-motion.webp", extra, 3, 1],
    ["run.webp", run, 4, 2],
  ]) {
    try {
      await image.decode();
    } catch {
      throw new Error("Cannot decode " + name);
    }
    if (
      image.naturalWidth !== columns * tile ||
      image.naturalHeight !== rows * tile
    )
      throw new Error("Incorrect sheet dimensions for " + name);
  }
}

// Each local pivot follows the hips horizontally and the lowest foot vertically.
// The clear margin surrounding each pose must not move the collision box.
const poses = {
  idle: { image: main, column: 0, x: 127, y: 222 },
  jump: { image: main, column: 2, x: 113, y: 196 },
  fall: { image: extra, column: 1, x: 108, y: 214 },
  land: { image: extra, column: 2, x: 102, y: 221 },
};

// Each row is one step: contact, passing, push-off, flight. All frames
// share one floor line so the raised feet stay in the air during flight.
const runFrames = Array.from({ length: 8 }, (_, index) => ({
  image: run,
  column: index % 4,
  row: Math.floor(index / 4),
  x: 120,
  y: 230,
  height: 220,
}));

export function draw(ctx, player, time, dark, reducedMotion) {
  const pose = meadowPose(player);
  const cycle = pose === "run" ? runCycle(player.walk) : null;
  const {
    image,
    column,
    row = 0,
    x,
    y,
    height = 201,
  } = cycle ? runFrames[cycle.frame] : poses[pose];
  const scale = standingHeight / height;
  if (!image.complete || !image.naturalWidth) return false;

  ctx.save();
  ctx.translate(player.x + player.w / 2, player.y + player.h);
  ctx.scale(player.face, 1);
  if (dark) {
    const glow = ctx.createRadialGradient(0, -32, 4, 0, -32, 48);
    glow.addColorStop(0, "rgba(255,176,207,0.32)");
    glow.addColorStop(1, "rgba(200,159,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-48, -80, 96, 96);
  }

  if (!reducedMotion) {
    if (pose === "idle") ctx.translate(0, -1 - Math.sin(time * 2.8));
    if (cycle) ctx.translate(0, -cycle.lift);
    if (pose === "jump" || pose === "fall") {
      // Tiny fading motes follow the direction of travel, including at the apex.
      for (let i = 0; i < 4; i++) {
        const age = (time * 2.4 + i / 4) % 1;
        const dx = -10 - age * Math.abs(player.vx) * 7;
        const dy = -13 - age * player.vy * 2 + Math.sin(i * 4) * 5;
        ctx.fillStyle = `rgba(255,216,153,${1 - age})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 2.2 - age * 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    image,
    column * tile,
    row * tile,
    tile,
    tile,
    -x * scale,
    -y * scale,
    tile * scale,
    tile * scale,
  );
  ctx.restore();
  return true;
}
