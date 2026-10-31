#!/usr/bin/env node

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { canonicalPath, siteOrigin } from "./lib/canonical-urls.mjs";
import { attributes, readHead } from "./lib/seo-geo-checks.mjs";
import { createAssetResolver, createStaticServer, publicHtmlFiles } from "./lib/static-preview.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const resolve = createAssetResolver(root);
const sitemap = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc);
const inventory = read("scripts/seo-pages.txt").split("\n").filter((line) => line && !line.startsWith("#"))
  .map((line) => line.split("|"));
assert.ok(sitemap.length, "sitemap must contain URLs");
assert.equal(new Set(sitemap).size, sitemap.length, "duplicate sitemap URLs");
assert.deepEqual([...sitemap].sort(), inventory.map(([loc]) => loc).sort(), "sitemap/inventory mismatch");
assert.ok(!fs.existsSync(path.join(root, "pricing/index.html")), "obsolete pricing/index.html conflicts with /pricing");
const config = JSON.parse(read("wrangler.jsonc"));
assert.equal(config.assets.html_handling, "auto-trailing-slash");
assert.equal(config.assets.run_worker_first, true);

const assertUrl = (value, base, label) => {
  const url = new URL(value, base);
  if (!["http:", "https:"].includes(url.protocol) || !["aliao.ai", "www.aliao.ai", "aliao.site", "www.aliao.site"].includes(url.hostname)) return;
  assert.equal(url.origin, siteOrigin, `${label}: noncanonical origin ${value}`);
  assert.equal(canonicalPath(decodeURIComponent(url.pathname)), decodeURIComponent(url.pathname), `${label}: .html URL ${value}`);
  const result = resolve(url.href);
  assert.equal(result.status, 200, `${label}: ${value} resolves to ${result.status}${result.location ? ` -> ${result.location}` : ""}`);
};

const checkPage = (html, base, label) => {
  const head = readHead(html);
  for (const tag of head.links("canonical").concat(head.links("alternate"))) {
    if (tag.href) assertUrl(tag.href, base, `${label} ${tag.rel}`);
  }
  for (const value of head.meta("og:url")) assertUrl(value, base, `${label} og:url`);
  for (const [tag] of html.matchAll(/<a\b[^>]*>/gi)) {
    const { href } = attributes(tag);
    if (href !== undefined) assertUrl(href, base, `${label} href`);
  }
  const walk = (value) => {
    if (!value || typeof value !== "object") return;
    for (const [key, child] of Object.entries(value)) {
      if (["url", "@id", "item"].includes(key) && typeof child === "string") assertUrl(child, base, `${label} JSON-LD ${key}`);
      else walk(child);
    }
  };
  for (const [, json] of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) walk(JSON.parse(json));
};

for (const [loc, file] of inventory) {
  assert.equal(loc, `${siteOrigin}${canonicalPath(`/${file}`)}`, `${file}: inventory URL mismatch`);
  const result = resolve(loc);
  assert.equal(result.status, 200, `${loc}: must resolve directly without redirect`);
  assert.equal(result.filePath, path.join(root, file), `${loc}: wrong asset`);
  assert.deepEqual(readHead(read(file)).links("canonical").map((tag) => tag.href), [loc], `${file}: canonical must equal sitemap loc`);
}
const htmlFiles = publicHtmlFiles(root);
for (const file of htmlFiles) checkPage(read(file), `${siteOrigin}${canonicalPath(`/${file}`)}`, file);
for (const file of ["llms.txt", "llms-full.txt"]) {
  for (const [url] of read(file).matchAll(/https?:\/\/(?:www\.)?aliao\.(?:ai|site)[^\s)]*/g)) assertUrl(url, `${siteOrigin}/`, file);
}
console.log(`Static canonical checks passed: ${sitemap.length} sitemap URLs and ${htmlFiles.length} public pages (metadata, schema, hrefs and discovery links).`);

const server = createStaticServer(root);
try {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const localOrigin = `http://127.0.0.1:${server.address().port}`;
  for (const loc of sitemap) {
    const url = new URL(loc);
    const response = await fetch(`${localOrigin}${url.pathname}${url.search}`, { redirect: "manual", signal: AbortSignal.timeout(10_000) });
    assert.equal(response.status, 200, `${loc}: expected 200, got ${response.status}`);
    assert.equal(response.headers.get("location"), null, `${loc}: unexpected redirect`);
    const html = await response.text();
    assert.deepEqual(readHead(html).links("canonical").map((tag) => tag.href), [loc], `${loc}: canonical mismatch`);
    checkPage(html, loc, loc);
  }
  console.log(`HTTP canonical checks passed: all ${sitemap.length} sitemap URLs return 200 without redirects.`);
} catch (error) {
  console.error(`Canonical HTTP check failed: ${error.message}`);
  if (["EPERM", "EACCES"].includes(error.code)) console.error("Sandbox denied the preview listen socket; HTTP fetch verification must run in CI or an environment that permits local ports.");
  process.exitCode = 1;
} finally {
  if (server.listening) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}
