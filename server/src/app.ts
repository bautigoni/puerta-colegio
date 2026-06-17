import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { createHealthController } from "./controllers/healthController.js";
import { createMessageController } from "./controllers/messageController.js";
import type { RuntimeStateService } from "./services/runtimeStateService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..", "..");

const resolveClientDist = (clientName: "portal-operador" | "portal-receptor") =>
  path.resolve(rootDir, "client", clientName, "dist");

const sendClientFallback =
  (distPath: string) => (_request: express.Request, response: express.Response) => {
    response.sendFile(path.join(distPath, "index.html"));
  };

export const createApp = (state: RuntimeStateService) => {
  const app = express();
  const healthController = createHealthController(state);
  const messageController = createMessageController(state);
  const audioDir = path.resolve(rootDir, "server", "audio");
  const operatorDist = resolveClientDist("portal-operador");
  const receiverDist = resolveClientDist("portal-receptor");

  app.disable("x-powered-by");
  app.use(
    cors({
      origin: env.clientOrigins.length > 0 ? env.clientOrigins : true,
      credentials: true,
    }),
  );
  app.use(express.json());

  app.get("/api/health", healthController.health);
  app.get("/api/messages", messageController.listMessages);
  app.get("/api/history", messageController.listHistory);

  app.use("/audio", express.static(audioDir, { maxAge: "1h", immutable: false }));
  app.use("/operador", express.static(operatorDist));
  app.use("/receptor", express.static(receiverDist));
  app.get("/operador/*", sendClientFallback(operatorDist));
  app.get("/receptor/*", sendClientFallback(receiverDist));
  app.get("/", (_request, response) => response.redirect("/operador"));

  return app;
};
