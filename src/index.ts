interface Env {
  ASSETS: Fetcher;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname === "www.aliao.site" || url.protocol === "http:") {
      return Response.redirect(`https://aliao.site${url.pathname}${url.search}`, 301);
    }
    return env.ASSETS.fetch(request);
  }
};
