#!/usr/bin/env node

import { canonicalPath } from "./lib/canonical-urls.mjs";
import { assetExclusionMatcher } from "./lib/asset-exclusions.mjs";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const wranglerPath = path.join(root, "wrangler.jsonc");
const draftPath = "docs/HEADER_POLICY_DRAFT.md";
const minimumStaticMaxAge = 60 * 60;
const maximumUnversionedMaxAge = 30 * 24 * 60 * 60;
const minimumFingerprintedMaxAge = 365 * 24 * 60 * 60;
const ignoredDirectories = new Set(["__MACOSX", "dist", "node_modules", "playwright-report", "test-results"]);
const staticExtensions = new Set([
  ".avif", ".css", ".gif", ".ico", ".jpeg", ".jpg", ".js", ".mjs", ".mp3", ".mp4",
  ".ogg", ".png", ".svg", ".webm", ".webmanifest", ".webp", ".woff", ".woff2",
]);

const normalizePath = (value) => value.split(path.sep).join("/");

function readIfFile(filePath) {
  try {
    return fs.statSync(filePath).isFile() ? fs.readFileSync(filePath, "utf8") : null;
  } catch {
    return null;
  }
}

function wranglerValue(source, key) {
  const match = source.match(new RegExp(`"${key}"\\s*:\\s*"([^"]+)"`));
  return match?.[1] || null;
}

function parseHeaderFile(source, relativeFile) {
  const rules = [];
  let currentRule = null;

  source.split(/\r?\n/).forEach((line, index) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;

    if (!/^\s/.test(line)) {
      currentRule = { headers: new Map(), line: index + 1, pattern: trimmed, source: relativeFile };
      rules.push(currentRule);
      return;
    }

    if (!currentRule) {
      throw new Error(`${relativeFile}:${index + 1}: header appears before a route pattern`);
    }

    const separator = trimmed.indexOf(":");
    if (separator === -1) {
      throw new Error(`${relativeFile}:${index + 1}: expected "Header-Name: value"`);
    }

    const name = trimmed.slice(0, separator).trim().toLowerCase();
    const value = trimmed.slice(separator + 1).trim();
    if (!name || !value) {
      throw new Error(`${relativeFile}:${index + 1}: header name and value must not be empty`);
    }
    currentRule.headers.set(name, value);
  });

  return rules;
}

function pathPatternMatches(pattern, requestPath) {
  let normalizedPattern = pattern.split(/[?#]/, 1)[0];
  if (/^https?:\/\//i.test(pattern)) {
    try {
      normalizedPattern = new URL(pattern).pathname;
    } catch {
      return false;
    }
  }

  const escaped = normalizedPattern
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replaceAll("*", ".*");
  return new RegExp(`^${escaped}$`).test(requestPath);
}

function headersForPath(rules, requestPath) {
  const headers = new Map();
  for (const rule of rules) {
    if (!pathPatternMatches(rule.pattern, requestPath)) continue;
    for (const [name, value] of rule.headers) headers.set(name, value);
  }
  return headers;
}

function cacheDirectives(value) {
  const directives = new Map();
  for (const rawDirective of value.toLowerCase().split(",")) {
    const [rawName, rawValue] = rawDirective.trim().split("=", 2);
    if (rawName) directives.set(rawName, rawValue?.replace(/^"|"$/g, "") ?? true);
  }
  return directives;
}

function numericDirective(directives, name) {
  if (!directives.has(name)) return null;
  const value = Number(directives.get(name));
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function listFiles(directory) {
  if (!fs.existsSync(directory)) return [];
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || ignoredDirectories.has(entry.name)) continue;
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(absolutePath));
    if (entry.isFile()) files.push(absolutePath);
  }
  return files;
}

function routeForFile(filePath) {
  return `/${normalizePath(path.relative(root, filePath))}`;
}

function isFingerprinted(filePath) {
  return /(?:^|[._-])[a-f0-9]{8,}(?=\.)/i.test(path.basename(filePath));
}

const wranglerSource = readIfFile(wranglerPath);
const assetsDirectory = wranglerSource ? wranglerValue(wranglerSource, "directory") : null;
const workerEntry = wranglerSource ? wranglerValue(wranglerSource, "main") : null;
const headerCandidates = new Set([
  path.join(root, "_headers"),
  path.join(root, "public", "_headers"),
]);
if (assetsDirectory) headerCandidates.add(path.resolve(root, assetsDirectory, "_headers"));

const headerFiles = [...headerCandidates]
  .filter((filePath) => readIfFile(filePath) !== null)
  .sort((left, right) => left.localeCompare(right, "en"));

// Directories that must never be published as static assets.
const mustBeIgnored = [".git", "node_modules", "src", "wrangler.jsonc"];
const assetsIgnoreSource = assetsDirectory ? readIfFile(path.resolve(root, assetsDirectory, ".assetsignore")) : null;
if (assetsDirectory && assetsDirectory === ".") {
  const ignored = new Set((assetsIgnoreSource || "").split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith("#")));
  const missing = mustBeIgnored.filter((entry) => !ignored.has(entry));
  if (missing.length > 0) {
    console.error(`ERROR: assets directory is the repository root but .assetsignore does not exclude: ${missing.join(", ")}.`);
    console.error("These would be published as public static files on deploy.");
    process.exit(1);
  }
}

console.log("Production response header check");
if (wranglerSource) {
  const details = [assetsDirectory && `assets: ${assetsDirectory}`, workerEntry && `worker: ${workerEntry}`]
    .filter(Boolean)
    .join(", ");
  console.log(`- Found wrangler.jsonc${details ? ` (${details})` : ""}.`);
} else {
  console.log("- wrangler.jsonc: not found.");
}

if (headerFiles.length === 0) {
  console.log("- Declarative production header file: not found (_headers or public/_headers).");
  if (workerEntry) {
    const workerSource = readIfFile(path.resolve(root, workerEntry)) || "";
    const declaredNames = ["Cache-Control", "X-Content-Type-Options", "Referrer-Policy"]
      .filter((name) => workerSource.toLowerCase().includes(name.toLowerCase()));
    console.log(declaredNames.length > 0
      ? `- ${workerEntry}: header names found (${declaredNames.join(", ")}), but route policy cannot be verified declaratively.`
      : `- ${workerEntry}: no required response-header declarations detected.`);
  }
  console.warn("::warning title=Production headers undeclared::No production cache/security header policy is declared. HTML cache duration, static-asset caching, X-Content-Type-Options and Referrer-Policy could not be verified.");
  console.warn("WARNING: production response headers are UNDECLARED; this is reported without failing the build.");
  console.log(`- Suggested policy draft: ${draftPath}`);
  process.exit(0);
}

let rules;
try {
  rules = headerFiles.flatMap((filePath) => {
    const relativeFile = normalizePath(path.relative(root, filePath));
    console.log(`- Validating ${relativeFile}.`);
    return parseHeaderFile(fs.readFileSync(filePath, "utf8"), relativeFile);
  });
} catch (error) {
  console.error(`ERROR: ${error.message}`);
  process.exit(1);
}

const failures = [];
const isExcluded = assetExclusionMatcher(assetsIgnoreSource || "");
const productionFiles = listFiles(root).filter((file) => !isExcluded(normalizePath(path.relative(root, file))));
const htmlFiles = productionFiles.filter((filePath) => filePath.endsWith(".html"));
const htmlRoutes = new Set(htmlFiles.map(routeForFile));
for (const filePath of htmlFiles) {
  const requestPath = routeForFile(filePath);
  htmlRoutes.add(canonicalPath(requestPath));
}

for (const requestPath of [...htmlRoutes].sort()) {
  const headers = headersForPath(rules, requestPath);
  const cacheControl = headers.get("cache-control");
  if (!cacheControl) {
    failures.push(`${requestPath}: HTML has no Cache-Control declaration.`);
  } else {
    const directives = cacheDirectives(cacheControl);
    const maxAge = numericDirective(directives, "max-age");
    const sharedMaxAge = numericDirective(directives, "s-maxage");
    const explicitlyRevalidated = directives.has("no-cache") || directives.has("no-store");
    const isLongLived = directives.has("immutable")
      || (maxAge !== null && maxAge > minimumStaticMaxAge)
      || (sharedMaxAge !== null && sharedMaxAge > minimumStaticMaxAge);
    if (!explicitlyRevalidated && (maxAge === null || isLongLived)) {
      failures.push(`${requestPath}: HTML Cache-Control must require revalidation and must not be long-lived (found "${cacheControl}").`);
    }
  }

  const contentTypeOptions = headers.get("x-content-type-options")?.toLowerCase();
  if (contentTypeOptions !== "nosniff") {
    failures.push(`${requestPath}: X-Content-Type-Options: nosniff is not declared.`);
  }
  if (!headers.get("referrer-policy")) {
    failures.push(`${requestPath}: Referrer-Policy is not declared.`);
  }
}

const assetFiles = productionFiles.filter((filePath) => {
  const relativePath = normalizePath(path.relative(root, filePath));
  const isStaticDirectory = /^(?:assets|css|fonts|js)\//.test(relativePath);
  const isFingerprintedStaticFile = staticExtensions.has(path.extname(filePath).toLowerCase())
    && isFingerprinted(filePath);
  return isStaticDirectory || isFingerprintedStaticFile;
});

for (const filePath of assetFiles) {
  const requestPath = routeForFile(filePath);
  const cacheControl = headersForPath(rules, requestPath).get("cache-control");
  if (!cacheControl) {
    failures.push(`${requestPath}: static asset has no Cache-Control declaration.`);
    continue;
  }

  const directives = cacheDirectives(cacheControl);
  const maxAge = numericDirective(directives, "max-age");
  if (directives.has("no-store") || directives.has("private") || maxAge === null) {
    failures.push(`${requestPath}: static asset is not explicitly cacheable (found "${cacheControl}").`);
    continue;
  }

  if (isFingerprinted(filePath)) {
    if (maxAge < minimumFingerprintedMaxAge || !directives.has("immutable")) {
      failures.push(`${requestPath}: fingerprinted asset should use max-age>=31536000 and immutable (found "${cacheControl}").`);
    }
  } else if (maxAge < minimumStaticMaxAge || maxAge > maximumUnversionedMaxAge || directives.has("immutable")) {
    failures.push(`${requestPath}: unversioned static asset should use max-age between 3600 and 2592000 without immutable (found "${cacheControl}").`);
  }
}

if (failures.length > 0) {
  console.error(`ERROR: ${failures.length} production header policy issue(s) found:`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  console.error(`See ${draftPath} for the proposed policy.`);
  process.exit(1);
}

console.log(`PASS: ${htmlRoutes.size} HTML route(s) avoid long-lived caching and declare the required security headers.`);
console.log(`PASS: ${assetFiles.length} static asset(s) declare an appropriate Cache-Control policy.`);
