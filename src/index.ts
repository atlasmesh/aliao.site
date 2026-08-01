interface Env {
  ASSETS: Fetcher;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // Serve static files from the assets binding so routes like / and /pricing.html work.
    return env.ASSETS.fetch(request);
  }
};
