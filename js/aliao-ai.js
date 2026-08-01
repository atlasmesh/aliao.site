(() => {
  const body = document.body;
  const header = document.querySelector("#siteHeader");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.querySelector("#mobileNav");
  const languageToggle = document.querySelector(".language-toggle");
  const languageMenu = document.querySelector("#languageMenu");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t = (value) => window.AliaoI18n?.t(value) || value;

  if (window.lucide) {
    window.lucide.createIcons({ attrs: { "aria-hidden": "true" } });
  }

  const syncHeader = () => header?.classList.toggle("scrolled", window.scrollY > 10);
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });

  const closeMenu = () => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", t("Open navigation"));
    mobileNav.hidden = true;
    body.classList.remove("menu-open");
  };

  menuToggle?.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? t("Close navigation") : t("Open navigation"));
    mobileNav.hidden = !open;
    body.classList.toggle("menu-open", open);
  });

  mobileNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => event.key === "Escape" && closeMenu());
  window.addEventListener("resize", () => window.innerWidth > 1120 && closeMenu());

  const closeLanguageMenu = () => {
    if (!languageToggle || !languageMenu) return;
    languageToggle.setAttribute("aria-expanded", "false");
    languageMenu.hidden = true;
  };

  languageToggle?.addEventListener("click", (event) => {
    event.stopPropagation();
    const open = languageToggle.getAttribute("aria-expanded") !== "true";
    languageToggle.setAttribute("aria-expanded", String(open));
    languageMenu.hidden = !open;
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".language-switcher")) closeLanguageMenu();
  });
  document.addEventListener("keydown", (event) => event.key === "Escape" && closeLanguageMenu());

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
      });
      const annual = button.dataset.billing === "annual";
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
