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
npm run test:unit      # migrated Node.js structure tests (7)
npm run test:browser   # migrated Playwright tests (7, Chromium + WebKit)
npm test               # both suites
npm run build          # Phase 2.1: verified byte-identical baseline -> dist/index.html
npm run verify         # hash/size, offline resources, and a file:// Chromium smoke run
npm run check          # test + build + verify
```

## Test layout

- `tests/mario-dimensions.test.cjs` — static checks and Woodland engine logic.
- `tests/mario-dimensions.browser.cjs` — four-chapter E2E, mobile input,
  themes, save reloads and legacy-save resume.
- `tests/fixtures/i18n/` — frozen site dictionaries from the migration commit.

Browser tests need a Playwright module. It is installed by `npm ci`; the test
honours `PLAYWRIGHT_MODULE` when a different installation is required.

## CI

`.github/workflows/ci.yml` runs on every branch and pull request:

1. `npm ci`;
2. install Chromium + WebKit;
3. run both test suites;
4. build and verify `dist/index.html`;
5. upload the artifact.

There is intentionally no deployment in CI. Phase 4 adds a separate release
workflow triggered by a published GitHub Release.
