import http from "node:http";
import { env } from "./config/env.js";
import { createApp } from "./app.js";
import { RuntimeStateService } from "./services/runtimeStateService.js";
import { attachSocketServer } from "./sockets/socketServer.js";

const state = new RuntimeStateService();
const app = createApp(state);
const httpServer = http.createServer(app);

attachSocketServer(httpServer, state);

httpServer.listen(env.port, "0.0.0.0", () => {
  console.log(`Internal door audio server listening on http://localhost:${env.port}`);
});
