import cover from "./art/cover.webp";
import leap from "./art/leap.webp";
import valley from "./art/valley.webp";
import terrain from "./art/terrain.webp";
import props from "./art/props.webp";

function load(url) {
  const image = new Image();
  image.src = url;
  return image;
}

const sky = load(valley),
  garden = load(terrain),
  objects = load(props);
const art = [sky, garden, objects, load(cover), load(leap)];

export async function verifyArt() {
  await Promise.all(art.map((image) => image.decode()));
  for (const [index, [width, height]] of [
    [2001, 786],
    [1330, 665],
    [752, 752],
    [1893, 831],
    [680, 656],
  ].entries()) {
    const image = art[index];
    if (image.naturalWidth !== width || image.naturalHeight !== height)
      throw new Error("Unexpected Meadow artwork dimensions at index " + index);
  }
}

export function reward(reduced) {
  if (reduced) return;
  const badge = document.querySelector(".coin-icon");
  badge.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.26) rotate(12deg)", offset: 0.38 },
      { transform: "scale(1)" },
    ],
    { duration: 300, easing: "ease-out" },
  );
}

export function setup() {
  for (const [selector, url] of [
    [".meadow-cover", cover],
    [".meadow-leap", leap],
    [".coin-icon", props],
  ]) {
    document
      .querySelector(selector)
      .style.setProperty("--art", "url(" + url + ")");
  }
}

export function progress(x, start, gate, entering) {
  if (entering) return 100;
  return Math.max(
    0,
    Math.min(99, Math.floor(((x - start) * 100) / (gate - start))),
  );
}

// Atlas coordinates are in source pixels. Draw targets follow the actual solids.
const coin = [53, 44, 270, 278],
  berry = [414, 29, 295, 285];
const pillar = [44, 398, 286, 302],
  gate = [387, 348, 340, 358];
const turf = [0, 32, 1330, 229],
  ledge = [160, 298, 1000, 139];
const gardens = [
  [220, 440, 260, 225],
  [795, 440, 288, 225],
];

function light(ctx, x, y, radius, color) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, color);
  glow.addColorStop(1, color.slice(0, 7) + "00");
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function landscape(ctx, world, time) {
  const { camera, width, height, dark, span } = world;
  const travel = camera / (span - width);
  const panorama = (height * sky.naturalWidth) / sky.naturalHeight;
  ctx.drawImage(sky, -(panorama - width) * travel, 0, panorama, height);
  ctx.save();
  ctx.globalAlpha = 0.83;
  for (let i = 0; i < 5; i++) {
    const size = [95, 141, 84, 122, 152][i];
    const x = [156, 796, 1090, 1480, 1810][i] - camera * 0.34;
    if (x > width || x + size < 0) continue;
    const y = [147, 72, 188, 130, 54][i] + 4 * Math.sin(time * 0.8 + i);
    ctx.drawImage(garden, ...gardens[i % 2], x, y, size, size * 0.8);
  }
  ctx.restore();
  if (dark) {
    ctx.fillStyle = "rgba(19,19,76,.74)";
    ctx.fillRect(0, 0, width, height);
  }
  // Drifting flecks sit behind the actual collectibles.
  for (let i = 0; i < 38; i++) {
    const x = (i * 139 + time * 6 - camera * 0.16 + width) % width;
    const y = ((i * 79) % height) + Math.sin(time + i) * 7;
    ctx.fillStyle = dark ? "#fff5c8" : "#ffffffed";
    ctx.beginPath();
    ctx.arc(x, y, 1.15 + Math.sin(time * 1.8 + i) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawScene(ctx, world) {
  if (
    ![sky, garden, objects].every(
      (image) => image.complete && image.naturalWidth,
    )
  )
    return false;
  const { width, camera, ground, floor, blocks, coins, enemies, end, dark } =
    world;
  const time = world.reduced ? 0 : world.time;
  const visible = (x, w) => x + w >= camera && x <= camera + width;
  ctx.save();
  ctx.imageSmoothingQuality = "medium";
  landscape(ctx, world, time);
  ctx.translate(-camera, 0);
  for (const [left, right] of ground) {
    if (!visible(left, right - left)) continue;
    ctx.drawImage(garden, ...turf, left, floor - 26, right - left, 140);
  }
  if (visible(end - 90, 180)) {
    light(ctx, end, floor - 85, 135, "#fff1aabb");
    ctx.drawImage(objects, ...gate, end - 83, floor - 171, 166, 175);
    light(ctx, end, floor - 54, 43 + Math.sin(time * 2) * 5, "#fffdee");
  }
  for (const { x, y, w, h, type } of blocks) {
    if (!visible(x, w)) continue;
    if (type === "brick")
      ctx.drawImage(garden, ...ledge, x - 2, y - 7, w + 4, h + 12);
    else ctx.drawImage(objects, ...pillar, x - 2, y - 6, w + 4, h + 8);
  }
  if (dark) {
    ctx.fillStyle = "rgba(23,16,72,.32)";
    for (const [a, b] of ground)
      ctx.fillRect(a, floor, b - a, world.height - floor);
  }
  for (const c of coins) {
    if (c.taken || !visible(c.x - 16, 32)) continue;
    const phase = time * 2.7 + c.x * 0.018;
    const y = c.y + (world.reduced ? 0 : Math.sin(phase) * 3);
    const w = world.reduced ? 24 : 16 + 9 * Math.abs(Math.cos(phase));
    light(ctx, c.x, y, 21, "#fff4aade");
    ctx.drawImage(objects, ...coin, c.x - w / 2, y - 13, w, 26);
  }
  for (const e of enemies) {
    if (!visible(e.x, e.w) || (e.dead && e.squash <= 0)) continue;
    const step = world.reduced ? 0 : Math.sin(time * 9 + e.x * 0.03);
    ctx.save();
    ctx.translate(e.x + e.w / 2, e.y + e.h);
    ctx.rotate(step * 0.06);
    ctx.scale(e.dir, 1 - e.squash * 0.82);
    ctx.drawImage(objects, ...berry, -19, -34 - Math.abs(step) * 2, 38, 36);
    ctx.restore();
  }
  ctx.restore();
  return true;
}

// Reuse the physics particle lifetimes; pausing freezes the effects with play.
export function drawEffects(ctx, particles, ripples, floaters) {
  ctx.save();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "#fff8d7";
  for (const ring of ripples) {
    ctx.globalAlpha = (0.7 * ring.life) / ring.maxLife;
    ctx.beginPath();
    ctx.ellipse(ring.x, ring.y, ring.r, ring.r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const fleck of particles) {
    ctx.globalAlpha = Math.min(1, fleck.life / 12);
    ctx.fillStyle = fleck.kind === "leaf" ? "#c795ff" : "#fff5ce";
    if (fleck.kind === "spark") {
      ctx.save();
      ctx.translate(fleck.x, fleck.y);
      ctx.rotate(fleck.rotation);
      ctx.fillStyle = "#ffb72d";
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        const r = fleck.size * (i % 2 ? 0.36 : 1.3);
        ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(fleck.x, fleck.y, fleck.size * 0.75, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.font = "bold 16px -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.strokeStyle = "#945510";
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.fillStyle = "#fffcea";
  for (const label of floaters) {
    ctx.globalAlpha = Math.min(1, label.life / 12);
    ctx.strokeText(label.text, label.x, label.y - 17);
    ctx.fillText(label.text, label.x, label.y - 17);
  }
  ctx.restore();
}
