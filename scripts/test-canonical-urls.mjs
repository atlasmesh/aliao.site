import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { stripTypeScriptTypes } from "node:module";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { canonicalPath, canonicalUrl, normalizeHtmlUrls } from "./lib/canonical-urls.mjs";
import { attributes, readHead } from "./lib/seo-geo-checks.mjs";
import { createAssetResolver, publicHtmlFiles } from "./lib/static-preview.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
// Execute the actual Worker source, stripping types only (no duplicated logic).
const workerSource = stripTypeScriptTypes(read("src/index.ts"));
const { default: worker } = await import(`data:text/javascript;base64,${Buffer.from(workerSource).toString("base64")}`);
const resolve = createAssetResolver(root);

test("Worker returns 301 for legacy HTML, index, HTTP and www URLs, preserving queries before ASSETS", async () => {
  for (const [source, target] of [
    ["https://www.aliao.ai/pricing.html", "https://www.aliao.ai/pricing"],
    ["https://www.aliao.ai/zh/index.html", "https://www.aliao.ai/zh/"],
    ["https://www.aliao.ai/index.html", "https://www.aliao.ai/"],
    ["https://www.aliao.ai/x/index.html", "https://www.aliao.ai/x/"],
    ["https://www.aliao.ai/blog/example.html", "https://www.aliao.ai/blog/example"],
    ["https://www.aliao.ai/missing.html", "https://www.aliao.ai/missing"],
    ["http://aliao.ai/pricing.html", "https://www.aliao.ai/pricing"],
    ["http://www.aliao.ai/zh/index.html", "https://www.aliao.ai/zh/"],
    ["https://aliao.ai/pricing", "https://www.aliao.ai/pricing"],
    ["http://aliao.ai/", "https://www.aliao.ai/"],
    ["https://aliao.site/faq", "https://www.aliao.ai/faq"],
    ["https://www.aliao.site/assets/og-aliao-ai.png", "https://www.aliao.ai/assets/og-aliao-ai.png"],
  ]) {
    for (const query of ["", "?utm_source=legacy&next=%2Ffaq.html&empty="]) {
      const response = await worker.fetch(new Request(source + query), { ASSETS: { fetch() { assert.fail("redirect reached ASSETS"); } } });
      assert.equal(response.status, 301, source);
      assert.equal(response.headers.get("location"), target + query, source);
    }
  }
});

test("Worker passes clean pages, assets and queries through without changing the request or response", async () => {
  for (const route of ["/", "/pricing", "/zh/", "/zh/faq?next=/index.html", "/assets/og-aliao-ai.png", "/missing"]) {
    const request = new Request(`https://www.aliao.ai${route}`);
    const expected = new Response("asset binding result", { status: 202 });
    const response = await worker.fetch(request, { ASSETS: { fetch(received) { assert.equal(received, request); return expected; } } });
    assert.equal(response, expected);
  }
});

test("preview resolves extensionless files and directory indexes and exposes noncanonical redirects", () => {
  for (const [route, file] of [["/pricing", "pricing.html"], ["/zh/faq", "zh/faq.html"], ["/zh/", "zh/index.html"], ["/", "index.html"], ["/blog/", "blog/index.html"]]) {
    assert.deepEqual(resolve(route), { status: 200, filePath: path.join(root, file) });
  }
  for (const [route, status, location] of [["/pricing.html?a=1", 301, "/pricing?a=1"], ["/index.html", 301, "/"], ["/zh/index.html", 301, "/zh/"], ["/pricing/?a=1", 307, "/pricing?a=1"], ["/zh", 307, "/zh/"]]) {
    assert.deepEqual(resolve(route), { status, location });
  }
  for (const route of ["/missing", "/pricingd", "/scripts/check-canonical-urls.mjs", "/.git/config"]) assert.equal(resolve(route).status, 404, route);
});

test("all sitemap URLs pass through the actual Worker to the expected canonical page without a socket", async () => {
  const locs = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => loc);
  assert.ok(locs.length);
  for (const loc of locs) {
    const response = await worker.fetch(new Request(loc), { ASSETS: { fetch(request) {
      const result = resolve(request.url);
      assert.equal(result.status, 200, loc);
      return new Response(fs.readFileSync(result.filePath, "utf8"));
    } } });
    assert.equal(response.status, 200, loc);
    assert.equal(response.headers.get("location"), null, loc);
    assert.deepEqual(readHead(await response.text()).links("canonical").map((tag) => tag.href), [loc]);
  }
});

test("URL generation preserves query, fragments, external links and asset extensions", () => {
  assert.equal(canonicalPath("/index.html"), "/");
  assert.equal(canonicalPath("/zh/index.html"), "/zh/");
  assert.equal(canonicalUrl("./topic.html?a=1#section", "https://www.aliao.ai/blog/"), "/blog/topic?a=1#section");
  assert.equal(canonicalUrl("../index.html#faq", "https://www.aliao.ai/blog/"), "/#faq");
  for (const value of ["https://example.org/guide.html", "mailto:hello@aliao.ai", "/assets/og-aliao-ai.png", "#faq"]) assert.equal(canonicalUrl(value), value);
  const html = '<a href="/pricing.html?x=1&amp;y=2#enterprise-contact">Contact sales</a><a href="https://example.org/doc.html">External</a>';
  const output = normalizeHtmlUrls(html, "https://www.aliao.ai/");
  assert.equal(output, html.replace("/pricing.html", "/pricing"));
  assert.equal(normalizeHtmlUrls(output, "https://www.aliao.ai/"), output);
});

test("runtime resource navigation resolves pages and cross-page fragments and marks the active subtab", () => {
  const resources = publicHtmlFiles(root).filter((file) => /^(?:blog|cases|compare)\//.test(file));
  for (const file of resources) {
    const pathname = canonicalPath(`/${file}`);
    const header = {}, subtabs = { remove() {} };
    const document = {
      addEventListener(event, callback) { assert.equal(event, "DOMContentLoaded"); callback(); },
      querySelector(selector) {
        if (selector === "#sharedHeaderMount") return header;
        if (selector === "#sharedSubtabsMount") return subtabs;
        if (["main", ".floating-btns"].includes(selector)) return {};
        return null;
      },
    };
    vm.runInNewContext(read("js/shared-header.js"), { window: { location: { pathname } }, document });
    for (const [tag] of `${header.outerHTML}${subtabs.outerHTML || ""}`.matchAll(/<a\b[^>]*>/g)) {
      const href = attributes(tag).href;
      const url = new URL(href, `https://www.aliao.ai${pathname}`);
      if (url.origin !== "https://www.aliao.ai") continue;
      assert.ok(!url.pathname.endsWith(".html"), tag);
      const target = resolve(url.href);
      assert.equal(target.status, 200, tag);
      // A reachable page is insufficient when navigation points to a removed section.
      // Same-page #main is supplied by ensureMainLandmark at runtime.
      if (url.hash && url.pathname !== pathname) {
        const ids = [...fs.readFileSync(target.filePath, "utf8").matchAll(/<[a-z][^>]*>/gi)]
          .map(([element]) => attributes(element).id);
        assert.ok(ids.includes(decodeURIComponent(url.hash.slice(1))), `${pathname}: missing fragment ${href}`);
      }
    }
    if (!pathname.startsWith("/compare/")) {
      const active = [...subtabs.outerHTML.matchAll(/<a\b[^>]*aria-current="page"[^>]*>/g)];
      assert.equal(active.length, 1, pathname);
      assert.equal(new URL(attributes(active[0][0]).href, `https://www.aliao.ai${pathname}`).pathname, pathname);
    }
  }
});
