/**
 * Shared navigation/subtabs renderer for blog/cases pages.
 * Keep all top-menu definitions in one place.
 */
(function () {
  const pathname = window.location.pathname;
  const isCases = pathname.indexOf("/cases/") !== -1;
  const isBlog = pathname.indexOf("/blog/") !== -1;
  const isCompare = pathname.indexOf("/compare/") !== -1;
  if (!isCases && !isBlog && !isCompare) return;

  const root = "../";
  const section = isCases ? "cases" : isBlog ? "blog" : "compare";
  const currentFile = pathname.split("/").pop() || "index.html";

  function renderHeader() {
    const casesCurrent = isCases ? ' aria-current="page"' : "";
    const blogCurrent = isBlog ? ' aria-current="page"' : "";
    const compareCurrent = isCompare ? ' aria-current="page"' : "";
    return (
      '<a class="skip-link" href="#main">跳到主要内容</a>' +
      '<header class="header" id="top">' +
      '<div class="container header-inner">' +
      '<a class="brand" href="/index.html" aria-label="Aliao AI 返回首页">' +
      '<span class="brand-mark-v2" aria-hidden="true"></span>' +
      '<span class="brand-name-v2">Aliao<sup>AI</sup></span>' +
      "</a>" +
      '<nav class="nav" id="mainNav" aria-label="主导航">' +
      '<button class="nav-close" type="button" aria-label="关闭菜单"><span></span><span></span></button>' +
      '<a href="/features.html">产品</a>' +
      '<a href="/features.html#agents">AI Agent</a>' +
      '<a href="/features.html#developers">开发者</a>' +
      '<a href="/download.html">下载</a>' +
      '<a href="/index.html#security">安全</a>' +
      '<a href="/pricing.html">价格</a>' +
      '<a href="/compare/"' + compareCurrent + ">对比</a>" +
      '<a href="/cases/index.html"' + casesCurrent + ">案例</a>" +
      '<a href="/faq.html">FAQ</a>' +
      "</nav>" +
      '<div class="nav-actions">' +
      '<a class="btn btn-outline" href="/index.html#cta">Start Free</a>' +
      '<a class="btn btn-primary" href="mailto:sales@aliao.site">Book Demo</a>' +
      "</div>" +
      '<button class="nav-toggle" id="navToggle" aria-label="打开菜单" aria-expanded="false" aria-controls="mainNav"><span></span><span></span><span></span></button>' +
      "</div>" +
      "</header>"
    );
  }

  function ensureMainLandmark() {
    if (document.querySelector("main")) return;
    const firstContent = document.querySelector(".compare-breadcrumbs, .pricing-hero, .compare-hero");
    const footer = document.querySelector("footer");
    if (!firstContent || !footer || firstContent.parentNode !== footer.parentNode) return;

    const main = document.createElement("main");
    main.id = "main";
    main.tabIndex = -1;
    firstContent.parentNode.insertBefore(main, firstContent);
    let node = firstContent;
    while (node && node !== footer) {
      const next = node.nextSibling;
      main.appendChild(node);
      node = next;
    }
  }

  function tabLink(href, label, active) {
    return '<a class="subtab" href="' + href + '"' + (active ? ' aria-current="page"' : "") + ">" + label + "</a>";
  }

  function renderFloatingButtons() {
    return (
      '<div class="floating-btns">' +
      '<button class="float-btn float-btn--green" aria-label="微信咨询" data-action="sales" data-modal-id="idx_float_wechat">' +
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none">' +
      '<path d="M8.5 7C5.46 7 3 9.02 3 11.5c0 1.41.82 2.66 2.1 3.48L4.5 17l2.3-1.15c.54.14 1.1.22 1.7.22.28 0 .56-.02.83-.06A4.97 4.97 0 009 14.5C9 11.46 11.46 9 14.5 9c.17 0 .33.01.5.02C14.36 7.83 11.64 7 8.5 7z" fill="#fff"/>' +
      '<path d="M21 14.5c0-1.93-1.94-3.5-4.33-3.5h-.34C13.94 11 12 12.57 12 14.5S13.94 18 16.33 18c.46 0 .9-.06 1.32-.17L19.5 19l-.4-1.6c.87-.67 1.9-1.6 1.9-2.9z" fill="#fff"/>' +
      "</svg>" +
      "</button>" +
      '<button class="float-btn float-btn--yellow" aria-label="通知" data-action="trial" data-modal-id="idx_float_notice">' +
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none">' +
      '<path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" fill="#fff"/>' +
      "</svg>" +
      "</button>" +
      '<button class="float-btn float-btn--blue" aria-label="Telegram" data-action="sales" data-modal-id="idx_float_telegram">' +
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none">' +
      '<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" fill="#fff"/>' +
      "</svg>" +
      "</button>" +
      "</div>"
    );
  }

  function renderCasesSubtabs() {
    const map = [
      ["./index.html", "全部案例", currentFile === "index.html"],
      ["./regional-platform.html", "区域平台", currentFile === "regional-platform.html"],
      ["./customer-service.html", "企业客服", currentFile === "customer-service.html"],
      ["./group-collaboration.html", "集团协同", currentFile === "group-collaboration.html"]
    ];
    return (
      '<section class="subtabs-section"><div class="container">' +
      '<nav class="subtabs" aria-label="案例标签">' +
      map.map((i) => tabLink(i[0], i[1], i[2])).join("") +
      "</nav></div></section>"
    );
  }

  function renderBlogSubtabs() {
    const map = [
      ["./index.html", "全部文章", currentFile === "index.html"],
      ["./private-deployment-7-steps.html", "私有化部署", currentFile === "private-deployment-7-steps.html"],
      ["./capacity-planning-cto-playbook.html", "容量规划", currentFile === "capacity-planning-cto-playbook.html"],
      ["./recall-and-audit-design.html", "风控审计", currentFile === "recall-and-audit-design.html"],
      ["./upgrade-and-rollback-policy.html", "升级治理", currentFile === "upgrade-and-rollback-policy.html"],
      ["./no-vendor-lockin-governance.html", "长期治理", currentFile === "no-vendor-lockin-governance.html"]
    ];
    return (
      '<section class="subtabs-section"><div class="container">' +
      '<nav class="subtabs" aria-label="文章标签">' +
      map.map((i) => tabLink(i[0], i[1], i[2])).join("") +
      "</nav></div></section>"
    );
  }

  document.addEventListener("DOMContentLoaded", function () {
    const headerMount = document.querySelector("#sharedHeaderMount");
    if (headerMount) {
      headerMount.outerHTML = renderHeader();
    } else {
      const header = document.querySelector("header.header");
      if (header) header.outerHTML = renderHeader();
    }

    const subtabsMount = document.querySelector("#sharedSubtabsMount");
    if (subtabsMount) {
      if (section === "cases") {
        subtabsMount.outerHTML = renderCasesSubtabs();
      } else if (section === "blog") {
        subtabsMount.outerHTML = renderBlogSubtabs();
      } else {
        subtabsMount.remove();
      }
    } else {
      const subtabs = document.querySelector(".subtabs-section");
      if (subtabs) {
        if (section === "cases") {
          subtabs.outerHTML = renderCasesSubtabs();
        } else if (section === "blog") {
          subtabs.outerHTML = renderBlogSubtabs();
        } else {
          subtabs.remove();
        }
      }
    }

    if (!document.querySelector(".floating-btns")) {
      document.body.insertAdjacentHTML("beforeend", renderFloatingButtons());
    }
    ensureMainLandmark();
  });
})();
