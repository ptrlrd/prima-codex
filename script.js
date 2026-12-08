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

  /* Icon tray tooltips. Hover and focus are handled in CSS;
     this adds tap to toggle, Escape and click outside to close. */
  var tools = document.querySelectorAll(".tool");
  function closeTools(except) {
    tools.forEach(function (t) { if (t !== except) t.classList.remove("is-open"); });
  }
  tools.forEach(function (tool) {
    tool.addEventListener("click", function (e) {
      e.stopPropagation();
      closeTools(tool);
      tool.classList.toggle("is-open");
    });
  });
  document.addEventListener("click", function () { closeTools(null); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeTools(null);
  });

  /* Players / Devs tabs */
  document.querySelectorAll("[data-tabs]").forEach(function (group) {
    var tabs = Array.prototype.slice.call(group.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
    if (tabs.length) select(tabs[0], false);
  });
})();
