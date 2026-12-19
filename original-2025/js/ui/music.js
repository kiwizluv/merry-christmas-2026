/* =========================
   ui/music.js
   Safe music toggle controller
   ========================= */

(function () {
  const KEY_FALLBACK = "ml_music_enabled";

  function getStored() {
    if (window.MerryStorage && typeof MerryStorage.getMusicEnabled === "function") {
      return MerryStorage.getMusicEnabled(false);
    }
    return localStorage.getItem(KEY_FALLBACK) === "1";
  }

  function setStored(enabled) {
    if (window.MerryStorage && typeof MerryStorage.setMusicEnabled === "function") {
      MerryStorage.setMusicEnabled(enabled);
      return;
    }
    localStorage.setItem(KEY_FALLBACK, enabled ? "1" : "0");
  }

  function setPressed(btn, enabled) {
    if (!btn) return;
    btn.setAttribute("aria-pressed", enabled ? "true" : "false");
  }

  async function tryPlay(audioEl) {
    if (!audioEl) return false;
    try {
      await audioEl.play();
      return true;
    } catch (e) {
      // Autoplay policies may block without user gesture.
      console.warn("[music] play blocked:", e);
      return false;
    }
  }

  function pause(audioEl) {
    if (!audioEl) return;
    try {
      audioEl.pause();
    } catch (e) {
      console.warn("[music] pause failed:", e);
    }
  }

  function init() {
    const btn = document.getElementById("musicToggle");
    const audioEl = document.getElementById("bgm");

    // If page doesn't have music elements, do nothing.
    if (!btn || !audioEl) return;

    // Start from saved state, but DO NOT auto-play immediately.
    const savedEnabled = getStored();
    setPressed(btn, savedEnabled);

    // If user previously enabled music, we still wait for a user gesture to play.
    // We can "arm" it: first click anywhere will attempt to play once.
    let armed = savedEnabled;

    const armHandler = async () => {
      if (!armed) return;
      // Attempt play once, then disarm
      const ok = await tryPlay(audioEl);
      if (ok) {
        armed = false;
        document.removeEventListener("pointerdown", armHandler);
      }
    };

    if (armed) {
      document.addEventListener("pointerdown", armHandler, { once: false });
    }

    btn.addEventListener("click", async () => {
      const enabledNow = btn.getAttribute("aria-pressed") !== "true";
      setPressed(btn, enabledNow);
      setStored(enabledNow);

      if (enabledNow) {
        const ok = await tryPlay(audioEl);
        if (!ok) {
          // If blocked, keep it enabled but tell user via console (no UI here)
          // and arm play on next user interaction.
          armed = true;
          document.addEventListener("pointerdown", armHandler, { once: false });
        }
      } else {
        armed = false;
        document.removeEventListener("pointerdown", armHandler);
        pause(audioEl);
      }
    });

    // Expose API for app.js (optional)
    window.MusicUI = {
      setEnabled: async (enabled) => {
        setPressed(btn, enabled);
        setStored(enabled);

        if (enabled) {
          const ok = await tryPlay(audioEl);
          if (!ok) {
            armed = true;
            document.addEventListener("pointerdown", armHandler, { once: false });
          }
        } else {
          armed = false;
          document.removeEventListener("pointerdown", armHandler);
          pause(audioEl);
        }
      },
      isEnabled: () => btn.getAttribute("aria-pressed") === "true"
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
