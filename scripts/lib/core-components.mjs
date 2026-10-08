const baseUrl = "https://aliao.site/";

export const faqItems = [
  ["What is Aliao AI?", "Aliao AI is a unified communication platform combining business messaging, AI agents, customer engagement, private communities, CRM and marketing automation. It replaces fragmented point solutions with one context-aware system."],
  ["Is Aliao another team chat app?", "No. Messaging is the interaction layer, but Aliao connects every conversation to customer intelligence, knowledge, workflows and autonomous agents. It is designed as an AI communication operating system."],
  ["Which customer channels does Aliao support?", "Aliao brings together native messaging, WhatsApp, Telegram, email, SMS, push notifications and in-app conversations, with more channels available through APIs and webhooks."],
  ["Can we deploy Aliao in our own infrastructure?", "Yes. Enterprise customers can choose Aliao Cloud, dedicated regional hosting, private VPC or on-premise deployment based on their security and compliance requirements."],
  ["How does Aliao protect our data when using AI?", "Customer data is not used to train shared models by default. Enterprise controls include approved model routing, data residency, retention policies, human approval gates and complete audit trails."],
  ["Can developers build custom agents and integrations?", "Yes. Use Agent Studio, APIs, webhooks, tool calling, plugins and MCP to build agents that connect with your existing stack and business processes."],
];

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
          <button type="button">Product <i data-lucide="chevron-down"></i></button>
          <div class="nav-dropdown">
            <a href="/features.html#communication"><i data-lucide="message-square"></i><span><b>AI Communication</b><small>Messaging, calls and collaboration</small></span></a>
            <a href="/features.html#growth"><i data-lucide="users"></i><span><b>AI Customer Growth</b><small>Customer lifecycle and engagement</small></span></a>
            <a href="/features.html#marketing"><i data-lucide="wand-sparkles"></i><span><b>AI Marketing</b><small>Campaigns and automation</small></span></a>
            <a href="/features.html#agents"><i data-lucide="bot"></i><span><b>AI Agents</b><small>Tool calling and workflows</small></span></a>
            <a href="/features.html#features"><i data-lucide="grid-2x2"></i><span><b>Team Collaboration</b><small>Tasks, approvals and notes</small></span></a>
          </div>
        </div>
        <a href="/features.html#security">Security</a>
        <a href="/features.html#developers">Developers</a>
        <a href="/features.html#enterprise">Enterprise</a>
        <a href="/pricing.html">Pricing</a>
        <a href="/faq.html">FAQ</a>
      </nav>
      <div class="nav-actions">
        <a class="nav-signin" href="/download.html">Sign in</a>
        <div class="language-switcher">
          <button class="language-toggle" type="button" aria-label="Choose language" aria-expanded="false" aria-controls="languageMenu">
            <i data-lucide="globe-2"></i><span data-current-language>EN</span><i data-lucide="chevron-down"></i>
          </button>
          <div class="language-menu" id="languageMenu" hidden>
            <a href="/" hreflang="en" data-locale-link="en"><span>English</span><small>EN</small></a>
            <a href="/zh/" hreflang="zh-CN" data-locale-link="zh-CN"><span>简体中文</span><small>中文</small></a>
            <a href="/ar/" hreflang="ar-AE" data-locale-link="ar-AE"><span>العربية</span><small>دبي</small></a>
          </div>
        </div>
        <a class="button button-nav" href="/#cta" data-track-id="aliao_hero_start">Start free <i data-lucide="arrow-up-right"></i></a>
        <button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="mobileNav">
          <span></span><span></span>
        </button>
      </div>
    </div>
    <nav class="mobile-nav" id="mobileNav" aria-label="Mobile navigation" hidden>
      <a href="/features.html#communication">AI Communication</a>
      <a href="/features.html#growth">Customer Growth</a>
      <a href="/features.html#marketing">AI Marketing</a>
      <a href="/features.html#agents">AI Agents</a>
      <a href="/features.html#features">Team Collaboration</a>
      <a href="/pricing.html">Pricing</a>
      <a href="/faq.html">FAQ</a>
      <a href="/#cta">Start free <i data-lucide="arrow-up-right"></i></a>
      <div class="mobile-languages" aria-label="Choose language">
        <a href="/" hreflang="en" data-locale-link="en">EN</a>
        <a href="/zh/" hreflang="zh-CN" data-locale-link="zh-CN">中文</a>
        <a href="/ar/" hreflang="ar-AE" data-locale-link="ar-AE">العربية</a>
      </div>
    </nav>
  </header>`;

export const renderFinalCta = () => `<section class="final-cta" id="cta">
      <div class="cta-grid" aria-hidden="true"></div>
      <div class="cta-glow" aria-hidden="true"></div>
      <div class="page-shell reveal">
        <span class="brand-mark cta-mark" aria-hidden="true"><span></span><span></span></span>
        <h2>AI powers every conversation.</h2>
        <p>Bring your team, customers and AI agents together — and turn every connection into momentum.</p>
        <div><a class="button button-white" href="mailto:hello@aliao.site?subject=Start%20Free%20with%20Aliao%20AI" data-track-id="aliao_cta_start">Start Free <i data-lucide="arrow-right"></i></a><a class="button button-glass" href="mailto:sales@aliao.site?subject=Book%20an%20Aliao%20AI%20Demo" data-track-id="aliao_cta_demo">Book Demo <i data-lucide="calendar"></i></a></div>
        <small>Get started in minutes. No credit card required.</small>
      </div>
    </section>`;

export const renderCoreFooter = () => `<footer class="site-footer">
    <div class="page-shell footer-main">
      <div class="footer-brand"><a class="brand" href="/" aria-label="Aliao AI home"><span class="brand-mark" aria-hidden="true"><span></span><span></span></span><span>Aliao<sup>AI</sup></span></a><p>One platform. Infinite connections.</p><div><a href="https://www.linkedin.com" aria-label="LinkedIn"><i data-lucide="linkedin"></i></a><a href="https://x.com" aria-label="X"><i data-lucide="twitter"></i></a><a href="https://github.com" aria-label="GitHub"><i data-lucide="github"></i></a></div></div>
      <div class="footer-links"><div><b>Product</b><a href="/features.html#communication">AI Messaging</a><a href="/features.html#growth">Customer Engagement</a><a href="/features.html#agents">AI Agents</a><a href="/features.html#features">Team Workspace</a><a href="/pricing.html">Pricing</a><a href="/features.html#marketing">AI Marketing</a></div><div><b>Resources</b><a href="/faq.html">FAQ</a><a href="/features.html#developers">API Reference</a><a href="/features.html#enterprise">Enterprise</a></div><div><b>Company</b><a href="mailto:hello@aliao.site">About</a><a href="/blog/">Blog</a><a href="mailto:careers@aliao.site">Careers</a><a href="/features.html#security">Security</a><a href="mailto:hello@aliao.site">Contact</a></div></div>
    </div>
    <div class="page-shell footer-bottom"><span>© 2026 Aliao AI. All rights reserved.</span><div><a href="mailto:legal@aliao.site">Privacy</a><a href="mailto:legal@aliao.site">Terms</a><a href="mailto:legal@aliao.site">Cookies</a><nav class="footer-language" aria-label="Choose language"><i data-lucide="globe-2"></i><a href="/" hreflang="en" data-locale-link="en">EN</a><a href="/zh/" hreflang="zh-CN" data-locale-link="zh-CN">中文</a><a href="/ar/" hreflang="ar-AE" data-locale-link="ar-AE">العربية</a></nav></div></div>
  </footer>`;

export const renderPricingPlans = () => `<section class="pricing section-light" id="pricing">
      <div class="page-shell">
        <div class="section-header centered">
          <div class="billing-toggle"><button class="active" type="button" data-billing="monthly">Monthly</button><button type="button" data-billing="annual">Annual <span>Save 20%</span></button></div>
        </div>
        <div class="pricing-grid">
          <article class="pricing-card pricing-card--intl">
            <div class="badge">Starter</div>
            <h3>Starter</h3>
            <p>For small teams getting started with intelligent communication.</p>
            <div class="price"><b>$0</b> <span>/ user / month</span></div>
            <a class="button price-button" href="/#cta">Start free</a>
            <ul class="pricing-features">
              <li><i class="icon-check"></i>Up to 10 members</li>
              <li><i class="icon-check"></i>Unlimited messages</li>
              <li><i class="icon-check"></i>100 AI actions / month</li>
              <li><i class="icon-check"></i>3 integrations</li>
            </ul>
          </article>
          <article class="pricing-card highlight">
            <div class="badge">Most popular</div>
            <h3>Growth</h3>
            <p>For modern teams connecting work, customers and AI.</p>
            <div class="price"><b data-monthly="$18" data-annual="$14">$18</b> <span>/ user / month</span></div>
            <a class="button button-white" href="/#cta">Start free</a>
            <ul class="pricing-features">
              <li><i class="icon-check"></i>Unlimited members</li>
              <li><i class="icon-check"></i>5,000 AI actions / month</li>
              <li><i class="icon-check"></i>Customer CRM &amp; segments</li>
              <li><i class="icon-check"></i>AI campaign automation</li>
              <li><i class="icon-check"></i>Agent Studio access</li>
            </ul>
          </article>
          <article class="pricing-card pricing-card--enterprise">
            <div class="badge">Enterprise</div>
            <div class="pricing-ribbon">Recommended</div>
            <h3>Enterprise</h3>
            <p>For organizations that need control, scale and deployment choice.</p>
            <div class="price"><b>Custom</b></div>
            <a class="button price-button" href="/pricing.html#enterprise-contact">Contact sales</a>
            <ul class="pricing-features">
              <li><i class="icon-check"></i>Unlimited AI &amp; agents</li>
              <li><i class="icon-check"></i>SSO, SCIM &amp; audit logs</li>
              <li><i class="icon-check"></i>Private deployment</li>
              <li><i class="icon-check"></i>Custom data residency</li>
              <li><i class="icon-check"></i>Dedicated success team</li>
            </ul>
          </article>
        </div>
      </div>
    </section>`;

export const buildStructuredData = ({ canonicalUrl, description, lang, pageKey, pageTitle, siteDescription, siteUrl, translate }) => {
  const graph = [
    {
      "@type": "Organization",
      "@id": `${baseUrl}#organization`,
      name: "Aliao AI",
      url: baseUrl,
      email: "hello@aliao.site",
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
      alternateName: "Aliao AI Business Messaging Platform",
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
        "AI CRM",
        "Marketing Automation",
        "Private Deployment",
      ].map(translate),
      offers: {
        "@type": "Offer",
        name: translate("Starter"),
        url: `${siteUrl}pricing.html`,
        price: "0",
        priceCurrency: "USD",
        description: translate("Starter includes up to 10 members, unlimited messages, 100 AI actions per month and 3 integrations."),
      },
    },
  ];

  if (pageKey !== "index") {
    const labels = { features: "Features", faq: "FAQ", pricing: "Pricing" };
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
  return output;
};
