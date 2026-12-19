/* =========================
   pages/final.js (no redirect)
   ========================= */

(function () {
  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function init() {
    const y = new Date().getFullYear();
    setText("year", y);
    setText("yearInline", y);

    if (window.MerryStorage) {
      const { fullName, nickname } = MerryStorage.getProfile();
      setText("nameText", fullName);
      setText("nicknameText", nickname);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
