export const siteOrigin = "https://www.aliao.ai";

// Files remain .html on disk; only public URL paths lose the extension.
export const canonicalPath = (pathname) => pathname
  .replace(/\/index\.html$/, "/")
  .replace(/\.html$/, "");

export const canonicalUrl = (value, base = `${siteOrigin}/`) => {
  const url = new URL(value, base);
  if (!["http:", "https:"].includes(url.protocol) || !["aliao.ai", "www.aliao.ai", "aliao.site", "www.aliao.site"].includes(url.hostname)) return value;
  const pathname = canonicalPath(url.pathname);
  if (/^(?:https?:)?\/\//.test(value)) return `${siteOrigin}${pathname}${url.search}${url.hash}`;
  // Preserve already-clean relative URLs, anchors and non-HTML asset links.
  return pathname === url.pathname ? value : `${pathname}${url.search}${url.hash}`;
};

export const normalizeHtmlUrls = (html, base) => html
  .replace(/(\bhref\s*=\s*)(["'])(.*?)\2/gi, (_match, prefix, quote, value) => `${prefix}${quote}${canonicalUrl(value, base)}${quote}`)
  .replace(/(<meta\b[^>]*property=["']og:url["'][^>]*content=)(["'])(.*?)\2/gi,
    (_match, prefix, quote, value) => `${prefix}${quote}${canonicalUrl(value, base)}${quote}`)
  .replace(/(<script\b[^>]*type=["']application\/ld\+json["'][^>]*>)([\s\S]*?)(<\/script>)/gi,
    (_match, start, json, end) => start + json.replace(/("(?:url|@id|item)"\s*:\s*)("(?:[^"\\]|\\.)*")/g,
      (_field, prefix, value) => prefix + JSON.stringify(canonicalUrl(JSON.parse(value), base))) + end);

export const normalizeDiscoveryUrls = (source) => source.replace(/https?:\/\/(?:www\.)?aliao\.(?:ai|site)(?:\/[^\s<>"')|]*)?/g,
  (value) => canonicalUrl(value));
