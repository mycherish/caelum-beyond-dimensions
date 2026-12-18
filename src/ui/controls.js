const SUN =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>';
const MOON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.6 8.6 0 1 0 20.2 15.1Z"/></svg>';

function label(button, text) {
  button.setAttribute("aria-label", text);
  button.title = text;
}

// A pointer click should return Space to the game. Keyboard users can still
// tab to either button and activate it repeatedly with Space or Enter.
function onControl(button, activate) {
  button.addEventListener("click", (event) => {
    if (event.detail > 0) button.blur();
    activate();
  });
}

export function installControls({ word, showToast, getTheme, setTheme }) {
  const themeButton = document.getElementById("themeToggle");
  const fullscreen = document.getElementById("fullscreenToggle");
  const iphone = /iPhone|iPod/.test(navigator.userAgent);
  const standalone =
    navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  if (iphone && standalone) fullscreen.hidden = true;
  document.querySelector("main").dataset.rotate = word("rotate");

  function applyTheme(theme) {
    setTheme(theme);
    const dark = theme === "dark";
    themeButton.setAttribute("aria-pressed", String(dark));
    label(themeButton, word(dark ? "lightTheme" : "darkTheme"));
    themeButton.innerHTML = dark ? SUN : MOON;
  }
  applyTheme(getTheme());
  onControl(themeButton, () => {
    const next = getTheme() === "light" ? "dark" : "light";
    applyTheme(next);
    try {
      localStorage.setItem("meadow-run-theme", next);
    } catch {
      // Theme preferences can remain session-only.
    }
  });

  const root = document.documentElement;
  const native = () =>
    Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  let expanded = false;
  function syncFullscreen() {
    const active = native() || expanded;
    document.body.classList.toggle("immersive", active);
    fullscreen.setAttribute("aria-pressed", String(active));
    label(fullscreen, word(active ? "exitFullscreen" : "enterFullscreen"));
    fullscreen
      .querySelector("path")
      .setAttribute(
        "d",
        active
          ? "M8 3v5H3M16 3v5h5M3 16h5v5M21 16h-5v5"
          : "M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5",
      );
  }
  async function toggleFullscreen() {
    if (native() || expanded) {
      expanded = false;
      try {
        if (document.exitFullscreen && native())
          await document.exitFullscreen();
        else if (native()) document.webkitExitFullscreen?.();
      } catch {
        // Keep the control in sync if the browser refuses to exit.
      }
      syncFullscreen();
      return;
    }
    if (iphone) return showToast(word("homeScreen"), 7000);
    if (matchMedia("(pointer: coarse) and (orientation: portrait)").matches)
      return showToast(word("rotate"));
    try {
      const request = root.requestFullscreen || root.webkitRequestFullscreen;
      if (!request) throw new Error("Fullscreen unavailable");
      await request.call(root);
      try {
        await screen.orientation?.lock?.("landscape");
      } catch {
        // Native fullscreen can work without an orientation lock.
      }
    } catch {
      expanded = true;
      showToast(word("expanded"));
    }
    syncFullscreen();
  }
  onControl(fullscreen, toggleFullscreen);
  document.addEventListener("fullscreenchange", syncFullscreen);
  document.addEventListener("webkitfullscreenchange", syncFullscreen);
  syncFullscreen();
}
