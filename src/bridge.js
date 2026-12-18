// This script runs in the same classic-script scope as the frozen campaign.
// Keep state here until the remaining chapters have their own modules.
const checkpoint = Game.createCheckpoint({
  key: saveKey,
  meadowTotal: coinSeeds.length,
  forestTotal,
  snapshot: () => ({
    version: 1,
    meadow: savedMeadow,
    coins: [...forestCoins],
    bridgeReached,
    runeLit,
    stationStage,
    stationCoins: [...stationCoins],
    stationRoute,
    ferryStage,
    lanternLit,
    ferryCoins: [...ferryCoins],
    won: stationStage === "complete",
  }),
  notify: (key, duration) => showToast(word(key), duration),
});

const meadowEffects = {
  jump() {
    burst(p.x + 15, p.y + 41, "#c9b597", 9, "dust");
    ripples.push({ x: p.x + 15, y: G - 1, r: 4, life: 18, maxLife: 18 });
  },
  land(speed) {
    const count = Math.round(clamp(speed + 2, 5, 12));
    burst(p.x + 15, p.y + 41, "#c9b597", count, "dust");
    ripples.push({
      x: p.x + 15,
      y: p.y + p.h - 1,
      r: 5,
      life: 24,
      maxLife: 24,
    });
  },
};

function movePlatformPlayer(platforms, width, dir) {
  const result = Game.stepPlatform(p, platforms, width, dir, {
    jumpHeld: down("jump"),
    jumpBuffer,
    coyote,
    shake,
    effects: chapter === "meadow" ? meadowEffects : null,
  });
  ({ jumpBuffer, coyote, shake } = result);
  return result.oldBottom;
}

function setupControls() {
  Game.Meadow.setup();
  Game.installControls({
    word,
    showToast,
    getTheme: () => theme,
    setTheme(next) {
      theme = next;
      C = PALETTES[next];
      document.body.dataset.theme = document.documentElement.dataset.theme =
        next;
      const dark = next === "dark";
      const color =
        chapter === "meadow"
          ? dark
            ? "#11132a"
            : "#f3f4ff"
          : dark
            ? "#202522"
            : "#F5F2EB";
      document.documentElement.style.background = color;
      $("themeColor")?.setAttribute("content", color);
      paper = makePaper(dark);
    },
  });
}

const narrowMeadow = matchMedia("(max-width:760px) and (orientation:portrait)");
function render(entering = 0) {
  if (mode === "ready") return;
  const reduced = reduceMotion.matches;
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  if (shake && !reduced)
    ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  if (narrowMeadow.matches) {
    // The cropped portrait view follows the player near the final arch.
    const focus = clamp((p.x + p.w / 2 - camera - W * 0.32) / (W * 0.43), 0, 1);
    canvas.style.setProperty("--focus", focus * 100 + "%");
  }
  const painted = Game.Meadow.drawScene(ctx, {
    camera,
    ground,
    blocks,
    coins,
    enemies,
    width: W,
    height: H,
    span: WORLD,
    floor: G,
    end: END,
    time: t,
    dark: theme === "dark",
    reduced,
  });
  if (!painted) {
    ctx.restore();
    renderLegacy(entering);
    return;
  }
  ctx.translate(-camera, 0);
  ctx.save();
  if (entering) {
    const settle = smooth(entering * 1.9);
    if (!reduced)
      ctx.translate((END - p.x - p.w / 2) * settle, (G - p.y - p.h) * settle);
    ctx.globalAlpha = 1 - smooth((entering - 0.12) / 0.43);
  }
  player();
  ctx.restore();
  if (!reduced) Game.Meadow.drawEffects(ctx, particles, ripples, floaters);
  ctx.restore();
}
