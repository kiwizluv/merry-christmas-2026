/* =========================
   pages/landing.js
   Landing page logic (index.html / pages/landing.html)
   ========================= */

(function () {
  function setYear() {
    const yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  function getSnowEnabled() {
    if (window.MerryStorage && typeof MerryStorage.getSnowEnabled === "function") {
      return MerryStorage.getSnowEnabled(true);
    }
    const v = localStorage.getItem("ml_snow_enabled");
    return v === null ? true : v === "1";
  }

  function getMusicEnabled() {
    if (window.MerryStorage && typeof MerryStorage.getMusicEnabled === "function") {
      return MerryStorage.getMusicEnabled(false);
    }
    const v = localStorage.getItem("ml_music_enabled");
    return v === "1";
  }

  function setToggleState() {
    const snowBtn = document.getElementById("snowToggle");
    const musicBtn = document.getElementById("musicToggle");

    if (snowBtn) snowBtn.setAttribute("aria-pressed", getSnowEnabled() ? "true" : "false");
    if (musicBtn) musicBtn.setAttribute("aria-pressed", getMusicEnabled() ? "true" : "false");
  }

  function init() {
    setYear();
    setToggleState();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
