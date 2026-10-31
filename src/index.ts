interface Env {
  ASSETS: Fetcher;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
    if (url.hostname === "www.aliao.site" || url.protocol === "http:") {
      return Response.redirect(`https://aliao.site${pathname}${url.search}`, 301);
    }
    if (pathname !== url.pathname) {
      url.pathname = pathname;
      return Response.redirect(url.href, 301);
    }
    return env.ASSETS.fetch(request);
  }
};
