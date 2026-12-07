(function () {
  "use strict";

  var body = document.body;
  if (!body.classList.contains("home-page")) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".home-reveal"));

  if (!reduceMotion.matches) {
    body.classList.add("home-motion");

    if ("IntersectionObserver" in window) {
      revealItems.forEach(function (item) {
        item.classList.add("can-reveal");
      });

      var revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      }, {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.06
      });

      revealItems.forEach(function (item) {
        revealObserver.observe(item);
      });
    }
  }

  var newsArchive = document.getElementById("news-archive");
  var newsToggle = document.querySelector(".news-toggle");

  if (newsArchive && newsToggle) {
    var archivedNewsCount = newsArchive.querySelectorAll("li").length;
    newsArchive.classList.add("is-collapsible");
    newsToggle.hidden = false;

    newsToggle.addEventListener("click", function () {
      var isOpen = newsArchive.classList.toggle("is-open");
      newsToggle.setAttribute("aria-expanded", String(isOpen));
      newsToggle.querySelector(".news-toggle__label").textContent = isOpen
        ? "Show less"
        : "Earlier news (" + archivedNewsCount + ")";
    });
  }

  var navItems = Array.prototype.slice.call(
    document.querySelectorAll(".masthead__menu-item:not(.masthead__menu-item--lg) a")
  ).map(function (link) {
    var href = link.getAttribute("href");
    if (!href) return null;

    var url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin || url.pathname !== window.location.pathname) {
      return null;
    }

    return {
      link: link,
      sectionId: url.hash ? url.hash.slice(1) : ""
    };
  }).filter(function (item) {
    return item && (!item.sectionId || document.getElementById(item.sectionId));
  });

  function setActiveSection(activeId) {
    navItems.forEach(function (item) {
      var isActive = item.sectionId === activeId;
      item.link.classList.toggle("is-active", isActive);
      if (isActive) {
        item.link.setAttribute("aria-current", "location");
      } else {
        item.link.removeAttribute("aria-current");
      }
    });
  }

  var scrollQueued = false;

  function updateActiveSection() {
    var marker = window.scrollY + window.innerHeight * 0.28;
    var activeId = "";

    navItems.forEach(function (item) {
      if (!item.sectionId) return;
      var section = document.getElementById(item.sectionId);
      var sectionTop = section.getBoundingClientRect().top + window.scrollY;
      if (sectionTop <= marker) activeId = item.sectionId;
    });

    setActiveSection(activeId);
    scrollQueued = false;
  }

  function queueActiveSectionUpdate() {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(updateActiveSection);
  }

  if (navItems.length) {
    window.addEventListener("scroll", queueActiveSectionUpdate, { passive: true });
    window.addEventListener("resize", queueActiveSectionUpdate);
    updateActiveSection();
  }
}());
