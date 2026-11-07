import { applyPublicCopy } from "./public-copy.mjs";

const baseUrl = "https://www.aliao.ai/";

const matomoSnippet = `<!-- Matomo -->
<script>
  var _paq = window._paq = window._paq || [];
  /* tracker methods like "setCustomDimension" should be called before "trackPageView" */
  _paq.push(['trackPageView']);
  _paq.push(['enableLinkTracking']);
  (function() {
    var u="https://tongji.atlasmesh.io/";
    _paq.push(['setTrackerUrl', u+'collect']);
    _paq.push(['setSiteId', '4']);
    var d=document, g=d.createElement('script'), s=d.getElementsByTagName('script')[0];
    g.async=true; g.src=u+'s.js'; s.parentNode.insertBefore(g,s);
  })();
</script>
<!-- End Matomo Code -->`;

const chatwootSnippet = `<!-- Chatwoot -->
<script src="/js/chatwoot.js?v=3.1.24" defer></script>
<!-- End Chatwoot Code -->`;

export const applySharedHead = (html) => {
  if (!/<head\b[^>]*>[\s\S]*?<\/head>/i.test(html)) throw new Error("Public HTML is missing its head");
  // Root and secondary pages also serve as sources. Replace any previous block
  // before appending so repeated generation keeps exactly one verbatim snippet.
  return html.replace(/<!-- Matomo -->[\s\S]*?<!-- End Matomo Code -->\r?\n?/g, "")
    .replace(/<!-- Chatwoot -->[\s\S]*?<!-- End Chatwoot Code -->\r?\n?/g, "")
    .replace(/<\/head>/i, () => `${matomoSnippet}\n${chatwootSnippet}\n</head>`);
};

export const faqItems = [
  ["What is Aliao AI?", "Aliao AI is a customizable business messaging system covering customer service, private community operations and companion iOS, Android and Web applications, with hosted and private deployment options."],
  ["Is Aliao another team chat app?", "Aliao covers business messaging, customer service and private community operations. Its published Growth plan also includes customer CRM, segments, AI campaign automation and Agent Studio access."],
  ["Which customer channels does Aliao support?", "Aliao provides native messaging as a conversation layer and can be extended through APIs, webhooks, plugins and MCP. Confirm specific channel availability and integration status, including WhatsApp, Telegram, email, SMS, push notifications and in-app conversations, with Aliao sales."],
  ["Can we deploy Aliao in our own infrastructure?", "Enterprise deployment options include Aliao Cloud, dedicated regional hosting, private VPC and on-premise deployment. Confirm availability, implementation scope, security and compliance requirements and contract terms with Aliao sales."],
  ["How should buyers evaluate AI data controls?", "Confirm model routing, data residency, retention, human approval, audit requirements, certification evidence, availability and SLA terms for the selected implementation with Aliao sales."],
  ["Can developers build custom agents and integrations?", "Agent Studio, APIs, webhooks, tool calling, plugins and MCP are documented extension surfaces for custom agents and workflows. Confirm specific integrations and implementation scope with Aliao sales."],
  ["What is included in Starter and Growth?", "Starter includes up to 10 members, 100 AI actions per month and 3 integrations; message limits require sales confirmation. Growth includes 5,000 AI actions per month, customer CRM and segments, AI campaign automation and Agent Studio access; member limits require sales confirmation. Integration allowances do not confirm any specific channel connection. Confirm current plan limits and commercial terms with sales."],
  ["Do demonstrations establish customer results or integration availability?", "Interface examples illustrate workflows. They do not establish customer counts, measured results, live third-party integrations, certifications or SLA commitments. Confirm supporting evidence and contractual scope with Aliao sales."],
];

// AI discovery answers share the same source as visible FAQ lists and JSON-LD.
export const renderFaqMarkdown = () => faqItems.map(([question, answer]) => `### ${question}\n\n${answer}`).join("\n\n");

const renderFaqList = (pageKey) => `<div class="faq-list${pageKey === "index" ? " reveal" : ""}">
${faqItems.map(([question, answer], index) => `          <details${index === 0 ? " open" : ""}><summary>${question}<i data-lucide="plus"></i></summary><p>${answer}</p></details>`).join("\n")}
        </div>`;

const renderFeaturesAgentCapabilities = () => `<div class="agent-capabilities">
          <div><i data-lucide="workflow"></i><b>Visual Workflows</b><span>Build without code</span></div>
          <div><i data-lucide="plug-zap"></i><b>Tool Calling</b><span>Confirm system support with sales</span></div>
          <div><i data-lucide="blocks"></i><b>MCP Native</b><span>Open ecosystem</span></div>
          <div><i data-lucide="shield-check"></i><b>Human Control</b><span>Approval and visibility</span></div>
        </div>`;

const marker = (name, content) => `<!-- @generated:${name}:start -->\n${content}\n<!-- @generated:${name}:end -->`;

const replaceMarked = (html, name, fallback, content, insert) => {
  const block = marker(name, content);
  const marked = new RegExp(`<!-- @generated:${name}:start -->[\\s\\S]*?<!-- @generated:${name}:end -->`);
  if (marked.test(html)) return html.replace(marked, block);
  if (fallback?.test(html)) return html.replace(fallback, block);
  return insert ? insert(html, block) : html;
};

export const renderCoreHeader = () => `<header class="site-header" id="siteHeader">
    <div class="nav-shell">
      <a class="brand" href="/" aria-label="Aliao AI home">
        <span class="brand-mark" aria-hidden="true"><span></span><span></span></span>
        <span>Aliao<sup>AI</sup></span>
      </a>
      <nav class="desktop-nav" aria-label="Main navigation">
        <div class="nav-menu">
          <button type="button" aria-expanded="false" aria-controls="productMenu">Product <i data-lucide="chevron-down"></i></button>
          <div class="nav-dropdown" id="productMenu">
            <a href="/features"><i data-lucide="layout-grid"></i><span><b>All features</b><small>Product capabilities and integrations</small></span></a>
            <a href="/features#communication"><i data-lucide="message-square"></i><span><b>AI Communication</b><small>Messaging, calls and collaboration</small></span></a>
            <a href="/features#growth"><i data-lucide="users"></i><span><b>AI Customer Growth</b><small>Customer lifecycle and engagement</small></span></a>
            <a href="/features#marketing"><i data-lucide="wand-sparkles"></i><span><b>AI Marketing</b><small>Campaigns and automation</small></span></a>
            <a href="/features#agents"><i data-lucide="bot"></i><span><b>AI Agents</b><small>Tool calling and workflows</small></span></a>
            <a href="/download"><i data-lucide="smartphone"></i><span><b>Apps</b><small>iOS, Android, Web and management access</small></span></a>
          </div>
        </div>
        <a href="/features#enterprise">Deployment</a>
        <a href="/pricing">Pricing</a>
        <a href="/faq">FAQ</a>
        <a href="/cases/">Evaluation examples</a>
        <a href="/blog/">Technical articles</a>
      </nav>
      <div class="nav-actions">
        <a class="nav-signin" href="/download">App access</a>
        <div class="language-switcher">
          <button class="language-toggle" type="button" aria-label="Choose language" aria-expanded="false" aria-controls="languageMenu">
            <i data-lucide="globe-2"></i><span data-current-language>EN</span><i data-lucide="chevron-down"></i>
          </button>
          <div class="language-menu" id="languageMenu" hidden>
            <a href="/" hreflang="en" data-locale-link="en" lang="en"><span>English</span><small>EN</small></a>
            <a href="/zh/" hreflang="zh-CN" data-locale-link="zh-CN" lang="zh-CN"><span>简体中文</span><small>中文</small></a>
            <a href="/ar/" hreflang="ar-AE" data-locale-link="ar-AE" lang="ar" dir="rtl"><span>العربية</span><small>دبي</small></a>
          </div>
        </div>
        <a class="button button-nav" href="/download.html" data-track-id="aliao_hero_start">Explore product <i data-lucide="arrow-up-right"></i></a>
        <button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="mobileNav">
          <span></span><span></span>
        </button>
      </div>
    </div>
    <nav class="mobile-nav" id="mobileNav" aria-label="Mobile navigation" hidden>
      <a href="/features">Features</a>
      <a href="/download">Apps</a>
      <a href="/features#enterprise">Deployment</a>
      <a href="/pricing">Pricing</a>
      <a href="/faq">FAQ</a>
      <a href="/cases/">Evaluation examples</a>
      <a href="/blog/">Technical articles</a>
      <a href="/download.html">Explore product <i data-lucide="arrow-up-right"></i></a>
      <div class="mobile-languages" role="group" aria-label="Choose language">
        <a href="/" hreflang="en" data-locale-link="en" lang="en">EN</a>
        <a href="/zh/" hreflang="zh-CN" data-locale-link="zh-CN" lang="zh-CN">中文</a>
        <a href="/ar/" hreflang="ar-AE" data-locale-link="ar-AE" lang="ar" dir="rtl">العربية</a>
      </div>
    </nav>
  </header>`;

export const renderFinalCta = () => `<section class="final-cta" id="cta">
      <div class="cta-grid" aria-hidden="true"></div>
      <div class="cta-glow" aria-hidden="true"></div>
      <div class="page-shell reveal">
        <span class="brand-mark cta-mark" aria-hidden="true"><span></span><span></span></span>
        <h2>Evaluate Aliao for your communication stack.</h2>
        <p>Explore the product apps or contact enterprise sales about customization, hosted service and private deployment.</p>
        <div><a class="button button-white" href="/download" data-track-id="aliao_cta_start">Explore product <i data-lucide="arrow-right"></i></a><a class="button button-glass" href="mailto:sales@aliao.ai?subject=Aliao%20Enterprise%20Evaluation" data-track-id="aliao_cta_demo">Contact enterprise sales <i data-lucide="mail"></i></a></div>
      </div>
    </section>`;

export const renderHomepageCapabilityGrid = () => `<div class="feature-bento">
          <article class="bento-card reveal"><div class="bento-copy"><span class="icon-box"><i data-lucide="message-square-more"></i></span><h3>AI Messaging</h3><p>Direct messages, groups, channels, voice, video, files and searchable conversations.</p><a href="/features#communication">Learn more <i data-lucide="arrow-up-right"></i></a></div></article>
          <article class="bento-card reveal"><div class="bento-copy"><span class="icon-box warm"><i data-lucide="contact-round"></i></span><h3>Customer Service</h3><p>Customer profiles that update continuously from conversation intelligence.</p></div></article>
          <article class="bento-card reveal"><div class="bento-copy"><span class="icon-box green"><i data-lucide="users-round"></i></span><h3>Private Communities</h3><p>Own the relationship. Create exclusive spaces that turn audiences into lasting communities.</p></div></article>
          <article class="bento-card reveal"><div class="bento-copy"><span class="icon-box cyan"><i data-lucide="smartphone"></i></span><h3>Apps</h3><p>iOS, Android, Web and management access points are listed on the Apps page.</p><a href="/download">Open Apps <i data-lucide="arrow-up-right"></i></a></div></article>
          <article class="bento-card reveal"><div class="bento-copy"><span class="icon-box purple"><i data-lucide="blocks"></i></span><h3>Integration surfaces</h3><p>APIs, webhooks, plugins and MCP connect messaging and workflows with other systems.</p><a href="/features#developers">View integrations <i data-lucide="arrow-up-right"></i></a></div></article>
          <article class="bento-card reveal"><div class="bento-copy"><span class="icon-box pink"><i data-lucide="book-open"></i></span><h3>Use cases</h3><p>Review customer service, group collaboration and regional platform narratives.</p><a href="/cases/">Read cases <i data-lucide="arrow-up-right"></i></a></div></article>
        </div>`;

export const renderCoreFooter = () => `<footer class="site-footer">
    <div class="page-shell footer-main">
      <div class="footer-brand"><a class="brand" href="/" aria-label="Aliao AI home"><span class="brand-mark" aria-hidden="true"><span></span><span></span></span><span>Aliao<sup>AI</sup></span></a><p>Customizable business communication systems.</p></div>
      <div class="footer-links"><div><b>Product</b><a href="/features">Features</a><a href="/features#communication">Business IM</a><a href="/features#growth">Customer operations</a><a href="/download">Apps</a><a href="/pricing">Pricing</a><a href="/features#enterprise">Deployment</a></div><div><b>Resources</b><a href="/faq">FAQ</a><a href="/cases/">Evaluation examples</a><a href="/blog/">Technical articles</a><a href="/compare/">Comparisons</a></div><div><b>Company</b><a href="mailto:hello@aliao.ai">About</a><a href="mailto:hello@aliao.ai">Contact</a><a href="mailto:sales@aliao.ai">Enterprise sales</a></div></div>
    </div>
    <div class="page-shell footer-bottom"><span>© 2026 Aliao AI. All rights reserved.</span><div><a href="mailto:legal@aliao.ai">Privacy</a><a href="mailto:legal@aliao.ai">Terms</a><a href="mailto:legal@aliao.ai">Cookies</a><nav class="footer-language" aria-label="Choose language"><i data-lucide="globe-2"></i><a href="/" hreflang="en" data-locale-link="en" lang="en">EN</a><a href="/zh/" hreflang="zh-CN" data-locale-link="zh-CN" lang="zh-CN">中文</a><a href="/ar/" hreflang="ar-AE" data-locale-link="ar-AE" lang="ar" dir="rtl">العربية</a></nav></div></div>
  </footer>`;

export const renderPricingPlans = () => `<section class="pricing section-light" id="pricing">
      <div class="page-shell">
        <div class="section-header centered">
          <div class="billing-toggle"><button class="active" aria-pressed="true">Monthly</button><button aria-pressed="false">Annual <span>Confirm terms</span></button></div>
        </div>
        <div class="pricing-grid">
          <article class="pricing-card pricing-card--intl">
            <div class="badge">Starter</div>
            <h2>Starter</h2>
            <p>For small teams getting started with intelligent communication.</p>
            <div class="price"><b>$0</b> <span>/ user / month</span></div>
            <a class="button price-button" href="/download.html">Explore product</a>
            <ul class="pricing-features">
              <li><i class="icon-check"></i>Up to 10 members</li>
              <li><i class="icon-check"></i>Message limits: confirm with sales</li>
              <li><i class="icon-check"></i>100 AI actions / month</li>
              <li><i class="icon-check"></i>3 integrations</li>
            </ul>
          </article>
          <article class="pricing-card highlight">
            <div class="badge">Growth</div>
            <h2>Growth</h2>
            <p>For modern teams connecting work, customers and AI.</p>
            <div class="price"><b data-monthly="$18" data-annual="$14">$18</b> <span>/ user / month</span></div>
            <a class="button button-white" href="/download.html">Explore product</a>
            <ul class="pricing-features">
              <li><i class="icon-check"></i>Member limits: confirm with sales</li>
              <li><i class="icon-check"></i>5,000 AI actions / month</li>
              <li><i class="icon-check"></i>Customer CRM &amp; segments</li>
              <li><i class="icon-check"></i>AI campaign automation</li>
              <li><i class="icon-check"></i>Agent Studio access</li>
            </ul>
          </article>
          <article class="pricing-card pricing-card--enterprise">
            <div class="badge">Enterprise</div>
            <div class="pricing-ribbon">Custom</div>
            <h2>Enterprise</h2>
            <p>Confirm Enterprise capabilities, deployment and service terms with Aliao sales.</p>
            <div class="price"><b>Custom</b></div>
            <a class="button price-button" href="/pricing#enterprise-contact">Contact sales</a>
            <ul class="pricing-features">
              <li><i class="icon-check"></i>AI and agent scope</li>
              <li><i class="icon-check"></i>Identity and audit requirements</li>
              <li><i class="icon-check"></i>Private deployment</li>
              <li><i class="icon-check"></i>Data residency requirements</li>
              <li><i class="icon-check"></i>Support scope</li>
            </ul>
          </article>
        </div>
        <p>Published plan allowances do not confirm specific channel integrations. Confirm availability, certification evidence, SLA and support terms with Aliao sales.</p>
        <p>Prices shown are in USD per user per month. Confirm current prices, annual billing, taxes, overages and contract terms with sales before purchase.</p>
      </div>
    </section>`;

export const buildStructuredData = ({ canonicalUrl, description, lang, pageKey, pageTitle, siteDescription, siteUrl, translate }) => {
  const graph = [
    {
      "@type": "Organization",
      "@id": `${baseUrl}#organization`,
      name: "Aliao AI",
      url: baseUrl,
      email: "hello@aliao.ai",
      description: siteDescription,
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}#website`,
      url: siteUrl,
      name: "Aliao AI",
      inLanguage: lang,
      publisher: { "@id": `${baseUrl}#organization` },
    },
    {
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: pageTitle,
      description,
      inLanguage: lang,
      isPartOf: { "@id": `${siteUrl}#website` },
      about: { "@id": `${baseUrl}#software` },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${baseUrl}#software`,
      name: "Aliao AI",
      alternateName: translate("Aliao AI Business Messaging Platform"),
      url: siteUrl,
      inLanguage: lang,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, iOS, Android",
      description,
      brand: { "@id": `${baseUrl}#organization` },
      featureList: [
        "Business Messaging",
        "Customer Service",
        "Private Community Operations",
        "Customer CRM &amp; segments",
        "AI campaign automation",
        "Private Deployment",
      ].map((feature) => translate(feature).replaceAll("&amp;", "&")),
    },
  ];

  if (pageKey !== "index") {
    const labels = { features: "Features", faq: "FAQ", pricing: "Pricing", download: "Apps" };
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: translate("Home"), item: siteUrl },
        { "@type": "ListItem", position: 2, name: translate(labels[pageKey]), item: canonicalUrl },
      ],
    });
  }

  if (pageKey === "index" || pageKey === "faq") {
    graph.push({
      "@type": "FAQPage",
      "@id": `${canonicalUrl}#faq`,
      url: `${canonicalUrl}#faq`,
      inLanguage: lang,
      mainEntity: faqItems.map(([question, answer]) => ({
        "@type": "Question",
        name: translate(question),
        acceptedAnswer: { "@type": "Answer", text: translate(answer) },
      })),
    });
  }

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2);
};

export const applyCoreTemplates = (html, { pageKey, structuredData }) => {
  let output = replaceMarked(html, "core-header", /<header class="site-header"[\s\S]*?<\/header>/, renderCoreHeader());
  if (pageKey === "index" || pageKey === "faq") {
    output = output.replace(/<div class="faq-list(?: reveal)?">[\s\S]*?<\/div>/, renderFaqList(pageKey));
  }
  if (pageKey === "index") {
    output = replaceMarked(output, "homepage-capability-grid", null, renderHomepageCapabilityGrid());
  }
  if (pageKey === "features") {
    output = replaceMarked(output, "features-agent-capabilities", /<div class="agent-capabilities">[\s\S]*?<\/div>\s*<\/div>/, renderFeaturesAgentCapabilities());
  }
  output = replaceMarked(
    output,
    "final-cta",
    /<section class="final-cta"[\s\S]*?<\/section>/,
    renderFinalCta(),
    (source, block) => source.replace(/<\/main>/, `${block}\n  </main>`),
  );
  if (pageKey === "pricing") {
    output = replaceMarked(output, "pricing-plans", /<section class="pricing section-light" id="pricing">[\s\S]*?<\/section>/, renderPricingPlans());
  }
  output = replaceMarked(
    output,
    "core-footer",
    /<footer class="site-footer"[\s\S]*?<\/footer>/,
    renderCoreFooter(),
    (source, block) => source.replace(/<\/main>/, `</main>\n\n  ${block}`),
  );
  output = replaceMarked(
    output,
    "structured-data",
    /<script type="application\/ld\+json" id="structured-data">[\s\S]*?<\/script>/,
    `<script type="application/ld+json" id="structured-data">\n${structuredData}\n</script>`,
  );
  return applyPublicCopy(output).replace(/\/css\/aliao-ai\.css\?v=[^"\s]+/g, "/css/aliao-ai.css?v=3.1.38");
};
