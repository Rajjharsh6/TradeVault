/* TradeVault purpose-driven live motion.
   Motion is triggered by page load, scrolling, DOM updates and interaction.
   It does not run a continuous random background animation. */
(function () {
  "use strict";
  if (window.__tvLiveMotionInstalled) return;
  window.__tvLiveMotionInstalled = true;

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealObserver;

  function createScrollProgress() {
    if (document.querySelector(".tv-scroll-progress")) return;
    var progress = document.createElement("div");
    progress.className = "tv-scroll-progress";
    progress.setAttribute("aria-hidden", "true");
    document.body.appendChild(progress);

    var ticking = false;
    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progress.style.transform = "scaleX(" + ratio + ")";
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  function revealElements(root) {
    if (!root || typeof root.querySelectorAll !== "function") return;

    var selectors = [
      ".dash-welcome",
      ".overview-grid",
      ".dashboard-main-grid",
      ".dashboard-lower-grid",
      ".recent-trades-panel",
      ".stats-grid",
      ".charts-grid",
      ".profile-page-grid",
      ".profile-stats-grid",
      ".surface-card",
      ".overview-card",
      ".stat-card",
      ".chart-card",
      ".panel",
      ".tv-feature",
      ".tv-stat",
      ".tv-authcard",
      ".tv-cta",
      ".tv-preview"
    ];

    var revealElementsFound = [];
    if (root.nodeType === 1 && root.matches(selectors.join(","))) {
      revealElementsFound.push(root);
    }
    root.querySelectorAll(selectors.join(",")).forEach(function (element) {
      revealElementsFound.push(element);
    });

    revealElementsFound.forEach(function (element, index) {
      if (element.classList.contains("tv-reveal")) return;
      element.classList.add("tv-reveal");
      element.style.setProperty("--tv-delay", Math.min(index % 4, 3) * 70 + "ms");
      if (!reduced && revealObserver) revealObserver.observe(element);
      else element.classList.add("is-visible");
    });

    root.querySelectorAll("tbody tr").forEach(function (row, index) {
      if (row.classList.contains("tv-table-row-enter")) return;
      row.classList.add("tv-table-row-enter");
      row.style.setProperty("--tv-row-delay", Math.min(index, 12) * 28 + "ms");
    });
  }

  function markPageMotion() {
    document.documentElement.classList.add("tv-motion-ready");

    var pageRoot = document.querySelector(".app-shell") ||
      document.querySelector(".tv-site") ||
      document.querySelector(".tv-authwrap") ||
      document.querySelector("#tradevault-root");

    if (pageRoot) {
      pageRoot.classList.add("tv-page-enter");
    }

    var topbar = document.querySelector(".topbar");
    var nav = document.querySelector(".tv-nav");
    if (topbar) topbar.classList.add("tv-nav-enter");
    if (nav) nav.classList.add("tv-nav-enter");

    revealElements(document);
  }

  function start() {
    createScrollProgress();

    if (!reduced) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      }, {
        threshold: 0.08,
        rootMargin: "0px 0px -5% 0px"
      });
    }

    markPageMotion();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }

  var observer = new MutationObserver(function (records) {
    if (reduced) return;
    records.forEach(function (record) {
      record.addedNodes.forEach(function (node) {
        if (node.nodeType === 1) revealElements(node);
      });
    });
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

})();
