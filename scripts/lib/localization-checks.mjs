// Check prose, accessible text, metadata and parsed JSON-LD without changing
// intentional spaces around Latin product names, numbers or Arabic words.
export const decodeText = (value) => value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (entity, name) => {
  if (name[0] === "#") {
    const code = name[1].toLowerCase() === "x" ? parseInt(name.slice(2), 16) : Number(name.slice(1));
    return code <= 0x10ffff ? String.fromCodePoint(code) : entity;
  }
  return { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" }[name.toLowerCase()];
});

export const plainText = (html) => decodeText(html.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();

export const localizedTextIssues = (raw, lang, location = "text") => {
  if (lang !== "zh-CN" && lang !== "ar-AE") return [];
  const issues = [];
  const text = decodeText(raw).trim();
  if (!text) return issues;
  const report = (reason) => issues.push(`${location}: ${reason}: ${text}`);
  // Horizontal spaces are significant; source indentation between lines is not.
  if (/\S[\t\p{Zs}]{2,}\S/u.test(text)) report("repeated spaces in localized text");
  if (lang === "zh-CN" && /\p{Script=Han}[\t\p{Zs}]+(?=[\p{Script=Han}，。！？；：、）】》])|[，。！？；：、（【《][\t\p{Zs}]+(?=\p{Script=Han})/u.test(text)) {
    report("isolated space between Chinese words or punctuation");
  }
  if (lang === "ar-AE" && /\p{Script=Arabic}/u.test(text) && /\s+[،؛؟.!?:](?:\s|$)|\s+[،؛؟]/u.test(text)) {
    report("space before Arabic punctuation");
  }
  // Agent Studio is a product name. AI Agent(s) is generic copy and must be
  // translated, including navigation, search keywords and JSON-LD strings.
  const genericCopy = text.replace(/\bAgent Studio\b/g, "").replace(/\b(?:https?:\/\/|[\w.-]+\.[a-z]{2,}\/)[^\s<>]*/gi, "");
  const platformIdentifier = location.endsWith(".operatingSystem") && text === "Web, iOS, Android";
  if (!platformIdentifier && /\b(?:agents?|webhooks?|SLA|Starter|Growth|Enterprise|Web|Messaging|Messenger|Customer Engagement|Customer Success|Private Community|Workspace|Communication Platform|Pricing|Team collaboration)\b/i.test(genericCopy)) {
    report("untranslated generic terminology");
  }
  if (lang === "zh-CN" && /AI\s*(?:代理|机器人)|智能代理/u.test(text)) report("use 智能体 for generic AI agent terminology");
  if (lang === "zh-CN" && /\p{Script=Han} +[A-Za-z0-9]|[A-Za-z0-9] +\p{Script=Han}/u.test(text.replaceAll("AI 智能体", "AI智能体"))) report("unnecessary Chinese/Latin spacing");
  if (lang === "ar-AE" && /\b(?:APIs?|CRM|MCP|VPC|IM|English|EN)\b/.test(genericCopy)) report("untranslated Arabic terminology");
  return issues;
};

export const localizationIssues = (html, lang) => {
  if (lang !== "zh-CN" && lang !== "ar-AE") return [];
  const issues = [];
  const checkText = (raw, location) => {
    issues.push(...localizedTextIssues(raw, lang, location));
    const readable = /^(?:prose|aria-label|title|placeholder|alt|keywords)$/.test(location)
      || /^content:(?:description|og:(?:title|description|image:alt)|twitter:(?:title|description|image:alt))$/.test(location)
      || /^JSON-LD.*\.(?:name|text|description|alternateName|featureList\.\d+)$/.test(location);
    if (lang === "ar-AE" && readable) {
      const text = decodeText(raw).trim();
      // Product/brand names, the compact brand mark, URLs and keyboard keys
      // retain their spelling. Generic English prose must be translated.
      const remainder = /^(?:A|AI|⌘ K)$/.test(text) ? "" : text
        .replace(/\b(?:https?:\/\/|[\w.-]+\.[a-z]{2,}\/)[^\s<>]*/gi, "")
        .replace(/\b(?:Aliao(?: AI| Cloud)?|Agent Studio|iOS|Android|iPhone|iPad|WhatsApp|Telegram)\b/gi, "");
      if (/[a-z]/i.test(remainder)) issues.push(`${location}: untranslated English in Arabic: ${text}`);
    }
  };

  const prose = html.replace(/<!--[\s\S]*?-->|<(script|style|pre|code)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    // English autonyms with matching language metadata are intentional; still check attributes.
    .replace(/(<a\b(?=[^>]*\sdata-locale-link=["']en["'])(?=[^>]*\slang=["']en["'])[^>]*>)(?:English|EN|<span>English<\/span><small>EN<\/small>)(<\/a>)/g, "$1$2")
    .replace(/<\/?(?:strong|b|em)\b[^>]*>/gi, "");
  for (const token of prose.match(/<[^>]+>|[^<]+/g) || []) {
    if (!token.startsWith("<")) checkText(token, "prose");
    else {
      for (const match of token.matchAll(/\s(aria-label|title|placeholder|alt|content)=(?:"([^"]*)"|'([^']*)')/g)) {
        const location = match[1] === "content" ? (/<meta\s[^>]*name=["']keywords["']/i.test(token) ? "keywords" : `content:${token.match(/(?:name|property)=["']([^"']+)/)?.[1]}`) : match[1];
        checkText(match[2] ?? match[3], location);
      }
    }
  }

  const walk = (value, location) => {
    if (typeof value === "string") checkText(value, location);
    else if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) walk(child, `${location}.${key}`);
    }
  };
  for (const script of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      walk(JSON.parse(script[1]), "JSON-LD");
    } catch (error) {
      issues.push(`invalid JSON-LD: ${error.message}`);
    }
  }
  return issues;
};
