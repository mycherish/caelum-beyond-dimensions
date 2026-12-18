# Legacy baseline — Caelum · Beyond Dimensions

This directory holds the game's single-file baseline imported during Phase 1.

| Field | Value |
| --- | --- |
| Source repository | `mycherish/mycherish.github.io` |
| Source commit | `bc31bfe266d575dbd53ae2e42e95dec340e462ab` |
| Source path | `static/games/mario/index.html` |
| Imported at | 2026-12-10 (Asia/Shanghai) |
| Imported bytes | 157,045 |
| Imported SHA-256 | `83f30e67a4e67ba28dcaa7866d1bda77b087be721ec82b7afbb2e012904794e7` |
| Current bytes | 157,021 |
| Current SHA-256 | `3b8d972e9ba85db1fc11aeaa610725a2502653223526c83569f46217f1f12a10` |
| Remote backup tag | `pre-caelum-split-2026-12-10` in the site repository |

## Changes after import

The file was imported byte-for-byte in Phase 1. For the standalone GitHub Pages
project site, only URL and back-link lines changed: the canonical link and
`og:url` now point to https://mycherish.github.io/caelum-beyond-dimensions/; the
`#backToGames` initial href and its locale-dependent JavaScript now use the
absolute /games/ and /en/games/ URLs. No gameplay code, save keys, copy, or
engine logic changed. The original imported file remains in the source repository
history and the backup tag.

## Rules

- Do **not** edit this baseline by hand except for targeted URL/migration changes.
- The build copies it byte-for-byte to `dist/index.html`.
- Phase 2 introduces modular sources under `src/`; this snapshot stays as the
  regression baseline until the modular build is accepted.
- The backup tag and the site repository history remain the recovery path for the
  original imported file.

## Verify

```bash
shasum -a 256 legacy/index.html
# 3b8d972e9ba85db1fc11aeaa610725a2502653223526c83569f46217f1f12a10
```

Historical import checksum:
`83f30e67a4e67ba28dcaa7866d1bda77b087be721ec82b7afbb2e012904794e7`.
