(function () {
  const notices = document.querySelector(".demo-notices");
  function syncNoticeOffset() {
    const height = notices ? notices.offsetHeight : 0;
    document.documentElement.style.setProperty("--notice-offset", height + "px");
  }
  syncNoticeOffset();
  window.addEventListener("resize", syncNoticeOffset);

  const toggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-site-nav]");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const revealNodes = Array.from(document.querySelectorAll(".reveal:not(.hero-copy-inner)"));
  function showReveals() {
    document.documentElement.classList.remove("motion-ready");
    revealNodes.forEach(function (node) {
      node.classList.add("is-inview");
    });
  }
  function setupReveals() {
    if (reduceMotion.matches || !revealNodes.length || !("IntersectionObserver" in window)) {
      showReveals();
      return;
    }
    document.documentElement.classList.add("motion-ready");
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-inview");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
    revealNodes.forEach(function (node) {
      observer.observe(node);
    });
  }
  setupReveals();
  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener("change", function () {
      if (reduceMotion.matches) showReveals();
    });
  }

  const heroPhotos = Array.from(document.querySelectorAll(".hero-photo img"));
  function updateParallax() {
    if (reduceMotion.matches) {
      heroPhotos.forEach(function (img) {
        img.style.removeProperty("--parallax");
      });
      return;
    }
    heroPhotos.forEach(function (img) {
      const rect = img.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const shift = Math.max(-10, Math.min(10, (window.innerHeight / 2 - (rect.top + rect.height / 2)) * 0.025));
      img.style.setProperty("--parallax", shift.toFixed(2) + "px");
    });
  }
  if (heroPhotos.length) {
    updateParallax();
    window.addEventListener("scroll", updateParallax, { passive: true });
    window.addEventListener("resize", updateParallax);
    if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", updateParallax);
  }

  const alert = document.querySelector("[data-alert]");
  const dismiss = document.querySelector("[data-alert-dismiss]");
  if (alert && dismiss) {
    try {
      if (sessionStorage.getItem("mw-alert-dismissed") === "1") {
        alert.hidden = true;
      }
    } catch (err) {
      /* sessionStorage may be unavailable; the alert stays visible. */
    }
    dismiss.addEventListener("click", function () {
      alert.hidden = true;
      try {
        sessionStorage.setItem("mw-alert-dismissed", "1");
      } catch (err) {
        /* ignore */
      }
      const main = document.getElementById("main");
      if (main) main.focus();
    });
  }
})();
