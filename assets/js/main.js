/**
 * Page interactions: navigation, asset filters, chat buttons, scroll reveals.
 */
(function () {
  "use strict";

  /* ---------- Placeholder links ----------
     Knowledge-base destinations are design placeholders for now, so they must
     not navigate or add a hash to the URL. */
  document.querySelectorAll("a[data-placeholder]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
    });
  });

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });

  /* ---------- Sticky header state ---------- */
  var header = document.querySelector("[data-header]");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Mobile navigation ---------- */
  var nav = document.getElementById("primary-nav");
  var navToggle = document.querySelector("[data-nav-toggle]");

  if (nav && navToggle) {
    var icon = navToggle.querySelector("use");

    var setNav = function (open) {
      nav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (icon) icon.setAttribute("href", open ? "#i-close" : "#i-menu");
    };

    navToggle.addEventListener("click", function () {
      setNav(!nav.classList.contains("is-open"));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setNav(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) setNav(false);
    });
  }

  /* ---------- Asset filters ---------- */
  var chips = document.querySelectorAll("[data-filter]");
  var rows = document.querySelectorAll(".market-table tbody tr");

  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var filter = chip.dataset.filter;

      chips.forEach(function (other) {
        var active = other === chip;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });

      rows.forEach(function (row) {
        var networks = (row.dataset.networks || "").split(" ");
        var match = filter === "all" || networks.indexOf(filter) !== -1;
        row.classList.toggle("is-hidden", !match);
      });
    });
  });

  /* ---------- Live chat ---------- */
  var toast = document.querySelector("[data-toast]");
  var toastTimer;

  function showToast() {
    if (!toast) return;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 9000);
  }

  function hideToast() {
    if (toast) toast.hidden = true;
  }

  var toastClose = document.querySelector("[data-toast-close]");
  if (toastClose) toastClose.addEventListener("click", hideToast);

  document.querySelectorAll("[data-chat-open]").forEach(function (button) {
    button.addEventListener("click", function () {
      var chat = window.TronLinkLiveChat;
      if (!chat || !chat.isConfigured()) {
        showToast();
        return;
      }
      chat.open().catch(function (error) {
        showToast();
        if (window.console && console.warn) {
          console.warn(error.message);
        }
      });
    });
  });

  /* ---------- Scroll reveals ---------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var targets = document.querySelectorAll(
    ".section__head, .market-card, .network-card, .topic-card, .security-card, .answer-link, .chat-card, .hero__panel"
  );

  if (!reduceMotion && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    targets.forEach(function (target, index) {
      target.setAttribute("data-reveal", "");
      target.style.transitionDelay = Math.min(index % 4, 3) * 60 + "ms";
      observer.observe(target);
    });
  }

  /* ---------- Nav highlight ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav__link"));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.charAt(0) === "#" && id.length > 1 ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (link) {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") === "#" + entry.target.id
            );
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    sections.forEach(function (section) {
      spy.observe(section);
    });
  }
})();
