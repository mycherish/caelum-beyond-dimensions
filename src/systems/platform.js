// The buffered press may already have been released by the time a physics
// tick consumes it. Use the same short-hop rule as a mid-flight release.
export function releaseJump(player) {
  if (player.vy < -4) player.vy *= 0.56;
}

const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
const overlaps = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export function stepPlatform(
  p,
  platforms,
  width,
  dir,
  { jumpHeld, jumpBuffer, coyote, shake, effects },
) {
  p.vx += dir ? clamp(dir * 5.1 - p.vx, -0.65, 0.65) : clamp(-p.vx, -0.7, 0.7);
  if (dir) p.face = dir;
  const wasGrounded = p.grounded;
  const previousVy = p.vy;
  coyote = wasGrounded ? 7 : Math.max(0, coyote - 1);
  if (jumpBuffer > 0 && coyote > 0) {
    p.vy = -12.25;
    if (!jumpHeld) releaseJump(p);
    p.grounded = false;
    coyote = jumpBuffer = p.jumpFrames = 0;
    p.stretch = 1;
    p.squash = 0.34;
    effects?.jump();
  } else jumpBuffer = Math.max(0, jumpBuffer - 1);
  if (jumpHeld && p.vy < -2 && p.jumpFrames < 13) {
    p.vy -= 0.22;
    p.jumpFrames++;
  }
  p.x = clamp(p.x + p.vx, 0, width - p.w);
  for (const s of platforms) {
    if (!overlaps(p, s)) continue;
    if (p.vx > 0) p.x = s.x - p.w;
    else if (p.vx < 0) p.x = s.x + s.w;
    p.vx = 0;
  }
  const oldBottom = p.y + p.h;
  p.vy = Math.min(p.vy + 0.49, 15);
  p.y += p.vy;
  p.grounded = false;
  for (const s of platforms) {
    if (!overlaps(p, s)) continue;
    if (p.vy > 0) {
      p.y = s.y - p.h;
      p.grounded = true;
    } else if (p.vy < 0) p.y = s.y + s.h;
    p.vy = 0;
  }
  if (p.grounded && !wasGrounded && previousVy > 2.5) {
    p.squash = clamp(previousVy / 11, 0.28, 1);
    shake = Math.max(shake, previousVy > 8 ? 3.2 : 1.5);
    effects?.land(previousVy);
  }
  if (p.grounded) p.walk += Math.abs(p.vx) * 0.14;
  p.squash *= 0.76;
  p.stretch *= 0.82;
  return { oldBottom, jumpBuffer, coyote, shake: shake * 0.82 };
}
