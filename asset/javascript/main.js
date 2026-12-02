const menuButton = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");
const mainContent = document.querySelector("main");
const backToTop = document.querySelector(".back-to-top");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (menuButton && siteNav) {
  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("is-open");
  };

  menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isExpanded));
    siteNav.classList.toggle("is-open", !isExpanded);
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });
}

const currentYear = document.querySelector("#current-year");
if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

if (backToTop) {
  const updateBackToTop = () => {
    const show = window.scrollY > 80;
    backToTop.classList.toggle("is-visible", show);
    backToTop.setAttribute("aria-hidden", String(!show));
    if (show) {
      backToTop.removeAttribute("tabindex");
    } else {
      backToTop.setAttribute("tabindex", "-1");
    }
  };

  updateBackToTop();
  window.addEventListener("scroll", updateBackToTop, { passive: true });
}

if (mainContent && !prefersReducedMotion) {
  document.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!link) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;

    const url = new URL(link.href, window.location.href);
    const isHttp = url.protocol === "http:" || url.protocol === "https:" || url.protocol === "file:";
    const sameOrigin = url.protocol === "file:" ? window.location.protocol === "file:" : url.origin === window.location.origin;
    if (!isHttp || !sameOrigin) return;
    if (url.pathname === window.location.pathname) return;

    event.preventDefault();
    mainContent.classList.add("is-leaving");
    window.setTimeout(() => {
      window.location.href = link.href;
    }, 180);
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      mainContent.classList.remove("is-leaving");
    }
  });
}
