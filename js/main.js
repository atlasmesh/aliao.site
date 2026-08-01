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
  // Replace these URLs with real production endpoints before launch.
  const BIZ_LINKS = {
    experience: "/download.html",
    appDownload: "https://app.7688.us/jianliao",
    iosDownload: "https://app.7688.us/jianliao",
    androidDownload: "https://app.7688.us/jianliao",
    consoleDemo: "https://web.jianliao.net",
    webDemo: "https://app.aliao.site/",
    consoleBlocked: "/403.html",
    consultation: "/pricing.html#enterprise-contact",
    docs: "https://docs.aliao.site",
    telegram: "https://t.me/aliaoai",
    notice: "/index.html#faq"
  };
  const WECHAT_ID = "jianliao_im";
  const VIDEO_DEMO_URL = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";
  const LEAD_ENDPOINT = ""; // e.g. "https://api.your-domain.com/leads"
  const LEAD_EMAIL = "sales@aliao.site";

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
      const forms = {
        shortLead: ["公司名称", "联系人", "手机号", "邮箱地址"],
        technicalLead: ["公司名称", "技术联系人", "当前用户规模", "计划上线时间"],
        businessLead: ["公司名称", "业务场景", "预算范围", "手机号"],
        partnerLead: ["公司名称", "所在地区", "合作诉求", "手机号"]
      };

      const modalConfigs = {
        video_demo: {
          title: "产品演示视频",
          description: "即时查看实际交互流程与核心能力。",
          subtitle: "视频演示",
          content: '<div class="modal-doc-content">' +
            '<video controls autoplay playsinline style="width:100%;border-radius:12px;background:#000">' +
            '<source src="' + VIDEO_DEMO_URL + '" type="video/mp4">' +
            "您的浏览器不支持视频播放。" +
            "</video>" +
            '<p style="margin-top:12px;color:#6b7280;"> <code>js/main.js</code> => <code>VIDEO_DEMO_URL</code> </p>' +
            "</div>"
        },
        wechat_contact: {
          title: "微信商务咨询",
          description: "这是微信专用入口，可直接复制微信号并在微信添加。",
          subtitle: "微信咨询",
          content: '<div class="modal-doc-content">' +
            '<p style="margin-bottom:12px;text-align:center;"><img src="/imges/wx_xiaomeng.png" alt="微信商务咨询二维码" style="width:220px;max-width:100%;height:auto;border-radius:12px;border:1px solid #e5e7eb;"></p>' +
            '<p><strong>微信号：</strong><span id="wechatIdText">' + WECHAT_ID + "</span></p>" +
            '<p style="margin-bottom:10px;color:#6b7280;">请在微信中搜索并添加上方微信号。</p>' +
            '<button class="btn btn-primary btn-full" type="button" id="copyWechatBtn">复制微信号</button>' +
            '<p style="margin-top:14px;font-size:13px;color:#6b7280;">移动端可尝试直接打开微信：<a href="weixin://" style="color:#1677ff;">weixin://</a></p>' +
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
        app_download: {
          title: "APP 体验下载",
          description: "请选择你的平台下载体验包或安装指引。",
          subtitle: "APP演示",
          content: '<div class="modal-doc-content">' +
            "<p>请选择平台：</p>" +
            '<p><a class="btn btn-primary btn-full" href="' + BIZ_LINKS.iosDownload + '" target="_blank" rel="noopener noreferrer">iOS 安装指引</a></p>' +
            '<p><a class="btn btn-outline btn-full" href="' + BIZ_LINKS.androidDownload + '" target="_blank" rel="noopener noreferrer">Android 安装包下载</a></p>' +
            '<p style="margin-top:10px;color:#6b7280;">如需企业签名包或定制包，请直接联系商务顾问。</p>' +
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
        shot_chat_preview: {
          title: "会话与消息流",
          description: "产品截图可放大查看细节。",
          subtitle: "截图预览",
          content: '<div class="modal-doc-content"><img src="/assets/screenshots/chat-sample.svg" alt="会话与消息流样例图" style="width:100%;height:auto;border-radius:12px;border:1px solid #dbe8ff;background:#fff;"></div>'
        },
        shot_admin_preview: {
          title: "管理后台总览",
          description: "产品截图可放大查看细节。",
          subtitle: "截图预览",
          content: '<div class="modal-doc-content"><img src="/assets/screenshots/admin-sample.svg" alt="管理后台总览样例图" style="width:100%;height:auto;border-radius:12px;border:1px solid #dbe8ff;background:#fff;"></div>'
        },
        shot_audit_preview: {
          title: "审计与风控视图",
          description: "产品截图可放大查看细节。",
          subtitle: "截图预览",
          content: '<div class="modal-doc-content"><img src="/assets/screenshots/audit-sample.svg" alt="审计与风控视图样例图" style="width:100%;height:auto;border-radius:12px;border:1px solid #dbe8ff;background:#fff;"></div>'
        },
        console_demo_access: {
          title: "管理后台体验入口",
          description: "使用演示账号体验组织管理与审计能力。",
          subtitle: "后台演示",
          content: '<div class="modal-doc-content">' +
            '<p><strong>演示地址：</strong><a href="' + BIZ_LINKS.consoleDemo + '" target="_blank" rel="noopener noreferrer">' + BIZ_LINKS.consoleDemo + "</a></p>" +
            '<p><strong>账号：</strong><span id="consoleAccountText">1000</span></p>' +
            '<p><strong>密码：</strong><span id="consolePasswordText">123456</span></p>' +
            '<button class="btn btn-primary btn-full" type="button" id="copyConsoleCredBtn">复制后台账号密码</button>' +
            "</div>"
        },
        web_demo_access: {
          title: "Web 演示入口",
          description: "浏览器直接体验基础沟通能力。",
          subtitle: "Web演示",
          content: '<div class="modal-doc-content">' +
            '<p><strong>体验地址：</strong><a href="' + BIZ_LINKS.webDemo + '" target="_blank" rel="noopener noreferrer">' + BIZ_LINKS.webDemo + "</a></p>" +
            '<p><strong>测试账号：</strong><span id="webAccountText">1000</span></p>' +
            '<p><strong>测试密码：</strong><span id="webPasswordText">123456</span></p>' +
            '<button class="btn btn-primary btn-full" type="button" id="copyWebCredBtn">复制 Web 账号密码</button>' +
            "</div>"
        },
        trial: {
          title: "申请免费试用",
          description: "获得 30 天完整功能体验与部署指导。",
          fields: forms.shortLead,
          cta: "提交试用申请",
          subtitle: "默认入口"
        },
        sales: {
          title: "联系销售团队",
          description: "获取企业定制方案、报价明细与交付排期。",
          fields: forms.businessLead,
          cta: "提交咨询",
          subtitle: "默认入口"
        },
        doc: {
          title: "查看技术文档",
          description: "完整的 API 文档、部署指南与最佳实践。",
          content: '<div class="modal-doc-content">' +
            "<p>文档目录：</p>" +
            "<ul>" +
            "<li><strong>快速开始</strong> - 5分钟完成部署</li>" +
            "<li><strong>API 参考</strong> - REST / WebSocket 全量接口</li>" +
            "<li><strong>安全白皮书</strong> - 加密、审计、权限模型</li>" +
            "<li><strong>多端接入</strong> - iOS / Android / Web / PC</li>" +
            "</ul>" +
            '<p style="margin-top:20px;color:#6b7280;"><strong>访问地址:</strong> docs.aliao.site</p>' +
            "</div>",
          cta: "开始查看文档",
          subtitle: "默认入口"
        },
        idx_header_custom: {
          title: "二开定制咨询",
          description: "评估你的业务流程，制定 IM 二开方案与周期计划。",
          fields: forms.businessLead,
          cta: "获取定制方案",
          subtitle: "首页导航"
        },
        idx_header_trial: {
          title: "免费试用申请",
          description: "提交信息后，顾问会分配测试环境与体验账号。",
          fields: forms.shortLead,
          cta: "申请试用",
          subtitle: "首页导航"
        },
        idx_hero_try: {
          title: "立即体验 · 快速开通",
          description: "适合想先看效果的团队，优先开通标准演示环境。",
          fields: forms.shortLead,
          cta: "立即开通体验",
          subtitle: "首页首屏"
        },
        idx_hero_quote: {
          title: "获取报价清单",
          description: "按部署方式、并发规模与功能模块输出报价明细。",
          fields: forms.businessLead,
          cta: "获取报价",
          subtitle: "首页首屏"
        },
        idx_demo_app: {
          title: "下载 APP 演示包",
          description: "提交手机信息后，发送 Android/iOS 体验指引。",
          fields: ["联系人", "手机号", "体验平台（Android/iOS）", "邮箱地址"],
          cta: "获取下载信息",
          subtitle: "全平台演示"
        },
        idx_demo_console: {
          title: "申请管理后台体验",
          description: "开通总控后台演示权限，查看用户、群组和审计能力。",
          fields: ["公司名称", "联系人", "预计管理账号数", "邮箱地址"],
          cta: "开通后台演示",
          subtitle: "全平台演示"
        },
        idx_demo_web: {
          title: "打开 Web 演示",
          description: "获取网页版演示地址与测试账号分配信息。",
          fields: ["联系人", "邮箱地址", "使用场景", "手机号"],
          cta: "获取 Web 入口",
          subtitle: "全平台演示"
        },
        idx_cta_start: {
          title: "启动企业 IM 项目",
          description: "我们会在 1 个工作日内安排技术顾问对接。",
          fields: forms.technicalLead,
          cta: "预约项目对接",
          subtitle: "首页底部 CTA"
        },
        idx_cta_contact: {
          title: "联系我们",
          description: "商务、技术、合作问题统一由顾问响应。",
          fields: forms.partnerLead,
          cta: "提交联系信息",
          subtitle: "首页底部 CTA"
        },
        idx_float_wechat: {
          title: "微信咨询",
          description: "提交手机号后，顾问将通过微信与您对接。",
          fields: ["联系人", "手机号", "微信号", "咨询方向"],
          cta: "提交微信咨询",
          subtitle: "悬浮入口"
        },
        idx_float_notice: {
          title: "版本更新通知订阅",
          description: "订阅新版本发布、功能升级与修复公告。",
          fields: ["联系人", "邮箱地址", "通知类型", "公司名称"],
          cta: "订阅通知",
          subtitle: "悬浮入口"
        },
        idx_float_telegram: {
          title: "Telegram 对接",
          description: "获取 Telegram 技术群与跨境部署建议。",
          fields: ["联系人", "Telegram 用户名", "公司名称", "需求说明"],
          cta: "提交 Telegram 需求",
          subtitle: "悬浮入口"
        },
        prc_header_custom: {
          title: "定制版方案咨询",
          description: "根据业务流程、集成需求输出定制版实施建议。",
          fields: forms.businessLead,
          cta: "预约定制咨询",
          subtitle: "价格页导航"
        },
        prc_header_trial: {
          title: "价格页免费试用",
          description: "先体验再决策，验证是否满足当前业务目标。",
          fields: forms.shortLead,
          cta: "申请试用账号",
          subtitle: "价格页导航"
        },
        prc_card_intl: {
          title: "海外版本购买咨询",
          description: "面向海外业务，支持 USDT 支付与国际化交付。",
          fields: ["Company Name", "Contact Person", "Email", "Country/Region"],
          cta: "获取购买指引",
          subtitle: "海外版本"
        },
        prc_card_standard: {
          title: "开源源码包购买",
          description: "含完整源码与首期技术指导，适合快速落地。",
          fields: ["公司名称", "联系人", "预算范围", "手机号"],
          cta: "锁定套餐",
          subtitle: "标准授权"
        },
        prc_card_custom: {
          title: "V3.0 定制版购买",
          description: "适合企业私有化与深度二开，含专项顾问服务。",
          fields: forms.technicalLead,
          cta: "预约购买沟通",
          subtitle: "推荐方案"
        },
        prc_cta_consult: {
          title: "预约技术沟通",
          description: "按你的架构现状给出部署建议与实施路径。",
          fields: forms.technicalLead,
          cta: "提交技术预约",
          subtitle: "价格页 CTA"
        },
        prc_cta_doc: {
          title: "技术文档访问",
          description: "获取部署手册、接口文档与安全说明。",
          content: '<div class="modal-doc-content">' +
            "<p>推荐阅读路径：</p>" +
            "<ul>" +
            "<li><strong>部署准备</strong> - 服务器、域名、证书要求</li>" +
            "<li><strong>系统安装</strong> - 标准版与集群版步骤</li>" +
            "<li><strong>接口接入</strong> - 用户、消息、群组、通知</li>" +
            "<li><strong>运维指南</strong> - 监控、备份、故障排查</li>" +
            "</ul>" +
            '<p style="margin-top:20px;color:#6b7280;"><strong>访问地址:</strong> docs.aliao.site</p>' +
            "</div>",
          cta: "前往文档中心",
          subtitle: "价格页 CTA"
        },
        prc_float_wechat: {
          title: "价格页微信咨询",
          description: "针对授权套餐、交付范围与购买流程提供微信对接。",
          fields: ["联系人", "手机号", "微信号", "咨询套餐"],
          cta: "提交微信咨询",
          subtitle: "价格页悬浮入口"
        },
        prc_float_notice: {
          title: "报价更新通知",
          description: "订阅套餐变更、活动优惠和版本发布通知。",
          fields: ["联系人", "邮箱地址", "关注套餐", "公司名称"],
          cta: "订阅价格通知",
          subtitle: "价格页悬浮入口"
        },
        prc_float_telegram: {
          title: "Telegram 商务沟通",
          description: "适合海外业务沟通和跨境部署方案咨询。",
          fields: ["联系人", "Telegram 用户名", "Country/Region", "需求说明"],
          cta: "提交 Telegram 需求",
          subtitle: "价格页悬浮入口"
        }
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

      if (key === "video_demo") {
        this.open("video_demo");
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
      } else if (config.fields) {
        modalBody.appendChild(this.createForm(config.fields, config.cta, config));
      }

      content.appendChild(header);
      content.appendChild(modalBody);

      modal.appendChild(overlay);
      modal.appendChild(content);

      return modal;
    }

    createForm(fields, ctaText, config) {
      const form = document.createElement("form");
      form.className = "modal-form";
      const self = this;

      fields.forEach((label, idx) => {
        const group = document.createElement("div");
        group.className = "form-group";

        const fieldLabel = document.createElement("label");
        fieldLabel.className = "form-label";
        fieldLabel.textContent = label;

        const input = document.createElement("input");
        input.className = "form-input";
        input.type = label.indexOf("邮箱") !== -1 ? "email" : label.indexOf("手机") !== -1 ? "tel" : "text";
        const inputId = "field-" + idx + "-" + Math.random().toString(36).slice(2, 8);
        input.id = inputId;
        fieldLabel.setAttribute("for", inputId);
        input.placeholder = "请输入" + label;
        input.required = true;
        input.autocomplete = input.type === "email" ? "email" : input.type === "tel" ? "tel" : "organization";

        // Focus animation
        input.addEventListener("focus", () => group.classList.add("focused"));
        input.addEventListener("blur", () => group.classList.remove("focused"));

        group.appendChild(fieldLabel);
        group.appendChild(input);
        form.appendChild(group);
      });

      const submitBtn = document.createElement("button");
      submitBtn.className = "btn btn-primary form-submit";
      submitBtn.type = "submit";
      submitBtn.textContent = ctaText;

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        e.stopPropagation();

        const inputs = form.querySelectorAll("input");
        let valid = true;
        inputs.forEach((input) => {
          const val = input.value.trim();
          const emailValid = input.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val);
          const phoneValid = input.type !== "tel" || /^[0-9+\-\s()]{6,20}$/.test(val);

          if (!val || !emailValid || !phoneValid) {
            input.classList.add("error");
            valid = false;
          } else {
            input.classList.remove("error");
          }
        });

        if (valid) {
          const leadData = {
            source: config && config.subtitle ? config.subtitle : "Website",
            title: config && config.title ? config.title : "Lead",
            createdAt: new Date().toISOString(),
            fields: Array.from(inputs).map((input) => ({
              label: input.previousElementSibling ? input.previousElementSibling.textContent : "Field",
              value: input.value.trim()
            }))
          };

          let delivered = false;
          if (LEAD_ENDPOINT) {
            try {
              const resp = await fetch(LEAD_ENDPOINT, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(leadData)
              });
              delivered = resp.ok;
            } catch (_) {
              delivered = false;
            }
          }

          if (!delivered) {
            const subject = encodeURIComponent("官网线索 - " + leadData.title);
            const lines = [
              "来源: " + leadData.source,
              "时间: " + leadData.createdAt
            ].concat(leadData.fields.map((f) => f.label + ": " + f.value));
            const bodyText = encodeURIComponent(lines.join("\n"));
            window.location.href = "mailto:" + LEAD_EMAIL + "?subject=" + subject + "&body=" + bodyText;
          }

          const successMsg = document.createElement("div");
          successMsg.className = "form-success";
          successMsg.innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" style="vertical-align:middle;margin-right:6px"><circle cx="10" cy="10" r="10" fill="#10b981"/><path d="M6 10l3 3 5-6" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>提交已处理，我们会尽快联系你。';
          form.parentNode.insertBefore(successMsg, form);
          form.style.display = "none";
          setTimeout(() => self.closeActive(), 2500);
        }
      });

      form.appendChild(submitBtn);
      return form;
    }

    closeActive() {
      if (!this.activeModal) return;

      if (this.modalEl) {
        this.modalEl.classList.remove("visible");
        this.modalEl.classList.add("closing");
        setTimeout(() => {
          const container = $("#modalContainer");
          if (container) container.innerHTML = "";
          this.modalEl = null;
        }, 300);
      }

      body.style.overflow = "";
      body.classList.remove("modal-open");
      document.documentElement.classList.remove("modal-open");
      this.activeModal = null;
      if (this.lastFocusedEl) this.lastFocusedEl.focus();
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

      mask.addEventListener("click", () => this.close());
      mask.addEventListener("touchstart", () => this.close(), { passive: true });
      $$(".nav a").forEach((a) => a.addEventListener("click", () => this.close()));
      this.nav.addEventListener("click", (e) => e.stopPropagation());
      document.addEventListener("pointerdown", this.handleOutsidePointer, true);
      document.addEventListener("click", this.handleOutsidePointer, true);
      document.addEventListener("touchend", this.handleOutsidePointer, true);
      this.breakpointDesktop.addEventListener("change", (e) => {
        if (e.matches) this.close();
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") this.close();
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
    }

    close() {
      body.classList.remove("nav-open");
      this.nav.classList.remove("open");
      const mask = $(".nav-mask");
      if (mask) {
        mask.classList.remove("show");
        mask.style.pointerEvents = "";
      }
      this.navToggle.setAttribute("aria-expanded", "false");
      this.nav.setAttribute("aria-hidden", "true");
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

  // ============== FAQ Accordion ==============
  class FAQManager {
    constructor() {
      this.init();
    }

    init() {
      $$(".faq-question").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = btn.closest(".faq-item");
          const isOpen = item.classList.contains("open");

          const col = item.closest(".faq-col");
          if (col) {
            $$(".faq-item.open", col).forEach((openItem) => {
              if (openItem !== item) {
                openItem.classList.remove("open");
                openItem.querySelector(".faq-question").setAttribute("aria-expanded", "false");
              }
            });
          }

          item.classList.toggle("open", !isOpen);
          btn.setAttribute("aria-expanded", String(!isOpen));
        });
      });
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

  // ============== Counter Animation ==============
  class CounterManager {
    constructor() {
      this.init();
    }

    init() {
      if (prefersReduced) return;

      const statValues = $$(".stat-value");
      if (!statValues.length) return;

      const obs = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("stat-animate");
            obs.unobserve(e.target);
          }
        });
      }, { threshold: 0.5 });

      statValues.forEach((el) => obs.observe(el));
    }
  }

  // ============== Hero Telemetry Motion ==============
  class HeroTelemetryManager {
    constructor() {
      this.timer = null;
      this.waveTimer = null;
      this.consoleCard = $(".console-card");
      this.metricNodes = [];
      this.waveNodes = [];
      this.liveLabel = null;
      this.initialized = false;
      this.tickCount = 0;
      this.init();
    }

    parseMetric(node) {
      const raw = (node?.textContent || "").replace(/[,%\s]/g, "");
      const value = Number(raw.replace(/\/s$/, ""));
      return Number.isFinite(value) ? value : 0;
    }

    renderMetric(node, value, suffix = "") {
      if (!node) return;
      const formatted =
        suffix === "%"
          ? value.toFixed(2) + suffix
          : suffix === "/s"
            ? value.toLocaleString("en-US") + suffix
            : value.toLocaleString("en-US");
      node.textContent = formatted;
    }

    init() {
      if (!this.consoleCard) return;
      const metricItems = $$(".console-telemetry-item", this.consoleCard);
      const metricLabels = $$(".console-telemetry-item span", this.consoleCard);
      const metricValues = $$(".console-telemetry-item strong", this.consoleCard);
      this.waveNodes = $$(".console-wave span", this.consoleCard);
      this.liveLabel = $(".console-live-label", this.consoleCard);
      this.softMotion = prefersReduced;

      if (metricValues.length < 3 || !this.waveNodes.length) return;

      this.metricNodes = metricValues.map((node, index) => ({
        node,
        label: metricLabels[index]?.textContent?.trim() || "",
        base: this.parseMetric(node),
        min: index === 0 ? 120 : index === 1 ? 2480 : 99.94,
        max: index === 0 ? 138 : index === 1 ? 2750 : 99.99,
        suffix: index === 2 ? "%" : index === 1 ? "/s" : ""
      }));

      this.initialized = true;
      window.__heroTelemetryState = this;
      this.tick();
      const tickDelay = this.softMotion ? 3600 : 2200;
      const waveDelay = this.softMotion ? 2600 : 1400;
      this.timer = window.setInterval(() => this.tick(), tickDelay);
      this.waveTimer = window.setInterval(() => this.refreshWave(), waveDelay);
    }

    tick() {
      if (!this.initialized) return;
      this.tickCount += 1;
      this.metricNodes.forEach((item, index) => {
        const drift = index === 2
          ? (Math.random() * (this.softMotion ? 0.01 : 0.03) - (this.softMotion ? 0.005 : 0.015))
          : (Math.random() * (this.softMotion ? 2.5 : 8) - (this.softMotion ? 1.25 : 4));
        const target = item.base + drift;
        const next = Math.max(item.min, Math.min(item.max, index === 2 ? target : Math.round(target)));
        item.base = next;
        this.renderMetric(item.node, next, item.suffix);
      });

      if (this.liveLabel) {
        const liveStates = this.softMotion ? ["跨端链路仿真", "链路平稳"] : ["跨端链路仿真", "链路稳定", "链路追踪"];
        this.liveLabel.textContent = liveStates[Math.floor(Math.random() * liveStates.length)];
      }

      this.refreshWave();
    }

    refreshWave() {
      if (!this.waveNodes.length) return;
      const seeds = this.softMotion ? [9, 12, 15, 12, 14] : [8, 12, 18, 14, 20];
      this.waveNodes.forEach((bar, index) => {
        const wobble = Math.round((Math.random() * (this.softMotion ? 3 : 7)) - (this.softMotion ? 1 : 3));
        bar.style.height = Math.max(8, seeds[index] + wobble) + "px";
        bar.style.opacity = String((this.softMotion ? 0.86 : 0.78) + Math.random() * (this.softMotion ? 0.1 : 0.22));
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
    new ModalManager();
    new NavManager();
    new HeaderManager();
    new SectionRevealManager();
    new FAQManager();
    new SmoothScrollManager();
    new CounterManager();
    new HeroTelemetryManager();
    new TrackingManager();
    new FooterActionManager();
  });

})();
