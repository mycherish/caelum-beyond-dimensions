# Save format

## Key

`localStorage["beyond-dimensions-v1"]`

The key is intentionally not renamed by the Caelum split. localStorage is
origin-scoped, so the official URL must stay on `mycherish.github.io`. The
current path is `/caelum-beyond-dimensions/`; the earlier `/games/mario/` path
has the same origin and therefore the same saves.

```js
{
  version: 1,
  meadow: number,
  coins: number[],                 // Woodland coin ids
  bridgeReached: boolean,
  runeLit: boolean,
  stationStage: "align" | "aligned" | "projection" | "complete" | null,
  stationCoins: Array<0 | 1>,
  stationRoute: "summit" | "cache",
  ferryStage: "arrival" | "midpoint" | "complete" | null,
  lanternLit: boolean,
  ferryCoins: Array<0 | 1>,
  won: boolean
}
```

## Compatibility rules

1. Keep `version: 1` and the existing field meanings for the current release
   line. Do not bump the version for additive features.
2. Add optional fields only; old saves must still load.
3. Preserve the legacy meaning of `won`: it is set when the observatory is
   complete and is used to backfill `bridgeReached`, `runeLit` and
   `stationStage: "align"` for older saves.
4. Keep the reader's range checks and unknown-stage fallbacks.
5. A future v2 needs a dual-read/dual-write release window before it becomes
   the only format.
6. Theme preference is separate: `meadow-run-theme` (keep reading it).
7. If adding a new chapter, add a new field; do not reuse
   `stationCoins` / `ferryCoins`.

Any change to this contract needs fixtures in `tests/fixtures/saves/` and a
migration note in this file.
