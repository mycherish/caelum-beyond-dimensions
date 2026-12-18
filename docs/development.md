# Development

## Requirements

- Node.js 22 LTS (see `.nvmrc`)
- npm
- Chromium and WebKit for browser tests

## Setup

```bash
npm ci
npx playwright install chromium webkit
```

## Commands

```bash
npm run test:unit      # Node.js structure and game logic tests (11)
npm run test:browser   # Playwright tests (18, Chromium + WebKit)
npm test               # both suites
npm run build          # verified baseline + bundled runtime -> dist/index.html
npm run verify         # hash, size, offline resources, WebP decoding and file:// startup
npm run check          # test + build + verify
```

## Test layout

- `tests/mario-dimensions.test.cjs` — static checks and Woodland engine logic.
- `tests/meadow-hero.test.cjs` — ground, air and landing pose selection.
- `tests/platform.test.cjs` — jump timing and buffered releases.
- `tests/mario-dimensions.browser.cjs` — four-chapter E2E, mobile input,
  themes, save failures and recovery, legacy saves, bilingual controls,
  projection effects and invalid sprite sheets.
- `tests/fixtures/i18n/` — frozen site dictionaries from the migration commit.

Browser tests need a Playwright module. It is installed by `npm ci`; the test
honours `PLAYWRIGHT_MODULE` when a different installation is required.

Each four-chapter journey has a 360-second timeout. Run `CI=true npm run test:browser`
to reproduce the CI settings locally. Chromium and WebKit keep a 1440 × 900 CSS
viewport and use a device scale factor of 0.5 for these two journeys to reduce
software rendering cost. Local runs default to 1. Mobile tests and the offline
Chromium smoke test retain their own display settings.

Look for `[journey:chromium]` or `[journey:webkit]` in the test output. Chapter
timings include any save reloads and pointer interactions logged within them.
The Woodland entry also reports the WebGL renderer and drawing buffer size.

## CI

`.github/workflows/ci.yml` runs on every branch and pull request:

1. `npm ci`;
2. install Chromium + WebKit;
3. run both test suites;
4. build and verify `dist/index.html`;
5. upload the artifact.

There is intentionally no deployment in `ci.yml`. `.github/workflows/pages.yml`
deploys `dist/` to GitHub Pages on pushes to `main` and on manual
`workflow_dispatch`. Pages must be enabled with Source = GitHub Actions; see
`docs/release.md`.
