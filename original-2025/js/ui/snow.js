/* =========================
   ui/snow.js
   Canvas snow effect + toggle
   ========================= */

(function () {
  const KEY_FALLBACK = "ml_snow_enabled";

  function getStored() {
    if (window.MerryStorage && typeof MerryStorage.getSnowEnabled === "function") {
      return MerryStorage.getSnowEnabled(true);
    }
    const v = localStorage.getItem(KEY_FALLBACK);
    return v === null ? true : v === "1";
  }

  function setStored(enabled) {
    if (window.MerryStorage && typeof MerryStorage.setSnowEnabled === "function") {
      MerryStorage.setSnowEnabled(enabled);
      return;
    }
    localStorage.setItem(KEY_FALLBACK, enabled ? "1" : "0");
  }

  function setPressed(btn, enabled) {
    if (!btn) return;
    btn.setAttribute("aria-pressed", enabled ? "true" : "false");
  }

  function clamp(n, a, b) {
    return Math.max(a, Math.min(b, n));
  }

  function init() {
    const canvas = document.getElementById("snowCanvas");
    const btn = document.getElementById("snowToggle");

    // If a page doesn't use snow, do nothing.
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let W = 0, H = 0;
    let rafId = null;

    // Density: scale with screen, but cap for performance
    let flakes = [];
    const MAX_FLAKES = 140;

    const state = {
      enabled: getStored(),
      dpr: window.devicePixelRatio || 1
    };

    function resize() {
      W = Math.floor(window.innerWidth);
      H = Math.floor(window.innerHeight);

      const dpr = clamp(window.devicePixelRatio || 1, 1, 2);
      state.dpr = dpr;

      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Rebuild flakes based on area
      const target = clamp(Math.floor((W * H) / 18000), 40, MAX_FLAKES);
      flakes = buildFlakes(target);
    }

    function rand(min, max) {
      return Math.random() * (max - min) + min;
    }

    function buildFlakes(count) {
      const arr = [];
      for (let i = 0; i < count; i++) {
        arr.push({
          x: rand(0, W),
          y: rand(0, H),
          r: rand(1.2, 3.6),
          s: rand(0.6, 1.9),      // speed
          drift: rand(-0.35, 0.35),
          wobble: rand(0, Math.PI * 2),
          wobbleSpeed: rand(0.004, 0.012)
        });
      }
      return arr;
    }

    function step() {
      rafId = requestAnimationFrame(step);

      if (!state.enabled) {
        // Keep canvas cleared when disabled
        ctx.clearRect(0, 0, W, H);
        return;
      }

      ctx.clearRect(0, 0, W, H);

      // Draw flakes
      ctx.beginPath();
      for (const f of flakes) {
        f.wobble += f.wobbleSpeed;
        const wob = Math.sin(f.wobble) * 0.8;

        f.y += f.s;
        f.x += f.drift + wob * 0.15;

        // Wrap around
        if (f.y > H + 10) {
          f.y = -10;
          f.x = rand(0, W);
        }
        if (f.x < -10) f.x = W + 10;
        if (f.x > W + 10) f.x = -10;

        ctx.moveTo(f.x, f.y);
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      }

      // Snow color (not hard-coded in CSS; kept subtle)
      ctx.fillStyle = "rgba(247, 242, 232, 0.72)";
      ctx.fill();
    }

    function enable() {
      state.enabled = true;
      canvas.style.opacity = "0.85";
      setStored(true);
      if (btn) setPressed(btn, true);
    }

    function disable() {
      state.enabled = false;
      canvas.style.opacity = "0";
      setStored(false);
      if (btn) setPressed(btn, false);
      ctx.clearRect(0, 0, W, H);
    }

    function setEnabled(enabled) {
      if (enabled) enable();
      else disable();
    }

    // Init UI button state
    if (btn) setPressed(btn, state.enabled);

    // Bind toggle
    if (btn) {
      btn.addEventListener("click", () => {
        const enabledNow = btn.getAttribute("aria-pressed") !== "true";
        setEnabled(enabledNow);
      });
    }

    // Start
    resize();
    window.addEventListener("resize", resize, { passive: true });

    // Apply initial state
    setEnabled(state.enabled);

    // Run loop
    step();

    // Expose API for app.js (optional)
    window.SnowUI = {
      setEnabled,
      isEnabled: () => state.enabled
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
