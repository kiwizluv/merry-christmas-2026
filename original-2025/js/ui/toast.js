/* =========================
   ui/toast.js
   Lightweight toast notifications
   Usage:
     Toast.show("Link copied!", { type: "success" });
   ========================= */

(function () {
  const STATE = {
    host: null,
    styleEl: null,
    queue: [],
    showing: false
  };

  function ensureStyle() {
    if (STATE.styleEl) return;

    const css = `
      .toast-host{
        position: fixed;
        z-index: 9999;
        left: 50%;
        bottom: 22px;
        transform: translateX(-50%);
        width: min(560px, calc(100% - 32px));
        display: grid;
        gap: 10px;
        pointer-events: none;
      }
      .toast{
        pointer-events: auto;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        border-radius: 16px;
        border: 1px solid rgba(255,255,255,0.16);
        background: rgba(255,255,255,0.08);
        backdrop-filter: blur(14px);
        box-shadow: 0 12px 30px rgba(0,0,0,0.45);
        color: rgba(247,242,232,0.95);
        animation: toastIn 0.28s ease both;
      }
      .toast__left{
        display: flex;
        align-items: flex-start;
        gap: 10px;
        min-width: 0;
      }
      .toast__icon{
        width: 28px;
        height: 28px;
        border-radius: 999px;
        display: grid;
        place-items: center;
        flex: 0 0 auto;
        border: 1px solid rgba(255,255,255,0.18);
        background: rgba(255,255,255,0.06);
      }
      .toast__msg{
        line-height: 1.35;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
      }
      .toast__close{
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 1px solid rgba(255,255,255,0.18);
        background: rgba(255,255,255,0.06);
        color: rgba(247,242,232,0.9);
        cursor: pointer;
      }
      .toast__close:hover{
        background: rgba(255,255,255,0.10);
      }
      .toast--success .toast__icon{
        border-color: rgba(74,222,128,0.35);
        box-shadow: 0 0 0 4px rgba(74,222,128,0.10);
      }
      .toast--error .toast__icon{
        border-color: rgba(255,90,95,0.35);
        box-shadow: 0 0 0 4px rgba(255,90,95,0.10);
      }
      .toast--info .toast__icon{
        border-color: rgba(215,181,109,0.35);
        box-shadow: 0 0 0 4px rgba(215,181,109,0.10);
      }
      @keyframes toastIn{
        from{ opacity: 0; transform: translateY(10px) scale(0.99); }
        to{ opacity: 1; transform: translateY(0) scale(1); }
      }
      @keyframes toastOut{
        from{ opacity: 1; transform: translateY(0) scale(1); }
        to{ opacity: 0; transform: translateY(10px) scale(0.99); }
      }
    `;

    const style = document.createElement("style");
    style.setAttribute("data-toast-style", "1");
    style.textContent = css;
    document.head.appendChild(style);
    STATE.styleEl = style;
  }

  function ensureHost() {
    if (STATE.host) return;

    const host = document.createElement("div");
    host.className = "toast-host";
    host.setAttribute("aria-live", "polite");
    host.setAttribute("aria-atomic", "true");
    document.body.appendChild(host);
    STATE.host = host;
  }

  function iconFor(type) {
    if (type === "success") return "✅";
    if (type === "error") return "⚠️";
    return "✨"; // info
  }

  function show(message, opts = {}) {
    const item = {
      message: String(message || ""),
      type: opts.type || "info",
      duration: typeof opts.duration === "number" ? opts.duration : 2600
    };
    STATE.queue.push(item);
    pump();
  }

  function pump() {
    if (STATE.showing) return;
    if (!STATE.queue.length) return;

    STATE.showing = true;
    ensureStyle();
    ensureHost();

    const { message, type, duration } = STATE.queue.shift();

    const toast = document.createElement("div");
    toast.className = `toast toast--${type}`;

    const left = document.createElement("div");
    left.className = "toast__left";

    const icon = document.createElement("div");
    icon.className = "toast__icon";
    icon.textContent = iconFor(type);

    const msg = document.createElement("div");
    msg.className = "toast__msg";
    msg.textContent = message;

    const closeBtn = document.createElement("button");
    closeBtn.className = "toast__close";
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.textContent = "✕";

    left.appendChild(icon);
    left.appendChild(msg);
    toast.appendChild(left);
    toast.appendChild(closeBtn);
    STATE.host.appendChild(toast);

    let closed = false;
    const close = () => {
      if (closed) return;
      closed = true;

      toast.style.animation = "toastOut 0.22s ease both";
      setTimeout(() => {
        toast.remove();
        STATE.showing = false;
        pump();
      }, 220);
    };

    closeBtn.addEventListener("click", close);

    setTimeout(close, duration);
  }

  window.Toast = { show };
})();
