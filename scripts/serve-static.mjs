#!/usr/bin/env node

import { createStaticServer } from "./lib/static-preview.mjs";

const requestedPort = Number(process.argv[process.argv.indexOf("--port") + 1]);
const port = Number.isInteger(requestedPort) && requestedPort > 0 ? requestedPort : 4175;
const server = createStaticServer(process.cwd());
server.listen(port, "127.0.0.1", () => {
  console.log(`Aliao static preview: http://127.0.0.1:${port}`);
});
const close = () => server.close(() => process.exit(0));
process.on("SIGINT", close);
process.on("SIGTERM", close);
