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
  const currentFile = (pathname.split("/").pop() || "index").replace(/\.html$/, "") + ".html";

  function renderHeader() {
    const casesCurrent = isCases ? ' aria-current="page"' : "";
    const blogCurrent = isBlog ? ' aria-current="page"' : "";
    const compareCurrent = isCompare ? ' aria-current="page"' : "";
    return (
      '<a class="skip-link" href="#main">跳到主要内容</a>' +
      '<header class="header" id="top">' +
      '<div class="container header-inner">' +
      '<a class="brand" href="/zh/" aria-label="Aliao AI 返回首页">' +
      '<span class="brand-mark-v2" aria-hidden="true"></span>' +
      '<span class="brand-name-v2">Aliao<sup>AI</sup></span>' +
      "</a>" +
      '<nav class="nav" id="mainNav" aria-label="主导航">' +
      '<button class="nav-close" type="button" aria-label="关闭菜单"><span></span><span></span></button>' +
      '<a href="/zh/features">产品</a>' +
      '<a href="/zh/features#agents">AI 智能体</a>' +
      '<a href="/zh/features#developers">开发者</a>' +
      '<a href="/zh/download">下载</a>' +
      '<a href="/zh/features#security">安全</a>' +
      '<a href="/zh/pricing">价格</a>' +
      '<a href="/compare/"' + compareCurrent + ">对比</a>" +
      '<a href="/cases/"' + casesCurrent + ">场景示例</a>" +
      '<a href="/zh/faq">常见问题</a>' +
      "</nav>" +
      '<div class="nav-actions">' +
      '<a class="btn btn-outline" href="/zh/#cta">了解产品</a>' +
      '<a class="btn btn-primary" href="mailto:sales@aliao.ai">联系销售</a>' +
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


  function renderCasesSubtabs() {
    const map = [
      ["./", "全部示例", currentFile === "index.html"],
      ["./regional-platform", "区域平台", currentFile === "regional-platform.html"],
      ["./customer-service", "企业客服", currentFile === "customer-service.html"],
      ["./group-collaboration", "集团协同", currentFile === "group-collaboration.html"]
    ];
    return (
      '<section class="subtabs-section"><div class="container">' +
      '<nav class="subtabs" aria-label="示例标签">' +
      map.map((i) => tabLink(i[0], i[1], i[2])).join("") +
      "</nav></div></section>"
    );
  }

  function renderBlogSubtabs() {
    const map = [
      ["./", "全部文章", currentFile === "index.html"],
      ["./private-deployment-7-steps", "私有化部署", currentFile === "private-deployment-7-steps.html"],
      ["./capacity-planning-cto-playbook", "容量规划", currentFile === "capacity-planning-cto-playbook.html"],
      ["./recall-and-audit-design", "风控审计", currentFile === "recall-and-audit-design.html"],
      ["./upgrade-and-rollback-policy", "升级治理", currentFile === "upgrade-and-rollback-policy.html"],
      ["./no-vendor-lockin-governance", "长期治理", currentFile === "no-vendor-lockin-governance.html"]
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

    ensureMainLandmark();
  });
})();
