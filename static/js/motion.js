/* TradeVault interaction motion: rolling page transitions and tactile feedback. */
(function () {
  "use strict";
  if (window.__tradeVaultMotionInstalled) return;
  window.__tradeVaultMotionInstalled = true;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var overlay;
  function getOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.className = "tv-transition-overlay";
    overlay.setAttribute("aria-hidden", "true");
    document.body.appendChild(overlay);
    return overlay;
  }
  function pressFeedback(target) {
    if (reduced || !target || !target.classList) return;
    target.classList.remove("tv-tap-press");
    void target.offsetWidth;
    target.classList.add("tv-tap-press");
    window.setTimeout(function () { target.classList.remove("tv-tap-press"); }, 520);
  }
  function rollTransition(destination) {
    if (reduced) { window.location.assign(destination); return; }
    var layer = getOverlay();
    layer.classList.remove("tv-roll-out");
    void layer.offsetWidth;
    layer.classList.add("tv-roll-out");
    document.body.classList.add("tv-page-leaving");
    window.setTimeout(function () { window.location.assign(destination); }, 620);
  }
  document.addEventListener("pointerdown", function (event) {
    var target = event.target.closest("button, .btn, .tv-btn, .nav-item, .stat-card, .chart-card, .tv-feature, .tv-stat, [data-motion-card]");
    if (target) pressFeedback(target);
  }, { passive: true });
  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[href]");
    if (!link) {
      var button = event.target.closest("button, .btn, .tv-btn");
      if (button && !button.matches("[type=submit]") && !button.closest("form.logout-form") && !reduced) {
        var flash = getOverlay();
        flash.classList.remove("tv-action-flash");
        void flash.offsetWidth;
        flash.classList.add("tv-action-flash");
        window.setTimeout(function () { flash.classList.remove("tv-action-flash"); }, 460);
      }
      return;
    }
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if ((link.target && link.target !== "_self") || link.hasAttribute("download")) return;
    var raw = link.getAttribute("href");
    if (!raw || raw.charAt(0) === "#" || raw.indexOf("javascript:") === 0 || link.closest("form")) return;
    var url;
    try { url = new URL(raw, window.location.href); } catch (_) { return; }
    if (url.origin !== window.location.origin || url.href === window.location.href) return;
    event.preventDefault();
    rollTransition(url.href);
  });
  window.addEventListener("pageshow", function () {
    document.body.classList.remove("tv-page-leaving");
    if (overlay) overlay.classList.remove("tv-roll-out", "tv-action-flash");
  });
})();