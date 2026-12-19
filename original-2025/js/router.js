/* =========================
   router.js
   Minimal router (no name page)
   ========================= */

(function () {
  function path(page) {
    return page; // simple helper
  }

  function requireProfile() {
    return true;
  }

  window.Router = { path, requireProfile };
})();
