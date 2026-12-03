const siteHeader = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const siteNav = document.querySelector("#site-nav");
const themeToggle = document.querySelector(".theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');
const mainContent = document.querySelector("main");
const backToTop = document.querySelector(".back-to-top");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const applyTheme = (theme) => {
  const isDark = theme === "dark";
  if (isDark) {
    document.documentElement.dataset.theme = "dark";
  } else {
    delete document.documentElement.dataset.theme;
  }

  if (themeMeta) {
    themeMeta.setAttribute("content", isDark ? "#121212" : "#F0F0F0");
  }

  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
    const label = themeToggle.querySelector(".theme-toggle-label");
    if (label) {
      label.textContent = isDark ? "Light" : "Dark";
    }
  }
};

const getSavedTheme = () => {
  try {
    return localStorage.getItem("theme") === "dark" ? "dark" : "light";
  } catch {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  }
};

applyTheme(getSavedTheme());

const runThemeTransition = (nextTheme) => {
  const saveAndApply = () => {
    try {
      localStorage.setItem("theme", nextTheme);
    } catch {}
    applyTheme(nextTheme);
  };

  if (prefersReducedMotion || !themeToggle) {
    saveAndApply();
    return;
  }

  const rect = themeToggle.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const viewportW = Math.max(window.innerWidth, document.documentElement.clientWidth);
  const viewportH = Math.max(window.innerHeight, document.documentElement.clientHeight);
  const endRadius = Math.hypot(
    Math.max(x, viewportW - x),
    Math.max(y, viewportH - y)
  ) * 1.15;

  if (typeof document.startViewTransition === "function") {
    const transition = document.startViewTransition(() => {
      document.documentElement.classList.add("theme-transitioning");
      saveAndApply();
    });
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 500,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {});
    transition.finished
      .finally(() => {
        document.documentElement.classList.remove("theme-transitioning");
      })
      .catch(() => {});
    return;
  }

  const ripple = document.createElement("span");
  ripple.className = "theme-ripple";
  ripple.setAttribute("aria-hidden", "true");
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;
  ripple.style.width = `${endRadius * 2}px`;
  ripple.style.height = `${endRadius * 2}px`;
  ripple.style.background = nextTheme === "dark" ? "#121212" : "#F0F0F0";
  document.body.appendChild(ripple);

  requestAnimationFrame(() => {
    ripple.classList.add("is-expanding");
  });

  window.setTimeout(saveAndApply, 180);
  window.setTimeout(() => {
    ripple.remove();
  }, 560);
};

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    runThemeTransition(nextTheme);
  });
}

if (menuButton && siteNav) {
  const navBackdrop = document.createElement("div");
  navBackdrop.className = "nav-backdrop";
  navBackdrop.setAttribute("aria-hidden", "true");
  document.body.appendChild(navBackdrop);

  const setMenuState = (open) => {
    menuButton.setAttribute("aria-expanded", String(open));
    siteNav.classList.toggle("is-open", open);
    navBackdrop.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  };

  const closeMenu = () => setMenuState(false);

  menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
    setMenuState(!isExpanded);
  });

  navBackdrop.addEventListener("click", closeMenu);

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

  const mobileQuery = window.matchMedia("(max-width: 760px)");
  mobileQuery.addEventListener("change", (event) => {
    if (!event.matches) {
      closeMenu();
    }
  });
}

const currentYear = document.querySelector("#current-year");
if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

if (siteHeader) {
  let lastScrollY = Math.max(window.scrollY, 0);

  const updateHeader = () => {
    const currentScrollY = Math.max(window.scrollY, 0);
    const delta = currentScrollY - lastScrollY;
    const isMenuOpen = menuButton?.getAttribute("aria-expanded") === "true";

    siteHeader.classList.toggle("is-scrolled", currentScrollY > 10);

    if (currentScrollY <= 84 || isMenuOpen) {
      siteHeader.classList.remove("is-hidden");
      lastScrollY = currentScrollY;
      return;
    }

    if (delta > 6) {
      siteHeader.classList.add("is-hidden");
      lastScrollY = currentScrollY;
    } else if (delta < -4) {
      siteHeader.classList.remove("is-hidden");
      lastScrollY = currentScrollY;
    }
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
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

  backToTop.addEventListener("click", (event) => {
    event.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  });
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
    applyTheme(getSavedTheme());
    if (event.persisted) {
      mainContent.classList.remove("is-leaving");
    }
  });
}
