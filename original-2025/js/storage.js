/* =========================
   storage.js
   Fixed profile (no input needed)
   ========================= */

(function () {
  const KEYS = {
    fullName: "ml_fullName",
    nickname: "ml_nickname",
    snow: "ml_snow_enabled",
    music: "ml_music_enabled"
  };

  // 🔥 FIXED NAME HERE
  const DEFAULT_PROFILE = {
    fullName: "Panutsaya_Kumpru",
    nickname: "MyBaby"
  };

  function set(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch (e) {
      console.warn("[storage] set failed", e);
    }
  }

  function get(key, fallback = "") {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function getProfile() {
    const fullName = get(KEYS.fullName, "").trim();
    const nickname = get(KEYS.nickname, "").trim();

    return {
      fullName: fullName || DEFAULT_PROFILE.fullName,
      nickname: nickname || DEFAULT_PROFILE.nickname
    };
  }

  function setSnowEnabled(enabled) {
    set(KEYS.snow, enabled ? "1" : "0");
  }

  function getSnowEnabled(defaultValue = true) {
    const v = get(KEYS.snow, defaultValue ? "1" : "0");
    return v === "1";
  }

  function setMusicEnabled(enabled) {
    set(KEYS.music, enabled ? "1" : "0");
  }

  function getMusicEnabled(defaultValue = false) {
    const v = get(KEYS.music, defaultValue ? "1" : "0");
    return v === "1";
  }

  window.MerryStorage = {
    getProfile,
    setSnowEnabled,
    getSnowEnabled,
    setMusicEnabled,
    getMusicEnabled
  };
})();
