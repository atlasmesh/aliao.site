interface Env {
  ASSETS: Fetcher;
}

const CANONICAL_HOST = "www.aliao.ai";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
    const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    if (!isLocal && (url.hostname !== CANONICAL_HOST || url.protocol === "http:")) {
      return Response.redirect(`https://${CANONICAL_HOST}${pathname}${url.search}`, 301);
    }
    if (pathname !== url.pathname) {
      url.pathname = pathname;
      return Response.redirect(url.href, 301);
    }
    return env.ASSETS.fetch(request);
  }
};
