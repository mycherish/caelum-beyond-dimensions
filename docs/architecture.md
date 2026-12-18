# Architecture

## Phase 1 baseline

The game is still the original single HTML file:

- `legacy/index.html` — imported single-file baseline, 157,021 bytes after the
  standalone-site URL and back-link edits (157,045 bytes as imported).
- Canvas 2D: Meadow, Mistwater Landing, observatory projection.
- Custom WebGL: Woodland, observatory 3D view, ferry collision data.
- Inline CSS, inline bilingual JSON, two inline classic scripts.
- No external runtime assets; `file://` play is supported.

The current source is deliberately not modularised yet. Phase 1 added the
repository, tests and CI; Phase 2.1 adds a verified production baseline at
`dist/index.html` and a GitHub Pages deployment for the standalone project site.

## Known boundaries in the baseline

| Area | Baseline location | Notes |
| --- | --- | --- |
| Meadow | shared main script, `tick()` + art helpers | no chapter boundary today |
| Woodland | `<script id="woodland-engine">` | isolated IIFE, clean export surface |
| Observatory | main script, station section | 3D + 2D projection share campaign state |
| Mistwater Landing | main script, ferry section | Canvas 2D + Woodland collision data |
| Save / checkpoint | main script | key `beyond-dimensions-v1` |
| UI / input | main script | reads campaign globals directly |

## Target boundaries (Phase 2+)

```text
src/
  core/        loop, state, campaign
  engines/     canvas2d, webgl
  chapters/    meadow, woodland, observatory, ferry
  systems/     physics, collision, input, audio, save, checkpoint
  ui/          hud, overlay, controls, fullscreen, theme
  styles/      tokens + game styles
  copy/        en / zh-CN
```

Extraction order is chosen to minimise risk:

1. copy JSON, audio, theme, fullscreen, save/checkpoint;
2. WebGL engine (already isolated);
3. input, 2D physics, HUD, overlay;
4. chapters one at a time: Meadow, Woodland glue, Observatory, Ferry;
5. core loop/state/campaign;
6. branding pass, kept separate from refactors.

Constraints:

- native ES modules, no Three.js and no game engine;
- keep both engines, physics, collision, checkpoints and all four chapters;
- keep the official URL `https://mycherish.github.io/caelum-beyond-dimensions/`;
- keep `beyond-dimensions-v1` and its v1 reader semantics;
- production output must remain one self-contained `dist/index.html`.
