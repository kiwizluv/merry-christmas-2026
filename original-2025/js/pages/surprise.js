/* =========================
   pages/surprise.js
   ========================= */

(function () {
  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  let opened = false;
  let timer = null;

  function initProfile() {
    if (!window.MerryStorage) return;
    const { fullName, nickname } = MerryStorage.getProfile();
    setText("nameText", fullName);
    setText("nicknameText", nickname);
  }

  function reset() {
    opened = false;
    const gift = document.getElementById("giftBtn");
    const reveal = document.getElementById("reveal");
    const count = document.getElementById("countdown");
    const num = document.getElementById("countdownNum");

    if (gift) {
      gift.disabled = false;
      gift.classList.remove("gift--open", "gift--shake");
    }
    if (reveal) reveal.hidden = true;
    if (count) count.hidden = true;
    if (num) num.textContent = "3";
  }

  function startCountdown() {
    const count = document.getElementById("countdown");
    const num = document.getElementById("countdownNum");
    const reveal = document.getElementById("reveal");
    const gift = document.getElementById("giftBtn");

    let n = 3;
    if (count) count.hidden = false;
    if (num) num.textContent = n;

    timer = setInterval(() => {
      n--;
      if (num) num.textContent = n;

      if (n <= 0) {
        clearInterval(timer);
        if (count) count.hidden = true;
        if (reveal) reveal.hidden = false;
        if (gift) gift.classList.add("gift--open");
      }
    }, 650);
  }

  function bindGift() {
    const gift = document.getElementById("giftBtn");
    const replay = document.getElementById("replayBtn");

    if (gift) {
      gift.addEventListener("click", () => {
        if (opened) return;
        opened = true;
        gift.disabled = true;
        gift.classList.add("gift--shake");
        setTimeout(startCountdown, 450);
      });
    }

    if (replay) replay.addEventListener("click", reset);
  }

  function init() {
    setText("year", new Date().getFullYear());
    initProfile();
    reset();
    bindGift();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
