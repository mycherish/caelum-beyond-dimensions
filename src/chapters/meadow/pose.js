// The controller advances walk by 0.14 radians per pixel on the ground.
// The planted foot moves back about 16 px between poses at display size.
const walkPerFrame = 0.14 * 16;
const framesPerStep = 4;

export function runCycle(walk) {
  const phase = (walk / walkPerFrame) % (2 * framesPerStep);
  // Lowest at mid-stance (1.5), highest in flight (3.5). Sample between
  // keyframes too so the head follows a continuous arc on a 60 Hz canvas.
  const angle = ((phase - 1.5) * Math.PI * 2) / framesPerStep;
  const lift = 3 * ((1 - Math.cos(angle)) / 2) ** 2;
  return { frame: Math.floor(phase), lift };
}

export function meadowPose(player) {
  if (!player.grounded) return player.vy > 1 ? "fall" : "jump";
  if (player.squash > 0.24) return "land";
  return Math.abs(player.vx) <= 0.28 ? "idle" : "run";
}
