import { animate, inView, scroll } from "https://cdn.jsdelivr.net/npm/motion@15.0.1/+esm";

(() => {
  "use strict";
  if (window.__tradeVaultMotionDev) return;
  window.__tradeVaultMotionDev = true;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const active = [];
  const roots = ".app-shell, .tv-site, .tv-authwrap";
  let cancelScroll = null;

  function run(element, values, options) {
    const control = animate(element, values, options);
    active.push(control);
    return control;
  }

  function mount(root) {
    if (root.querySelector(":scope > .tv-motion-scene")) return;
    const scene = document.createElement("div");
    scene.className = "tv-motion-scene";
    scene.setAttribute("aria-hidden", "true");
    ["orb-a", "orb-b", "orb-c", "ribbon", "grid"].forEach((name) => {
      const layer = document.createElement("span");
      layer.className = "tv-motion-" + name;
      scene.appendChild(layer);
    });
    root.prepend(scene);
    if (reduced.matches) return;

    const [a, b, c, ribbon, grid] = scene.children;
    run(a, { x: ["-4%", "27%", "-4%"], y: ["0%", "23%", "0%"], scale: [.88, 1.13, .88] },
      { duration: 23, repeat: Infinity, ease: "easeInOut" });
    run(b, { x: ["7%", "-24%", "7%"], y: ["-5%", "21%", "-5%"], scale: [.9, 1.12, .9] },
      { duration: 29, repeat: Infinity, ease: "easeInOut" });
    run(c, { x: ["-10%", "15%", "-10%"], y: ["0%", "-26%", "0%"], scale: [.92, 1.16, .92] },
      { duration: 34, repeat: Infinity, ease: "easeInOut" });
    run(ribbon, { rotate: [0, 360] }, { duration: 72, repeat: Infinity, ease: "linear" });
    run(grid, { opacity: [.16, .32, .16], x: ["-1.5%", "1.5%", "-1.5%"] },
      { duration: 18, repeat: Infinity, ease: "easeInOut" });
  }

  function animatePage(root) {
    if (reduced.matches || root.dataset.motionReady === "true") return;
    root.dataset.motionReady = "true";

    const title = root.querySelector(".page-title, .tv-hero h1, .tv-authcard h1");
    if (title) run(title, { opacity: [0, 1], y: [18, 0], filter: ["blur(7px)", "blur(0px)"] },
      { duration: .85, ease: [.2, .75, .2, 1] });

    root.querySelectorAll(".stat-card, .chart-card, .overview-card, .surface-card, .tv-feature, .tv-stat")
      .forEach((card, index) => run(card,
        { y: [0, index % 2 ? -4 : -6, 0], rotateX: [0, .35, 0] },
        { duration: 7 + (index % 4) * 1.15, repeat: Infinity, ease: "easeInOut", delay: (index % 5) * -.7 }));

    const preview = root.querySelector(".tv-preview");
    if (preview) run(preview, { y: [0, -13, 0], rotateZ: [0, .35, 0] },
      { duration: 9, repeat: Infinity, ease: "easeInOut" });
    const dash = root.querySelector(".tv-dash");
    if (dash) run(dash, { rotateY: [-6, -2.5, -6], rotateX: [2.5, .5, 2.5], y: [0, -8, 0] },
      { duration: 13, repeat: Infinity, ease: "easeInOut" });

    const sidebar = root.querySelector(".sidebar");
    if (sidebar) {
      const mark = sidebar.querySelector(".brand-mark");
      if (mark) run(mark, { rotate: [0, 4, 0, -4, 0], scale: [1, 1.035, 1] },
        { duration: 8, repeat: Infinity, ease: "easeInOut" });
      const activeLink = sidebar.querySelector(".nav-item.active");
      if (activeLink) run(activeLink,
        { boxShadow: ["0 0 0 rgba(199,166,106,0)", "0 0 22px rgba(199,166,106,.16)", "0 0 0 rgba(199,166,106,0)"] },
        { duration: 4.5, repeat: Infinity, ease: "easeInOut" });
    }

    const topbar = root.querySelector(".topbar");
    if (topbar) run(topbar,
      { backgroundColor: ["rgba(15,20,32,.60)", "rgba(30,37,29,.76)", "rgba(15,20,32,.60)"] },
      { duration: 16, repeat: Infinity, ease: "easeInOut" });

    const authCard = root.querySelector(".tv-authcard");
    if (authCard) run(authCard, { y: [0, -6, 0] },
      { duration: 8, repeat: Infinity, ease: "easeInOut" });
    const authVisual = root.querySelector(".tv-authvisual");
    if (authVisual) run(authVisual, { backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"] },
      { duration: 22, repeat: Infinity, ease: "easeInOut" });

    root.querySelectorAll(".tv-chart path[fill='none'], .tv-chart polyline").forEach((path) =>
      run(path, { pathLength: [0, 1] },
        { duration: 3.2, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }));

    root.querySelectorAll(".content > *, .tv-cta, .tv-sectionhead")
      .forEach((element) => inView(element, (target) => {
        run(target, { opacity: [0, 1], y: [22, 0], scale: [.985, 1] },
          { duration: .72, ease: [.2, .75, .2, 1] });
      }, { amount: .12 }));
  }

  function scan(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.matches?.(roots)) { mount(node); animatePage(node); }
    node.querySelectorAll?.(roots).forEach((root) => { mount(root); animatePage(root); });
  }

  function setupScroll() {
    if (reduced.matches || document.querySelector(".tv-motion-progress")) return;
    const progress = document.createElement("div");
    progress.className = "tv-motion-progress";
    progress.setAttribute("aria-hidden", "true");
    document.body.appendChild(progress);
    const progressAnimation = animate(progress, { scaleX: [0, 1] }, { ease: "linear" });
    active.push(progressAnimation);
    cancelScroll = scroll(progressAnimation);
  }

  function setupPress() {
    if (reduced.matches) return;
    document.addEventListener("pointerdown", (event) => {
      const target = event.target.closest("button, .btn, .tv-btn, .nav-item, [data-motion-card]");
      if (!target || target.disabled) return;
      run(target, { scale: [.965, 1.012, 1] },
        { type: "spring", stiffness: 520, damping: 23, mass: .7 });
    }, { passive: true });
  }

  function setupNavigation() {
    document.addEventListener("click", (event) => {
      const link = event.target.closest("a[href]");
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey || (link.target && link.target !== "_self") ||
          link.hasAttribute("download") || link.closest("form")) return;
      const raw = link.getAttribute("href");
      if (!raw || raw.startsWith("#") || raw.startsWith("javascript:")) return;
      let destination;
      try { destination = new URL(raw, location.href); } catch { return; }
      if (destination.origin !== location.origin || destination.href === location.href || reduced.matches) return;

      event.preventDefault();
      const curtain = document.createElement("div");
      curtain.className = "tv-motion-curtain";
      curtain.setAttribute("aria-hidden", "true");
      document.body.appendChild(curtain);
      animate(curtain, { clipPath: ["circle(0% at 50% 50%)", "circle(150% at 50% 50%)"] },
        { duration: .58, ease: [.72, 0, .28, 1] }).then(() => location.assign(destination.href));
    });
  }

  function start() {
    document.querySelectorAll(roots).forEach((root) => { mount(root); animatePage(root); });
    setupScroll();
    setupPress();
    setupNavigation();

    const observer = new MutationObserver((records) =>
      records.forEach((record) => record.addedNodes.forEach(scan)));
    observer.observe(document.documentElement, { childList: true, subtree: true });

    document.addEventListener("visibilitychange", () =>
      active.forEach((control) => document.hidden ? control.pause() : control.play()), { passive: true });

    reduced.addEventListener?.("change", (event) => {
      if (event.matches) {
        active.forEach((control) => control.stop());
        cancelScroll?.();
        cancelScroll = null;
        document.querySelector(".tv-motion-progress")?.remove();
      } else {
        document.querySelectorAll(roots).forEach((root) => {
          delete root.dataset.motionReady;
          root.querySelector(":scope > .tv-motion-scene")?.remove();
          mount(root);
          animatePage(root);
        });
        setupScroll();
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
