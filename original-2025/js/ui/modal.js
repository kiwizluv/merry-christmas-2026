/* =========================
   ui/modal.js
   Universal modal controller (overlay + escape + scroll lock)
   ========================= */

(function () {
  let state = {
    modal: null,
    overlay: null,
    closeBtn: null,
    onOpen: null,
    onClose: null,
    onNext: null,
    onPrev: null,
    isOpen: false,
    prevActiveEl: null
  };

  function lockScroll(lock) {
    document.documentElement.style.overflow = lock ? "hidden" : "";
    document.body.style.overflow = lock ? "hidden" : "";
  }

  function isHidden(el) {
    return !el || el.hidden === true;
  }

  function setHidden(el, hidden) {
    if (!el) return;
    el.hidden = hidden;
  }

  function bindEscapeAndArrows() {
    document.addEventListener("keydown", onKeyDown);
  }

  function unbindEscapeAndArrows() {
    document.removeEventListener("keydown", onKeyDown);
  }

  function onKeyDown(e) {
    if (!state.isOpen) return;

    if (e.key === "Escape") {
      close();
      return;
    }

    // Optional: use arrow keys if callbacks exist
    if (e.key === "ArrowRight" && typeof state.onNext === "function") {
      state.onNext();
      return;
    }
    if (e.key === "ArrowLeft" && typeof state.onPrev === "function") {
      state.onPrev();
      return;
    }
  }

  function attachCloseHandlers() {
    if (state.overlay) {
      state.overlay.addEventListener("click", close);
    }
    if (state.closeBtn) {
      state.closeBtn.addEventListener("click", close);
    }
  }

  function detachCloseHandlers() {
    if (state.overlay) {
      state.overlay.removeEventListener("click", close);
    }
    if (state.closeBtn) {
      state.closeBtn.removeEventListener("click", close);
    }
  }

  /**
   * Open modal
   * @param {Object} options
   * @param {string|HTMLElement} options.modal - modal element or id
   * @param {string|HTMLElement} [options.overlay] - overlay element or id
   * @param {string|HTMLElement} [options.closeBtn] - close button element or id
   * @param {Function} [options.onOpen]
   * @param {Function} [options.onClose]
   * @param {Function} [options.onNext] - optional for ArrowRight
   * @param {Function} [options.onPrev] - optional for ArrowLeft
   * @param {boolean} [options.lockScroll=true]
   */
  function open(options) {
    const opts = options || {};

    const modalEl =
      typeof opts.modal === "string" ? document.getElementById(opts.modal) : opts.modal;

    if (!modalEl) {
      console.warn("[Modal] modal element not found");
      return false;
    }

    const overlayEl =
      typeof opts.overlay === "string" ? document.getElementById(opts.overlay) : opts.overlay;

    const closeBtnEl =
      typeof opts.closeBtn === "string" ? document.getElementById(opts.closeBtn) : opts.closeBtn;

    // Save previous focus
    state.prevActiveEl = document.activeElement;

    state.modal = modalEl;
    state.overlay = overlayEl || modalEl.querySelector(".modal__overlay") || null;
    state.closeBtn = closeBtnEl || modalEl.querySelector(".modal__close") || null;

    state.onOpen = typeof opts.onOpen === "function" ? opts.onOpen : null;
    state.onClose = typeof opts.onClose === "function" ? opts.onClose : null;
    state.onNext = typeof opts.onNext === "function" ? opts.onNext : null;
    state.onPrev = typeof opts.onPrev === "function" ? opts.onPrev : null;

    // Show modal
    setHidden(state.modal, false);
    state.isOpen = true;

    // Lock scroll
    const shouldLock = opts.lockScroll !== false;
    if (shouldLock) lockScroll(true);

    attachCloseHandlers();
    bindEscapeAndArrows();

    // Focus close button if present
    if (state.closeBtn) state.closeBtn.focus();

    // Callback
    if (state.onOpen) state.onOpen();

    return true;
  }

  function close() {
    if (!state.isOpen || !state.modal) return;

    detachCloseHandlers();
    unbindEscapeAndArrows();

    setHidden(state.modal, true);
    state.isOpen = false;

    lockScroll(false);

    // Restore focus
    if (state.prevActiveEl && typeof state.prevActiveEl.focus === "function") {
      state.prevActiveEl.focus();
    }

    if (state.onClose) state.onClose();

    // reset references (but keep stable object)
    state.modal = null;
    state.overlay = null;
    state.closeBtn = null;
    state.onOpen = null;
    state.onClose = null;
    state.onNext = null;
    state.onPrev = null;
    state.prevActiveEl = null;
  }

  function isOpen() {
    return state.isOpen;
  }

  // Expose API
  window.Modal = { open, close, isOpen };
})();
