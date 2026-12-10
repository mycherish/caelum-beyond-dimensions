# Release policy

## Current status

**No automatic publishing yet.** Phase 1 added CI; Phase 2.1 adds the build and
verification steps. Phase 4 will add a separate release workflow.

## Planned trigger

- Trigger: `release: types: [published]`, plus a manual `workflow_dispatch`.
- Pushing a tag alone runs CI; it does not publish.
- The publish job uses the `production` environment with a required reviewer.
- Development branches never touch the site repository.

## Planned target

The site repository keeps only the built artifact:

```text
mycherish/mycherish.github.io
  static/games/mario/index.html   <- dist/index.html from the release
```

The public URL stays `https://mycherish.github.io/games/mario/`.

## Credentials

Use a fine-grained PAT limited to `mycherish/mycherish.github.io` with
`Contents: Read and write`, stored as `SITE_REPO_TOKEN`; or a GitHub App
installed only on that repository (`APP_ID`, `APP_PRIVATE_KEY`).

- Never commit a token.
- Never print a token in workflow logs.
- The site repository's `GITHUB_TOKEN` cannot write to another repository.
- Add `Actions: Read-only` only if the workflow queries deployment runs.

## Verification and rollback

1. Publish through the GitHub Contents API (single file, no clone/submodules).
2. Wait for the site's `hugo.yml` deployment to succeed.
3. Fetch the live URL with a cache-busting query and compare the build marker
   (Phase 3) or SHA-256.
4. On failure, revert the site commit; the previous game artifact stays in
   Git history.

## Phase 1 note

The initial repository commit was pushed to create the repository and let CI
run. Later phases follow the review-then-commit rule.
