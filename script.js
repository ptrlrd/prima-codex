/* Prima Codex, minimal interactivity */
(function () {
  "use strict";

  /* Footer year */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Nav shadow on scroll */
  var nav = document.getElementById("nav");
  function onScroll() {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu toggle */
  var toggle = document.getElementById("navToggle");
  var menu = document.getElementById("mobileMenu");
  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
      menu.hidden = open;
    });
    /* Close on link click */
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
        menu.hidden = true;
      });
    });
  }

  /* Scroll-reveal */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var els = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    els.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* Live hero stats from the Spire Codex API.
     Falls back silently to the hardcoded numbers if anything fails. */
  var statEls = document.querySelectorAll("[data-stat]");
  if (statEls.length && "fetch" in window) {
    var API = "https://spire-codex.com/api";

    function setStat(key, value) {
      if (typeof value !== "number" || !isFinite(value)) return;
      statEls.forEach(function (el) {
        if (el.getAttribute("data-stat") === key) {
          el.textContent = value.toLocaleString();
        }
      });
    }

    fetch(API + "/stats?channel=beta")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d) return;
        setStat("cards", d.cards);
        setStat("relics", d.relics);
        setStat("monsters", d.monsters);
      })
      .catch(function () { /* keep fallback */ });

    fetch(API + "/languages?channel=beta")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (Array.isArray(d)) setStat("languages", d.length);
      })
      .catch(function () { /* keep fallback */ });

    /* Miracle Parade language count from its public API. */
    fetch("https://api.miracleparade.com/v1")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (d && Array.isArray(d.locales)) setStat("parade-languages", d.locales.length);
      })
      .catch(function () { /* keep fallback */ });
  }
})();
