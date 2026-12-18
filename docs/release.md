# Release

## Current pipeline

The game is published from this repository as a GitHub Pages project site:

- <https://mycherish.github.io/caelum-beyond-dimensions/>
- Chinese: <https://mycherish.github.io/caelum-beyond-dimensions/?lang=zh-CN>

`.github/workflows/pages.yml` owns deployment:

- trigger: push to `main`, and manual `workflow_dispatch`;
- permissions: `contents: read`, `pages: write`, `id-token: write`;
- concurrency: group `pages`, `cancel-in-progress: false`;
- environment: `github-pages`;
- steps: checkout, Node.js 22 with npm cache, `npm ci`, `npm run build`,
  `actions/configure-pages`, `actions/upload-pages-artifact` (`path: dist`),
  and `actions/deploy-pages`.

Only the built single file, `dist/index.html`, is uploaded as the Pages artifact.
The workflow uses no repository secrets and does not write to another repository.
`ci.yml` remains the test/build/verify gate on every branch and pull request and
does not deploy.

The site is served from the project path `/caelum-beyond-dimensions/`, not the
site root. The canonical link and `og:url` point to
`https://mycherish.github.io/caelum-beyond-dimensions/`; the back link uses the
absolute Chinese `/games/` or English `/en/games/` URL.

## One-time setup

These repository settings are manual and are not changed by the workflow:

1. Settings → Pages → Source: **GitHub Actions**. Pages was not enabled before
   the standalone split (`has_pages: false`).
2. Set the repository homepage to
   `https://mycherish.github.io/caelum-beyond-dimensions/`.
3. After the first successful `Deploy to GitHub Pages` run, verify the new URL
   returns HTTP 200 and its body matches the built file:

   ```bash
   curl -sSIL https://mycherish.github.io/caelum-beyond-dimensions/ | head
   curl -sSL https://mycherish.github.io/caelum-beyond-dimensions/ | shasum -a 256
   shasum -a 256 dist/index.html
   ```

## Rollback

Re-run the last successful Pages workflow to redeploy that build. To remove a
bad change from the source, revert the commit on `main` (or push a fix); the next
push rebuilds and redeploys `dist/index.html`.
