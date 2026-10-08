/**
 * =========================================================
 * Aliao AI Official Website
 * Navigation + FAQ Accordion + Modal System + Reveal + Animations
 * =========================================================
 */

(function () {
  document.documentElement.classList.add("js");

  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => Array.from(p.querySelectorAll(s));
  const body = document.body;
  const BIZ_LINKS = {
    iosDownload: "https://app.7688.us/jianliao",
    androidDownload: "https://app.7688.us/jianliao",
    consoleDemo: "https://web.jianliao.net",
    webDemo: "https://app.aliao.site/",
    consoleBlocked: "/403.html",
    docs: "https://docs.aliao.site",
    telegram: "https://t.me/aliaoai",
    notice: "/index.html#faq"
  };
  const WECHAT_ID = "jianliao_im";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ============== Modal System ==============
  class ModalManager {
    constructor() {
      this.modals = new Map();
      this.activeModal = null;
      this.modalEl = null;
      this.lastFocusedEl = null;
      this.boundKeydownHandler = (e) => this.handleKeydown(e);
      this.init();
    }

    init() {
      if (!$("#modalContainer")) {
        const container = document.createElement("div");
        container.id = "modalContainer";
        body.appendChild(container);
      }

      this.registerModals();

      // Only trigger on buttons NOT inside #modalContainer
      body.addEventListener("click", (e) => {
        if (e.target.closest("#modalContainer")) return;
        if (e.target.closest(".modal-close")) return;

        const btn = e.target.closest("[data-modal-id], [data-action]");
        if (btn) {
          e.preventDefault();
          e.stopPropagation();
          const key = btn.dataset.modalId || btn.dataset.action;
          if (this.handleBusinessAction(key)) return;
          this.open(key);
        }
      });

      body.addEventListener("keydown", (e) => {
        const trigger = e.target.closest("[data-modal-id][role='button']");
        if (!trigger) return;
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        trigger.click();
      });

      document.addEventListener("keydown", this.boundKeydownHandler);
    }

    registerModals() {
      const modalConfigs = {
        wechat_contact: {
          title: "微信商务咨询",
          description: "这是微信专用入口，可直接复制微信号并在微信添加。",
          subtitle: "微信咨询",
          content: '<div class="modal-doc-content">' +
            '<p class="modal-qr-wrap"><img class="modal-qr-image" src="/imges/wx_xiaomeng.png" width="161" height="162" alt="微信商务咨询二维码" loading="lazy" decoding="async"></p>' +
            '<p><strong>微信号：</strong><span id="wechatIdText">' + WECHAT_ID + "</span></p>" +
            '<p class="modal-note">请在微信中搜索并添加上方微信号。</p>' +
            '<button class="btn btn-primary btn-full" type="button" id="copyWechatBtn">复制微信号</button>' +
            '<p class="modal-note modal-note--spaced">移动端可尝试直接打开微信：<a class="modal-inline-link" href="weixin://">weixin://</a></p>' +
            "</div>"
        },
        contact_panel: {
          title: "联系我们",
          description: "选择最方便的方式快速对接。",
          subtitle: "商务咨询",
          modalClass: "modal-contact-panel",
          content: '<div class="modal-doc-content contact-panel">' +
            '<section class="contact-item">' +
            '<h4>电话咨询</h4>' +
            '<a class="contact-row contact-link" href="tel:4008888888">' +
            '<span class="contact-main">400-888-8888</span><span class="contact-side">24h 内响应</span></a>' +
            "</section>" +
            '<section class="contact-item">' +
            '<h4>商务邮箱</h4>' +
            '<a class="contact-row contact-link" href="mailto:sales@aliao.site">' +
            '<span class="contact-main">sales@aliao.site</span><span class="contact-side">24h 内响应</span></a>' +
            "</section>" +
            '<section class="contact-item">' +
            '<h4>TG 在线</h4>' +
            '<a class="contact-row contact-link" href="https://t.me/aliaoai" target="_blank" rel="noopener noreferrer">' +
            '<span class="contact-main">点击发起对话</span><span class="contact-side">支持售前/售后</span></a>' +
            "</section>" +
            '<section class="contact-item">' +
            '<h4>官方客服</h4>' +
            '<div class="contact-row">' +
            '<span class="contact-main" id="contactServiceId">123456</span>' +
            '<button class="btn btn-outline contact-copy-btn" type="button" id="contactCopyBtn">复制</button>' +
            "</div>" +
            "</section>" +
            '<div class="contact-panel-actions">' +
            '<button class="btn btn-outline" type="button" id="contactCloseBtn">关闭</button>' +
            "</div>" +
            "</div>"
        },
        demo_hub: {
          title: "下载客户端",
          description: "",
          subtitle: "",
          modalClass: "modal-demo-hub",
          demoHub: true,
          content: '<div class="modal-doc-content demo-hub-grid">' +
            '<a class="demo-hub-card" data-download="0" href="' + BIZ_LINKS.webDemo + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="demo-hub-icon demo-logo demo-logo--demo">DEMO</span>' +
            '<h4>网页端 Demo</h4><p>浏览器直接体验</p></a>' +
            '<a class="demo-hub-card" data-download="0" href="' + BIZ_LINKS.consoleDemo + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="demo-hub-icon demo-logo demo-logo--demo">DEMO</span>' +
            '<h4>电脑端 Demo</h4><p>Windows / macOS 体验</p></a>' +
            '<a class="demo-hub-card" data-download="1" href="' + BIZ_LINKS.iosDownload + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="demo-hub-icon demo-logo demo-logo--apple">A</span><h4>iOS · App Store</h4></a>' +
            '<a class="demo-hub-card" data-download="1" href="' + BIZ_LINKS.androidDownload + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="demo-hub-icon demo-logo demo-logo--huawei">H</span><h4>华为应用市场</h4></a>' +
            '<a class="demo-hub-card" data-download="1" href="' + BIZ_LINKS.androidDownload + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="demo-hub-icon demo-logo demo-logo--qq">Q</span><h4>腾讯应用宝</h4></a>' +
            '<a class="demo-hub-card" data-download="1" href="' + BIZ_LINKS.androidDownload + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="demo-hub-icon demo-logo demo-logo--mi">Mi</span><h4>Android 下载</h4></a>' +
            '<a class="demo-hub-card" data-download="1" href="' + BIZ_LINKS.androidDownload + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="demo-hub-icon demo-logo demo-logo--vivo">vivo</span><h4>vivo 应用商店</h4></a>' +
            '<a class="demo-hub-card" data-download="1" href="' + BIZ_LINKS.androidDownload + '" target="_blank" rel="noopener noreferrer">' +
            '<span class="demo-hub-icon demo-logo demo-logo--honor">HONOR</span><h4>荣耀应用市场</h4></a>' +
            "</div>"
        },
      };

      Object.keys(modalConfigs).forEach((key) => {
        this.modals.set(key, modalConfigs[key]);
      });
    }

    handleBusinessAction(key) {
      const demoHubKeys = new Set([
        "trial",
        "idx_hero_try",
        "idx_header_trial",
        "idx_cta_start",
        "prc_header_trial",
        "prc_cta_consult",
        "idx_demo_app",
        "app_download"
      ]);

      if (demoHubKeys.has(key)) {
        this.open("demo_hub");
        return true;
      }

      const contactKeys = new Set([
        "sales",
        "idx_hero_quote",
        "idx_header_custom",
        "idx_cta_contact",
        "prc_header_custom",
        "prc_card_intl",
        "prc_card_standard",
        "prc_card_custom"
      ]);
      if (contactKeys.has(key)) {
        this.open("contact_panel");
        setTimeout(() => {
          const copyBtn = $("#contactCopyBtn");
          const closeBtn = $("#contactCloseBtn");
          copyBtn?.addEventListener("click", async () => {
            const val = $("#contactServiceId")?.textContent?.trim() || "123456";
            try {
              await navigator.clipboard.writeText(val);
              copyBtn.textContent = "已复制";
            } catch (_) {
              copyBtn.textContent = "复制失败";
            }
          });
          closeBtn?.addEventListener("click", () => this.closeActive(), { once: true });
        }, 0);
        return true;
      }

      const linkActions = new Map([
        ["idx_demo_web", BIZ_LINKS.webDemo],
        ["idx_demo_console", BIZ_LINKS.consoleBlocked],
        ["web_demo_access", BIZ_LINKS.webDemo],
        ["console_demo_access", BIZ_LINKS.consoleBlocked],
        ["doc", BIZ_LINKS.docs],
        ["prc_cta_doc", BIZ_LINKS.docs],
        ["idx_float_telegram", BIZ_LINKS.telegram],
        ["prc_float_telegram", BIZ_LINKS.telegram],
        ["idx_float_notice", BIZ_LINKS.notice],
        ["prc_float_notice", BIZ_LINKS.notice]
      ]);

      if (key === "idx_float_wechat" || key === "prc_float_wechat") {
        this.open("wechat_contact");
        setTimeout(() => {
          const copyBtn = $("#copyWechatBtn");
          if (!copyBtn) return;
          copyBtn.onclick = async () => {
            try {
              await navigator.clipboard.writeText(WECHAT_ID);
              copyBtn.textContent = "已复制微信号";
            } catch (_) {
              copyBtn.textContent = "复制失败，请手动复制";
            }
          };
        }, 0);
        return true;
      }

      const url = linkActions.get(key);
      if (!url) return false;

      const openInNewTab =
        key === "idx_demo_web" ||
        key === "idx_demo_console" ||
        key === "web_demo_access" ||
        key === "console_demo_access" ||
        key === "doc" ||
        key === "prc_cta_doc" ||
        key.indexOf("telegram") !== -1;
      if (openInNewTab) {
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        window.location.href = url;
      }
      return true;
    }

    open(action) {
      if (this.activeModal === action) return;
      if (this.activeModal) this.closeActive();

      const config = this.modals.get(action);
      if (!config) return;

      // Ensure mobile nav is fully closed before showing modal.
      const nav = $(".nav");
      const navMask = $(".nav-mask");
      body.classList.remove("nav-open");
      nav?.classList.remove("open");
      navMask?.classList.remove("show");
      if (nav) nav.setAttribute("aria-hidden", "true");
      const navToggle = $("#navToggle");
      if (navToggle) navToggle.setAttribute("aria-expanded", "false");

      const modal = this.createModal(config);
      const container = $("#modalContainer");
      container.innerHTML = "";
      container.appendChild(modal);
      this.modalEl = modal;
      this.lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;

      // Lock body scroll
      body.style.overflow = "hidden";
      body.classList.add("modal-open");
      document.documentElement.classList.add("modal-open");

      // Trigger entrance animation
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          modal.classList.add("visible");
          const focusable = this.getFocusableElements(modal);
          if (focusable.length) focusable[0].focus();
        });
      });

      this.activeModal = action;
    }

    createModal(config) {
      const modal = document.createElement("div");
      modal.className = "modal";
      if (config.modalClass) modal.classList.add(config.modalClass);
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");

      // Overlay
      const overlay = document.createElement("div");
      overlay.className = "modal-overlay";
      overlay.addEventListener("click", () => this.closeActive());

      // Content wrapper
      const content = document.createElement("div");
      content.className = "modal-content";
      // Prevent clicks on content from closing
      content.addEventListener("click", (e) => e.stopPropagation());

      // Header
      const header = document.createElement("div");
      header.className = "modal-header";

      const titleGroup = document.createElement("div");

      const subtitle = document.createElement("div");
      subtitle.className = "modal-subtitle";
      subtitle.textContent = config.subtitle;

      const title = document.createElement("h2");
      title.className = "modal-title";
      title.textContent = config.title;
      const titleId = "modal-title-" + Date.now();
      title.id = titleId;
      modal.setAttribute("aria-labelledby", titleId);

      const desc = document.createElement("p");
      desc.className = "modal-description";
      desc.textContent = config.description;
      if (config.description) {
        const descriptionId = "modal-description-" + Date.now();
        desc.id = descriptionId;
        modal.setAttribute("aria-describedby", descriptionId);
      }

      titleGroup.appendChild(subtitle);
      titleGroup.appendChild(title);
      titleGroup.appendChild(desc);

      const closeBtn = document.createElement("button");
      closeBtn.className = "modal-close";
      closeBtn.innerHTML = "&times;";
      closeBtn.setAttribute("aria-label", "关闭");
      closeBtn.type = "button";
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.closeActive();
      });

      header.appendChild(titleGroup);
      header.appendChild(closeBtn);

      // Body
      const modalBody = document.createElement("div");
      modalBody.className = "modal-body";

      if (config.content) {
        modalBody.innerHTML = config.content;
        if (config.demoHub) {
          modalBody.addEventListener("click", (e) => {
            const card = e.target.closest("[data-download]");
            if (!card) return;
            e.preventDefault();
            const href = card.getAttribute("href");
            if (href) window.open(href, "_blank", "noopener,noreferrer");
            this.closeActive();
          });
        }
      }

      content.appendChild(header);
      content.appendChild(modalBody);

      modal.appendChild(overlay);
      modal.appendChild(content);

      return modal;
    }

    closeActive() {
      if (!this.activeModal) return;
      const focusTarget = this.lastFocusedEl;

      if (this.modalEl) {
        this.modalEl.classList.remove("visible");
        this.modalEl.classList.add("closing");
        setTimeout(() => {
          const container = $("#modalContainer");
          if (container) container.innerHTML = "";
          this.modalEl = null;
          focusTarget?.focus();
        }, 300);
      } else {
        focusTarget?.focus();
      }

      body.style.overflow = "";
      body.classList.remove("modal-open");
      document.documentElement.classList.remove("modal-open");
      this.activeModal = null;
      this.lastFocusedEl = null;
    }

    handleKeydown(e) {
      if (e.key === "Escape") this.closeActive();
      if (e.key !== "Tab" || !this.modalEl || !this.activeModal) return;

      const focusable = this.getFocusableElements(this.modalEl);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    }

    getFocusableElements(root) {
      return $$(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        root
      ).filter((el) => el.offsetParent !== null);
    }
  }

  // ============== Navigation ==============
  class NavManager {
    constructor() {
      this.nav = $(".nav");
      this.navToggle = $("#navToggle");
      this.navClose = $(".nav-close", this.nav || document);
      this.breakpointDesktop = window.matchMedia("(min-width: 960px)");
      this.handleOutsidePointer = (e) => {
        if (!this.nav || !this.nav.classList.contains("open")) return;
        const target = e.target;
        const path = typeof e.composedPath === "function" ? e.composedPath() : [];
        const inNav = path.includes(this.nav) || (target instanceof Element && !!target.closest(".nav"));
        const onToggle = path.includes(this.navToggle) || (target instanceof Element && !!target.closest("#navToggle"));
        if (inNav || onToggle) return;
        this.close();
      };
      this.init();
    }

    init() {
      if (!this.nav || !this.navToggle) return;
      this.nav.setAttribute("aria-hidden", "true");

      let mask = $(".nav-mask");
      if (!mask) {
        mask = document.createElement("div");
        mask.className = "nav-mask";
        body.appendChild(mask);
      }

      this.navToggle.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.toggle();
      });

      if (this.navClose) {
        this.navClose.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.close();
        });
      }

      mask.addEventListener("click", () => this.close(true));
      mask.addEventListener("touchstart", () => this.close(true), { passive: true });
      $$(".nav a").forEach((a) => a.addEventListener("click", () => this.close()));
      this.nav.addEventListener("click", (e) => e.stopPropagation());
      document.addEventListener("pointerdown", this.handleOutsidePointer, true);
      document.addEventListener("click", this.handleOutsidePointer, true);
      document.addEventListener("touchend", this.handleOutsidePointer, true);
      this.breakpointDesktop.addEventListener("change", (e) => {
        if (e.matches) this.close();
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && this.nav.classList.contains("open")) this.close(true);
      });

      // Ensure clean initial state on mobile browsers with bfcache/history restore.
      this.close();
    }

    toggle() {
      this.nav.classList.contains("open") ? this.close() : this.open();
    }

    open() {
      body.classList.add("nav-open");
      this.nav.classList.add("open");
      const mask = $(".nav-mask");
      mask.classList.add("show");
      mask.style.pointerEvents = "";
      this.navToggle.setAttribute("aria-expanded", "true");
      this.nav.setAttribute("aria-hidden", "false");
      this.navClose?.focus();
    }

    close(restoreFocus = false) {
      body.classList.remove("nav-open");
      this.nav.classList.remove("open");
      const mask = $(".nav-mask");
      if (mask) {
        mask.classList.remove("show");
        mask.style.pointerEvents = "";
      }
      this.navToggle.setAttribute("aria-expanded", "false");
      this.nav.setAttribute("aria-hidden", "true");
      if (restoreFocus) this.navToggle.focus();
    }
  }

  // ============== Header Scroll ==============
  class HeaderManager {
    constructor() {
      this.header = $(".header");
      this.lastScroll = 0;
      this.init();
    }

    init() {
      if (!this.header) return;

      const onScroll = () => {
        const y = window.scrollY;
        this.header.classList.toggle("scrolled", y > 10);
      };

      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
  }

  // ============== Section Reveal with stagger ==============
  class SectionRevealManager {
    constructor() {
      this.init();
    }

    revealEnterpriseCards() {
      const cards = $$(".enterprise-card, .compare-col, .capability-item, .compliance-item");
      cards.forEach((child, i) => {
        if (!child.classList.contains("card-visible")) {
          child.style.transitionDelay = (i * 80) + "ms";
          child.classList.add("card-visible");
        }
      });
    }

    revealVisibleEnterpriseCards() {
      const cards = $$(".enterprise-card, .compare-col, .capability-item, .compliance-item");
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      cards.forEach((child, i) => {
        const rect = child.getBoundingClientRect();
        const inView = rect.top < viewportHeight - 24 && rect.bottom > 24;
        if (inView && !child.classList.contains("card-visible")) {
          child.style.transitionDelay = (i * 80) + "ms";
          child.classList.add("card-visible");
        }
      });
    }

    init() {
      if (prefersReduced) {
        $$("section, .hero").forEach((s) => s.classList.add("visible"));
        $$("[data-reveal]").forEach((el) => el.classList.add("revealed"));
        this.revealEnterpriseCards();
        this.revealVisibleEnterpriseCards();
        return;
      }

      // Observe sections
      const sectionObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("visible");
              sectionObs.unobserve(e.target);

              // Staggered children
              const children = e.target.querySelectorAll(
                ".feature-card, .scene-card, .demo-card, .arch-card, .faq-item, .stat-item, .platform-card, .shot-card, .private-item, .pricing-card, .enterprise-card, .compare-col, .capability-item, .compliance-item"
              );
              children.forEach((child, i) => {
                child.style.transitionDelay = (i * 80) + "ms";
                child.classList.add("card-visible");
              });
              if (e.target.classList.contains("enterprise-section")) {
                this.revealEnterpriseCards();
                this.revealVisibleEnterpriseCards();
              }
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
      );

      $$("section").forEach((s) => sectionObs.observe(s));

      // Immediate hero reveal
      window.addEventListener("load", () => {
        setTimeout(() => {
          $(".hero")?.classList.add("visible");
        }, 100);
        setTimeout(() => {
          this.revealEnterpriseCards();
          this.revealVisibleEnterpriseCards();
        }, 300);
      });

      window.addEventListener("scroll", () => this.revealVisibleEnterpriseCards(), { passive: true });
      window.addEventListener("resize", () => this.revealVisibleEnterpriseCards(), { passive: true });
    }
  }

  // ============== Smooth Scroll ==============
  class SmoothScrollManager {
    constructor() {
      this.init();
    }

    init() {
      $$('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (e) => {
          const targetId = anchor.getAttribute("href");
          if (targetId === "#") return;
          if (targetId === "#top") {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
            if (window.history && window.history.replaceState) {
              window.history.replaceState(null, "", "#top");
            }
            return;
          }

          const target = $(targetId);
          if (target) {
            e.preventDefault();
            const headerHeight = $(".header")?.offsetHeight || 64;
            const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
            window.scrollTo({ top, behavior: "smooth" });
          }
        });
      });
    }
  }

  // ============== Click Tracking ==============
  class TrackingManager {
    constructor() {
      this.init();
    }

    init() {
      body.addEventListener("click", (e) => {
        const target = e.target.closest("[data-track], [data-action], [data-modal-id]");
        if (!target) return;

        const category = target.dataset.track || "interaction";
        const action = target.dataset.action || target.dataset.modalId || "click";
        const label = target.dataset.trackId || this.makeLabel(target);
        this.send(category, action, label);
      });
    }

    makeLabel(el) {
      const text = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) || "unknown";
      return window.location.pathname + "::" + text;
    }

    send(category, action, label) {
      // Matomo event
      if (Array.isArray(window._paq)) {
        window._paq.push(["trackEvent", category, action, label]);
      }

      // GTM/GA compatibility
      if (Array.isArray(window.dataLayer)) {
        window.dataLayer.push({
          event: "site_click",
          event_category: category,
          event_action: action,
          event_label: label
        });
      }
    }
  }

  // ============== Footer Actions ==============
  class FooterActionManager {
    constructor() {
      this.init();
    }

    init() {
      $$("[data-footer-contact]").forEach((el) => {
        el.addEventListener("click", () => {
          window.open("https://t.me/aliaoai", "_blank", "noopener,noreferrer");
        });
        el.addEventListener("keydown", (e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          window.open("https://t.me/aliaoai", "_blank", "noopener,noreferrer");
        });
      });

      $$("[data-copy-domain]").forEach((el) => {
        el.addEventListener("click", async () => {
          const val = el.getAttribute("data-copy-domain") || "aliao.site";
          try {
            await navigator.clipboard.writeText(val);
            this.toast("已复制: " + val);
          } catch (_) {
            this.toast("复制失败，请手动复制: " + val);
          }
        });
        el.addEventListener("keydown", async (e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          const val = el.getAttribute("data-copy-domain") || "aliao.site";
          try {
            await navigator.clipboard.writeText(val);
            this.toast("已复制: " + val);
          } catch (_) {
            this.toast("复制失败，请手动复制: " + val);
          }
        });
      });
    }

    toast(msg) {
      const old = $("#footerActionToast");
      if (old) old.remove();
      const toast = document.createElement("div");
      toast.id = "footerActionToast";
      toast.className = "footer-action-toast";
      toast.textContent = msg;
      body.appendChild(toast);
      requestAnimationFrame(() => toast.classList.add("show"));
      setTimeout(() => {
        toast.classList.remove("show");
        setTimeout(() => toast.remove(), 220);
      }, 1400);
    }
  }

  // ============== Initialize ==============
  document.addEventListener("DOMContentLoaded", () => {
    $$(".skip-link").forEach((link) => link.addEventListener("click", () => {
      const target = $(link.hash);
      if (!target) return;
      target.tabIndex = -1;
      target.focus();
    }));
    new ModalManager();
    new NavManager();
    new HeaderManager();
    new SectionRevealManager();
    new SmoothScrollManager();
    new TrackingManager();
    new FooterActionManager();
  });

})();
