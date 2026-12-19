/* =========================
   pages/gallery.js
   Modal + navigation for gallery.html
   ========================= */

(function () {
  function $(sel, root = document) {
    return root.querySelector(sel);
  }

  function $all(sel, root = document) {
    return Array.from(root.querySelectorAll(sel));
  }

  function getNickname() {
    if (window.MerryStorage && typeof MerryStorage.getProfile === "function") {
      return (MerryStorage.getProfile().nickname || "").trim();
    }
    return (localStorage.getItem("ml_nickname") || "").trim();
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  function initNickname() {
    const nickname = getNickname();
    if (nickname) setText("nicknameText", nickname);
  }

  // Modal elements (match your gallery.html)
  const modal = document.getElementById("modal");
  const modalImg = document.getElementById("modalImg");
  const modalCaption = document.getElementById("modalCaption");
  const modalClose = document.getElementById("modalClose");
  const modalOverlay = document.getElementById("modalOverlay");

  const cards = $all(".photo-card");
  let currentIndex = -1;

  function isModalOpen() {
    return modal && modal.hidden === false;
  }

  function openAt(index) {
    if (!modal || !modalImg || !modalCaption) return;
    if (index < 0 || index >= cards.length) return;

    const card = cards[index];
    const src = card.dataset.src || "";
    const caption = card.dataset.caption || "A sweet memory.";

    currentIndex = index;
    modalImg.src = src;
    modalCaption.textContent = caption;

    modal.hidden = false;

    // focus close button for accessibility
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    if (!modal || !modalImg || !modalCaption) return;
    modal.hidden = true;
    modalImg.src = "";
    modalCaption.textContent = "";
    currentIndex = -1;
  }

  function next() {
    if (!cards.length) return;
    const idx = currentIndex < 0 ? 0 : (currentIndex + 1) % cards.length;
    openAt(idx);
  }

  function prev() {
    if (!cards.length) return;
    const idx = currentIndex < 0 ? 0 : (currentIndex - 1 + cards.length) % cards.length;
    openAt(idx);
  }

  function bindCardClicks() {
    cards.forEach((card, index) => {
      card.addEventListener("click", () => openAt(index));
    });
  }

  function bindModalControls() {
    if (modalClose) modalClose.addEventListener("click", closeModal);
    if (modalOverlay) modalOverlay.addEventListener("click", closeModal);

    // Keyboard navigation
    document.addEventListener("keydown", (e) => {
      if (!isModalOpen()) return;

      if (e.key === "Escape") closeModal();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    });

    // Image load fallback (if file missing)
    if (modalImg) {
      modalImg.addEventListener("error", () => {
        modalImg.src =
          "data:image/svg+xml;charset=UTF-8," +
          encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800">
              <rect width="100%" height="100%" fill="rgba(255,255,255,0.06)"/>
              <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
                fill="rgba(247,242,232,0.75)" font-size="32" font-family="Inter, Arial">
                Image not found
              </text>
            </svg>
          `);
      });
    }
  }

  function initYear() {
    const yearEl = document.getElementById("year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  function init() {
    initYear();
    initNickname();
    bindCardClicks();
    bindModalControls();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
