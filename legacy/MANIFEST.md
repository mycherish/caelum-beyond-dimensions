# Legacy baseline — Caelum · Beyond Dimensions

This directory holds the untouched game snapshot imported during Phase 1.

| Field | Value |
| --- | --- |
| Source repository | `mycherish/mycherish.github.io` |
| Source commit | `bc31bfe266d575dbd53ae2e42e95dec340e462ab` |
| Source path | `static/games/mario/index.html` |
| Imported at | 2026-12-10 (Asia/Shanghai) |
| Bytes | 157,045 |
| SHA-256 | `83f30e67a4e67ba28dcaa7866d1bda77b087be721ec82b7afbb2e012904794e7` |
| Remote backup tag | `pre-caelum-split-2026-12-10` in the site repository |

## Rules

- Do **not** edit this file by hand.
- Phase 1 build copies it byte-for-byte to `dist/index.html`.
- Phase 2 introduces modular sources under `src/`; this snapshot stays as the
  regression baseline until the modular build is accepted.
- The backup tag and the site repository history remain the recovery path.

## Verify

```bash
shasum -a 256 legacy/index.html
# 83f30e67a4e67ba28dcaa7866d1bda77b087be721ec82b7afbb2e012904794e7
```
