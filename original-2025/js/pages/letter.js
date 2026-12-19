/* =========================
   pages/letter.js (no redirect)
   ========================= */

(function () {
  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function init() {
    setText("year", new Date().getFullYear());

    if (window.MerryStorage) {
      const { fullName, nickname } = MerryStorage.getProfile();
      setText("nameText", fullName);
      setText("nicknameText", nickname);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
