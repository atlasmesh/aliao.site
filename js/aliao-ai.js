(() => {
  const body = document.body;
  const header = document.querySelector("#siteHeader");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.querySelector("#mobileNav");
  const productMenu = document.querySelector(".nav-menu");
  const productToggle = productMenu?.querySelector(":scope > button");
  const languageToggle = document.querySelector(".language-toggle");
  const languageMenu = document.querySelector("#languageMenu");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t = (value) => window.AliaoI18n?.t(value) || value;

  document.querySelector(".skip-link")?.addEventListener("click", (event) => {
    const target = document.querySelector(event.currentTarget.hash);
    if (!target) return;
    target.tabIndex = -1;
    target.focus();
  });

  const iconScript = document.createElement("script");
  iconScript.src = "https://unpkg.com/lucide@0.468.0/dist/umd/lucide.min.js";
  iconScript.async = true;
  iconScript.addEventListener("load", () => window.lucide?.createIcons({ attrs: { "aria-hidden": "true" } }), { once: true });
  document.head.append(iconScript);

  const syncHeader = () => header?.classList.toggle("scrolled", window.scrollY > 10);
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });

  const closeMenu = (restoreFocus = false) => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", t("Open navigation"));
    mobileNav.hidden = true;
    body.classList.remove("menu-open");
    if (restoreFocus) menuToggle.focus();
  };

  menuToggle?.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? t("Close navigation") : t("Open navigation"));
    mobileNav.hidden = !open;
    body.classList.toggle("menu-open", open);
  });

  mobileNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => closeMenu()));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") closeMenu(true);
  });
  window.addEventListener("resize", () => window.innerWidth > 1120 && closeMenu());

  productMenu?.setAttribute("data-navigation-ready", "");
  productToggle?.addEventListener("click", () => productToggle.setAttribute("aria-expanded", "true"));
  productMenu?.addEventListener("focusin", () => productToggle?.setAttribute("aria-expanded", "true"));
  productMenu?.addEventListener("focusout", () => queueMicrotask(() => {
    if (!productMenu.contains(document.activeElement) && !productMenu.matches(":hover")) productToggle?.setAttribute("aria-expanded", "false");
  }));
  productMenu?.addEventListener("pointerenter", () => productToggle?.setAttribute("aria-expanded", "true"));
  productMenu?.addEventListener("pointerleave", () => {
    if (!productMenu.contains(document.activeElement)) productToggle?.setAttribute("aria-expanded", "false");
  });

  const closeLanguageMenu = (restoreFocus = false) => {
    if (!languageToggle || !languageMenu) return;
    languageToggle.setAttribute("aria-expanded", "false");
    languageMenu.hidden = true;
    if (restoreFocus) languageToggle.focus();
  };

  languageToggle?.addEventListener("click", (event) => {
    event.stopPropagation();
    const open = languageToggle.getAttribute("aria-expanded") !== "true";
    languageToggle.setAttribute("aria-expanded", String(open));
    languageMenu.hidden = !open;
  });
  languageToggle?.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown") return;
    event.preventDefault();
    languageToggle.setAttribute("aria-expanded", "true");
    languageMenu.hidden = false;
    languageMenu.querySelector("a")?.focus();
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".language-switcher")) closeLanguageMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (productToggle?.getAttribute("aria-expanded") === "true") {
      productToggle.focus();
      productToggle.setAttribute("aria-expanded", "false");
    }
    if (languageToggle?.getAttribute("aria-expanded") === "true") closeLanguageMenu(true);
  });

  const revealItems = document.querySelectorAll(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.09, rootMargin: "0px 0px -45px" },
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  document.querySelectorAll(".billing-toggle button").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".billing-toggle button").forEach((item) => {
        item.classList.toggle("active", item === button);
        item.setAttribute("aria-pressed", String(item === button));
      });
      const annual = button === button.parentElement.lastElementChild;
      document.querySelectorAll("[data-monthly][data-annual]").forEach((price) => {
        price.textContent = annual ? price.dataset.annual : price.dataset.monthly;
      });
    });
  });

  document.querySelectorAll(".faq-list details").forEach((details) => {
    details.addEventListener("toggle", () => {
      if (!details.open) return;
      document.querySelectorAll(".faq-list details").forEach((item) => {
        if (item !== details) item.open = false;
      });
    });
  });

  if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    const heroProduct = document.querySelector(".hero-product");
    heroProduct?.addEventListener("pointermove", (event) => {
      const rect = heroProduct.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      heroProduct.style.transform = `perspective(1400px) rotateX(${-y * 1.3}deg) rotateY(${x * 1.5}deg)`;
    });
    heroProduct?.addEventListener("pointerleave", () => {
      heroProduct.style.transform = "perspective(1400px) rotateX(0) rotateY(0)";
    });
  }
})();
