import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { assetExclusionMatcher } from "./asset-exclusions.mjs";
import { canonicalPath } from "./canonical-urls.mjs";

const mimeTypes = {
  ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon", ".jpeg": "image/jpeg", ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json", ".webp": "image/webp",
  ".woff": "font/woff", ".woff2": "font/woff2", ".xml": "application/xml",
};

export const publicHtmlFiles = (root) => {
  const excluded = assetExclusionMatcher(fs.readFileSync(path.join(root, ".assetsignore"), "utf8"));
  const visit = (directory) => fs.readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const file = path.posix.join(directory, entry.name);
    if (excluded(file)) return [];
    return entry.isDirectory() ? visit(file) : entry.isFile() && file.endsWith(".html") ? [file] : [];
  });
  return visit("").sort();
};

// Site-local equivalent of auto-trailing-slash. Never hide redirects by serving
// directory indexes without '/', or file pages with '/'.
export const createAssetResolver = (root) => {
  root = path.resolve(root);
  const excluded = assetExclusionMatcher(fs.readFileSync(path.join(root, ".assetsignore"), "utf8"));
  const fileAt = (pathname) => {
    const filePath = path.resolve(root, `.${pathname}`);
    if (!filePath.startsWith(`${root}${path.sep}`) || excluded(path.relative(root, filePath))) return null;
    return fs.statSync(filePath, { throwIfNoEntry: false })?.isFile() ? filePath : null;
  };
  return (requestUrl) => {
    const url = new URL(requestUrl, "http://localhost");
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); } catch { return { status: 400 }; }
    if (pathname.includes("\0") || pathname.includes("\\")) return { status: 400 };
    const clean = canonicalPath(url.pathname);
    if (clean !== url.pathname) return { status: 301, location: clean + url.search };
    const redirect = (target) => ({ status: 307, location: target + url.search });
    const found = (filePath) => ({ status: 200, filePath });
    if (pathname.endsWith("/")) {
      const index = fileAt(`${pathname}index.html`);
      if (index) return found(index);
      if (fileAt(`${pathname.slice(0, -1)}.html`)) return redirect(url.pathname.slice(0, -1));
    } else {
      const exact = fileAt(pathname);
      if (exact) return found(exact);
      const html = fileAt(`${pathname}.html`);
      if (html) return found(html);
      if (fileAt(`${pathname}/index.html`)) return redirect(`${url.pathname}/`);
    }
    return { status: 404 };
  };
};

export const createStaticServer = (root) => {
  const resolve = createAssetResolver(root);
  return http.createServer((request, response) => {
    const result = resolve(request.url || "/");
    if (result.location) return response.writeHead(result.status, { Location: result.location }).end();
    if (!result.filePath) return response.writeHead(result.status).end("Not found");
    response.writeHead(200, {
      "Cache-Control": "no-store",
      "Content-Length": fs.statSync(result.filePath).size,
      "Content-Type": mimeTypes[path.extname(result.filePath).toLowerCase()] || "application/octet-stream",
    });
    if (request.method === "HEAD") return response.end();
    fs.createReadStream(result.filePath).pipe(response);
  });
};
