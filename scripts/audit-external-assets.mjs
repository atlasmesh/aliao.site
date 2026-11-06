#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assetExclusionMatcher } from "./lib/asset-exclusions.mjs";
import { decodeText } from "./lib/localization-checks.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputFile = path.join(root, "docs", "ASSET_AUDIT.md");
const sourceExtensions = new Set([".html", ".css", ".js", ".mjs", ".cjs"]);
const excludedDirectories = new Set([
  ".git",
  ".wrangler",
  "__MACOSX",
  "coverage",
  "dist",
  "node_modules",
  "playwright-report",
  "test-results",
]);
const firstPartyDomain = /(^|\.)aliao\.(?:ai|site)$/i;
const localDomains = new Set(["localhost", "127.0.0.1", "0.0.0.0", "::1"]);
const knownPurposes = new Map([
  ["fonts.googleapis.com", {
    kind: "Remote font",
    purpose: "Google Fonts stylesheet for Geist, Geist Mono, Noto Sans Arabic and Noto Sans SC.",
  }],
  ["fonts.gstatic.com", {
    kind: "Remote font",
    purpose: "Google Fonts binary origin, declared as a connection hint before font downloads.",
  }],
  ["hm.baidu.com", {
    kind: "Analytics",
    purpose: "Baidu Analytics loaded after window load during an idle callback.",
  }],
  ["interactive-examples.mdn.mozilla.net", {
    kind: "Remote media",
    purpose: "Placeholder MP4 used by the product-demo video modal.",
  }],
  ["desk.relaynet.io", {
    kind: "Support widget",
    purpose: "Self-hosted Chatwoot customer-service widget SDK and inbox.",
  }],
  ["tongji.atlasmesh.io", {
    kind: "Analytics",
    purpose: "Matomo analytics script and collection endpoint.",
  }],
  ["unpkg.com", {
    kind: "Third-party script",
    purpose: "Pinned Lucide icon runtime loaded asynchronously after HTML parsing.",
  }],
]);

const records = new Map();
const occurrences = new Set();

function compareText(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

function listSourceFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true })
    .sort((left, right) => compareText(left.name, right.name))
    .flatMap((entry) => {
      if (entry.isDirectory() && excludedDirectories.has(entry.name)) return [];
      const absolutePath = path.join(directory, entry.name);
      if (entry.isDirectory()) return listSourceFiles(absolutePath);
      if (!entry.isFile() || !sourceExtensions.has(path.extname(entry.name).toLowerCase())) return [];
      return [absolutePath];
    });
}

function lineNumberAt(content, index) {
  return content.slice(0, index).split("\n").length;
}

function normalizeUrl(rawUrl) {
  const decoded = rawUrl.replaceAll("&amp;", "&").trim();
  const protocolRelative = decoded.startsWith("//");
  const candidate = protocolRelative ? `https:${decoded}` : decoded;

  try {
    const url = new URL(candidate);
    return {
      hostname: url.hostname.toLowerCase(),
      normalized: url.href,
      transport: protocolRelative ? "protocol-relative" : url.protocol.replace(":", "").toUpperCase(),
      pathname: url.pathname,
    };
  } catch {
    return null;
  }
}

function inferredMetadata(hostname, sourceType, pathname) {
  if (knownPurposes.has(hostname)) return knownPurposes.get(hostname);
  if (/\.(?:woff2?|ttf|otf)$/i.test(pathname)) {
    return { kind: "Remote font", purpose: "Remote font binary referenced by site styles." };
  }
  if (/\.(?:mp4|webm|mov|mp3|wav|ogg)$/i.test(pathname)) {
    return { kind: "Remote media", purpose: "Remote audio or video asset loaded by the site runtime." };
  }
  if (sourceType === "script") {
    return { kind: "Third-party script", purpose: "External JavaScript loaded by a page or runtime loader." };
  }
  if (sourceType === "stylesheet") {
    return { kind: "Third-party stylesheet", purpose: "External stylesheet loaded by the site." };
  }
  if (sourceType === "connection hint") {
    return { kind: "Connection hint", purpose: "Early connection hint for a third-party origin." };
  }
  if (sourceType === "image") {
    return { kind: "Remote image", purpose: "Remote image loaded by the site." };
  }
  if (sourceType === "frame") {
    return { kind: "Embedded content", purpose: "Third-party document embedded in a page." };
  }
  return { kind: "Third-party asset", purpose: "Remote resource loaded by the site." };
}

function addRecord(rawUrl, relativeFile, line, sourceType) {
  const parsed = normalizeUrl(rawUrl);
  if (!parsed || firstPartyDomain.test(parsed.hostname) || localDomains.has(parsed.hostname)) return;

  const occurrenceKey = `${relativeFile}:${line}:${parsed.normalized}`;
  if (occurrences.has(occurrenceKey)) return;
  occurrences.add(occurrenceKey);

  const metadata = inferredMetadata(parsed.hostname, sourceType, parsed.pathname);
  const record = records.get(parsed.hostname) || {
    files: new Set(),
    kind: metadata.kind,
    purposes: new Set(),
    references: 0,
    transports: new Set(),
  };

  record.files.add(relativeFile);
  record.purposes.add(metadata.purpose);
  record.references += 1;
  record.transports.add(parsed.transport);
  records.set(parsed.hostname, record);
}

function attributesFromTag(tag) {
  const attributes = new Map();
  const pattern = /([:\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  for (const match of tag.matchAll(pattern)) {
    attributes.set(match[1].toLowerCase(), match[2] ?? match[3] ?? match[4] ?? "");
  }
  return attributes;
}

function addSrcset(value, relativeFile, line, sourceType) {
  for (const candidate of value.split(",")) {
    const url = candidate.trim().split(/\s+/)[0];
    if (url) addRecord(url, relativeFile, line, sourceType);
  }
}

function scanHtml(content, relativeFile) {
  const tagPattern = /<(script|link|img|source|video|audio|iframe|embed|object)\b[^>]*>/gis;

  for (const match of content.matchAll(tagPattern)) {
    const tagName = match[1].toLowerCase();
    const attributes = attributesFromTag(match[0]);
    const line = lineNumberAt(content, match.index);

    if (tagName === "script" && attributes.has("src")) {
      addRecord(attributes.get("src"), relativeFile, line, "script");
      continue;
    }

    if (tagName === "link" && attributes.has("href")) {
      const rel = new Set((attributes.get("rel") || "").toLowerCase().split(/\s+/));
      if (rel.has("stylesheet")) addRecord(attributes.get("href"), relativeFile, line, "stylesheet");
      else if (rel.has("preconnect") || rel.has("dns-prefetch")) {
        addRecord(attributes.get("href"), relativeFile, line, "connection hint");
      } else if (["icon", "manifest", "modulepreload", "preload"].some((value) => rel.has(value))) {
        addRecord(attributes.get("href"), relativeFile, line, "asset");
      }
      continue;
    }

    const sourceType = tagName === "iframe" || tagName === "embed" || tagName === "object"
      ? "frame"
      : tagName === "img"
        ? "image"
        : "media";
    const attributeNames = tagName === "object" ? ["data"] : ["src", "poster"];
    for (const attributeName of attributeNames) {
      if (attributes.has(attributeName)) addRecord(attributes.get(attributeName), relativeFile, line, sourceType);
    }
    if (attributes.has("srcset")) addSrcset(attributes.get("srcset"), relativeFile, line, sourceType);
  }
}

function scanCss(content, relativeFile) {
  const importPattern = /@import\s+(?:url\(\s*)?["']?((?:https?:)?\/\/[^\s"')]+)["']?\s*\)?/gi;
  const urlPattern = /url\(\s*["']?((?:https?:)?\/\/[^\s"')]+)["']?\s*\)/gi;

  for (const match of content.matchAll(importPattern)) {
    addRecord(match[1], relativeFile, lineNumberAt(content, match.index), "stylesheet");
  }
  for (const match of content.matchAll(urlPattern)) {
    addRecord(match[1], relativeFile, lineNumberAt(content, match.index), "asset");
  }
}

function scanDynamicResources(content, relativeFile) {
  const literalPattern = /(["'`])((?:https?:)?\/\/[A-Za-z0-9[\].:_-]+[^\s"'`<>]*)\1/g;

  for (const match of content.matchAll(literalPattern)) {
    const rawUrl = match[2];
    const parsed = normalizeUrl(rawUrl);
    if (!parsed) continue;
    const lineStart = content.lastIndexOf("\n", match.index) + 1;
    const lineEnd = content.indexOf("\n", match.index);
    const lineText = content.slice(lineStart, lineEnd === -1 ? content.length : lineEnd);
    const isKnownResource = knownPurposes.has(parsed.hostname);
    const isAssignedResource = /\.(?:src|poster)\s*=/.test(lineText);
    const isMediaLiteral = /\.(?:mp4|webm|mov|mp3|wav|ogg)(?:[?#]|$)/i.test(parsed.pathname);

    if (!isKnownResource && !isAssignedResource && !isMediaLiteral) continue;
    const sourceType = isMediaLiteral ? "media" : "script";
    addRecord(rawUrl, relativeFile, lineNumberAt(content, match.index), sourceType);
  }
}

function markdownCell(value) {
  return value.replaceAll("|", "\\|").replaceAll("\n", " ");
}

function formatFileList(files) {
  return [...files].sort(compareText).map((file) => `\`${file}\``).join(", ");
}

function recommendationsFor(hostnames) {
  const recommendations = [];
  if (hostnames.some((hostname) => hostname === "fonts.googleapis.com" || hostname === "fonts.gstatic.com")) {
    recommendations.push("**Fonts:** self-host the required WOFF2 subsets for Geist, Geist Mono, Noto Sans Arabic and Noto Sans SC; keep `font-display: swap` and the existing system-font stack as the no-network fallback.");
  }
  if (hostnames.includes("unpkg.com")) {
    recommendations.push("**Icons:** vendor the pinned Lucide runtime (or replace it with checked-in SVG sprites), add an integrity check during updates, and keep text/ARIA labels so controls remain usable if icons fail.");
  }
  if (hostnames.includes("hm.baidu.com") || hostnames.includes("tongji.atlasmesh.io")) {
    recommendations.push("**Analytics:** document the data purpose and retention, load analytics only after the applicable consent decision, and prefer the self-hosted Matomo origin. Keep the site functional when either tracker is blocked.");
  }
  if (hostnames.includes("desk.relaynet.io")) {
    recommendations.push("**Support widget:** keep the Chatwoot launcher optional and the site usable if desk.relaynet.io is blocked. Do not restore the retired aikf-launcher button.");
  }
  if (hostnames.includes("interactive-examples.mdn.mozilla.net")) {
    recommendations.push("**Demo media:** replace the MDN placeholder with an owned, compressed video plus a local poster; retain a text fallback and avoid autoplay when the asset is unavailable or reduced motion is requested.");
  }
  if (hostnames.includes("12.168.2.200")) {
    recommendations.push("**Test script:** keep `test.html` out of production publishing, or move the dependency to an approved HTTPS/self-hosted path. Its current plain-HTTP origin has no reliable public fallback.");
  }
  recommendations.push("**Operational fallback:** apply explicit timeouts/error handling to optional third-party loads and verify that navigation, core copy, CTAs and local assets remain usable with all third-party requests blocked.");
  return recommendations;
}

const sourceFiles = listSourceFiles(root);
const isExcluded = assetExclusionMatcher(fs.readFileSync(path.join(root, ".assetsignore"), "utf8"));
const indexNowKey = "ba5767052a903be1a8d8545029a4c479";
const indexNowFile = `${indexNowKey}.txt`;
const publicHtmlFiles = sourceFiles.filter((file) => file.endsWith(".html") && !isExcluded(path.relative(root, file)));
const publicationFailures = [];
for (const file of ["pricingd.html", "sites/index.html", ".openai/hosting.json", "arc-token/index.html", "AGENTS.md", "CLAUDE.md", "INTERNAL.md", "archive.zip", "nested/archive.zip"]) {
  if (!isExcluded(file)) publicationFailures.push(`${file}: internal asset must be excluded`);
}
for (const file of ["_headers", "imges", "imges/example.png", "llms.txt", "llms-full.txt", "robots.txt", "sitemap.xml", indexNowFile]) {
  if (isExcluded(file)) publicationFailures.push(`${file}: required public asset is excluded`);
  if (file !== "imges/example.png" && !fs.existsSync(path.join(root, file))) publicationFailures.push(`${file}: required asset is missing`);
}
if (!fs.existsSync(path.join(root, indexNowFile)) || fs.readFileSync(path.join(root, indexNowFile), "utf8") !== indexNowKey) {
  publicationFailures.push(`${indexNowFile}: must contain exactly the IndexNow key without a newline`);
}
if (!/^Sitemap: https:\/\/www\.aliao\.ai\/sitemap\.xml\r?$/m.test(fs.readFileSync(path.join(root, "robots.txt"), "utf8"))) {
  publicationFailures.push("robots.txt: canonical sitemap declaration is missing");
}
for (const file of publicHtmlFiles) {
  const relativeFile = path.relative(root, file);
  const content = fs.readFileSync(file, "utf8").replace(/<!--[\s\S]*?-->/g, "");
  for (const [tag] of content.matchAll(/<[a-z][^>]*>/gi)) {
    for (const [name, value] of attributesFromTag(tag)) {
      if (!["href", "src", "srcset", "poster", "data", "action"].includes(name)) continue;
      const urls = name === "srcset" ? value.split(",").map((candidate) => candidate.trim().split(/\s+/)[0]) : [value];
      for (const rawUrl of urls) {
        const url = new URL(decodeText(rawUrl), `https://www.aliao.ai/${relativeFile}`);
        if (!["aliao.ai", "www.aliao.ai", "aliao.site", "www.aliao.site"].includes(url.hostname)) continue;
        const target = decodeURIComponent(url.pathname).replace(/^\//, "");
        const candidates = [target];
        if (fs.existsSync(path.join(root, `${target}.html`))) candidates.push(`${target}.html`);
        if (candidates.some(isExcluded)) publicationFailures.push(`${relativeFile}: public page references excluded asset ${rawUrl}`);
      }
    }
  }
}
if (publicationFailures.length) {
  publicationFailures.forEach((failure) => console.error(`ERROR: ${failure}`));
  process.exit(1);
}
console.log(`Public asset audit: ${publicHtmlFiles.length} HTML files have no excluded links; IndexNow key and required public assets are present.`);

for (const absoluteFile of sourceFiles) {
  const relativeFile = path.relative(root, absoluteFile).split(path.sep).join("/");
  const content = fs.readFileSync(absoluteFile, "utf8");
  const extension = path.extname(absoluteFile).toLowerCase();
  if (extension === ".html") scanHtml(content, relativeFile);
  if (extension === ".css" || extension === ".html") scanCss(content, relativeFile);
  if ([".html", ".js", ".mjs", ".cjs"].includes(extension)) scanDynamicResources(content, relativeFile);
}

const hostnames = [...records.keys()].sort(compareText);
const totalReferences = hostnames.reduce((total, hostname) => total + records.get(hostname).references, 0);
const lines = [
  "# External Asset Audit",
  "",
  "> Generated by `npm run audit:assets`. Do not edit by hand.",
  "",
  "This is a source-reference inventory; the audit makes no network requests. It scans repository HTML, CSS and JavaScript (including `.mjs`/`.cjs`) while excluding dependency, build-output and test-artifact directories. First-party `aliao.ai` URLs, navigation links, canonical metadata and JSON-LD identifiers are not treated as third-party assets.",
  "",
  "## Summary",
  "",
  `- Source files scanned: ${sourceFiles.length}`,
  `- External asset domains: ${hostnames.length}`,
  `- Source references: ${totalReferences}`,
  `- Public HTML files checked for excluded links: ${publicHtmlFiles.length} (none found)`,
  `- IndexNow verification: \`${indexNowFile}\` contains the exact key and is public.`,
  "- Publication checks preserve `_headers`, `imges`, AI discovery files and the canonical sitemap declaration in `robots.txt`.",
  "",
  "| Domain | Type | References | Transport | Purpose |",
  "| --- | --- | ---: | --- | --- |",
];

if (hostnames.length === 0) {
  lines.push("| None | — | 0 | — | No remote assets detected. |");
} else {
  for (const hostname of hostnames) {
    const record = records.get(hostname);
    lines.push(`| \`${hostname}\` | ${markdownCell(record.kind)} | ${record.references} | ${[...record.transports].sort(compareText).join(", ")} | ${markdownCell([...record.purposes].sort(compareText).join(" "))} |`);
  }
}

lines.push("", "## Referencing files", "");
if (hostnames.length === 0) {
  lines.push("No referencing files.");
} else {
  for (const hostname of hostnames) {
    lines.push(`- **${hostname}:** ${formatFileList(records.get(hostname).files)}`);
  }
}

lines.push("", "## Self-hosting and fallback recommendations", "");
for (const recommendation of recommendationsFor(hostnames)) lines.push(`- ${recommendation}`);
lines.push("");

fs.mkdirSync(path.dirname(outputFile), { recursive: true });
fs.writeFileSync(outputFile, `${lines.join("\n")}\n`);
console.log(`External asset audit: ${hostnames.length} domains, ${totalReferences} references across ${sourceFiles.length} source files.`);
console.log(`Wrote ${path.relative(root, outputFile)}.`);
