// Keep reading v1 saves from before the observatory and ferry were added.
export function createCheckpoint({
  key,
  meadowTotal,
  forestTotal,
  snapshot,
  notify,
}) {
  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (
        saved?.version !== 1 ||
        !Number.isInteger(saved.meadow) ||
        !Array.isArray(saved.coins)
      )
        return null;
      const tokens = (ids) =>
        Array.isArray(ids) ? ids.filter((id) => id === 0 || id === 1) : [];
      return {
        meadow: Math.max(0, Math.min(saved.meadow, meadowTotal)),
        coins: new Set(
          saved.coins.filter(
            (id) => Number.isInteger(id) && id >= 0 && id < forestTotal,
          ),
        ),
        bridgeReached:
          saved.bridgeReached === true ||
          saved.runeLit === true ||
          saved.won === true,
        runeLit: saved.runeLit === true || saved.won === true,
        stationStage: ["align", "aligned", "projection", "complete"].includes(
          saved.stationStage,
        )
          ? saved.stationStage
          : saved.won === true
            ? "align"
            : null,
        ferryStage: ["arrival", "midpoint", "complete"].includes(
          saved.ferryStage,
        )
          ? saved.ferryStage
          : null,
        lanternLit: saved.lanternLit === true,
        ferryCoins: tokens(saved.ferryCoins),
        stationRoute: saved.stationRoute === "cache" ? "cache" : "summit",
        stationCoins: tokens(saved.stationCoins),
      };
    } catch {
      return null;
    }
  }

  // Accessing localStorage itself can throw. Keep gameplay in memory and
  // retry on the next event, including after a temporary quota failure.
  let unsaved = false;
  function write(successMessage) {
    const data = JSON.stringify(snapshot());
    try {
      localStorage.setItem(key, data);
    } catch {
      unsaved = true;
      notify("saveFailed", 6000);
      return false;
    }
    if (successMessage) notify(successMessage, 2100);
    else if (unsaved) notify("saveRestored", 2100);
    unsaved = false;
    return true;
  }

  function clear() {
    try {
      localStorage.removeItem(key);
      unsaved = false;
      return true;
    } catch {
      unsaved = true;
      notify("saveFailed", 6000);
      return false;
    }
  }

  return {
    read,
    write,
    clear,
    get unsaved() {
      return unsaved;
    },
  };
}
