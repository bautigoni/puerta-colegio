import { randomUUID } from "node:crypto";
import type { Server as HttpServer } from "node:http";
import {
  findPresetMessage,
  type AudioCommand,
  type ClientToServerEvents,
  type CommandAck,
  type InterServerEvents,
  type PresetMessageId,
  type ServerToClientEvents,
  type SocketData,
} from "@school-door/shared";
import { Server } from "socket.io";
import { env } from "../config/env.js";
import type { RuntimeStateService } from "../services/runtimeStateService.js";

const emitPresence = (
  io: Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>,
  state: RuntimeStateService,
) => {
  io.emit("system:presence", state.getPresence());
};

const emitHistory = (
  io: Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>,
  state: RuntimeStateService,
) => {
  io.emit("history:update", state.getHistory());
};

const ack = (callback: ((ack: CommandAck) => void) | undefined, payload: CommandAck) => {
  callback?.(payload);
};

export const attachSocketServer = (httpServer: HttpServer, state: RuntimeStateService) => {
  const io = new Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>(
    httpServer,
    {
      cors: {
        origin: env.clientOrigins.length > 0 ? env.clientOrigins : true,
        credentials: true,
      },
      pingInterval: 15_000,
      pingTimeout: 20_000,
    },
  );

  io.on("connection", (socket) => {
    socket.on("client:register", (registration, callback) => {
      const client = state.register(socket.id, registration);

      socket.data.role = client.role;
      socket.data.name = client.name;
      socket.data.deviceId = client.deviceId;
      socket.data.registeredAt = client.registeredAt;
      socket.join(client.role);

      ack(callback, {
        ok: true,
        message: client.role === "receiver" ? "PC receptora conectada" : "Operador conectado",
      });

      socket.emit("history:update", state.getHistory());
      emitPresence(io, state);
    });

    socket.on("audio:command", (messageId, callback) => {
      if (socket.data.role !== "operator") {
        ack(callback, {
          ok: false,
          message: "Solo el portal operador puede enviar audios.",
        });
        return;
      }

      const preset = findPresetMessage(messageId);
      if (!preset) {
        ack(callback, {
          ok: false,
          message: "El mensaje solicitado no existe.",
        });
        return;
      }

      const receiversOnline = state.countByRole("receiver");
      const actionId = randomUUID();
      const command: AudioCommand = {
        actionId,
        messageId: preset.id as PresetMessageId,
        label: preset.label,
        filename: preset.filename,
        audioPath: `/audio/${preset.filename}`,
        issuedAt: new Date().toISOString(),
        issuedBy: socket.data.name,
      };

      state.addHistory({
        id: actionId,
        type: "preset",
        label: preset.label,
        status: receiversOnline > 0 ? "sent" : "failed",
        actor: socket.data.name,
        detail:
          receiversOnline > 0
            ? `Enviado a ${receiversOnline} receptor${receiversOnline === 1 ? "" : "es"}`
            : "No hay PC receptora conectada",
      });

      if (receiversOnline > 0) {
        io.to("receiver").emit("audio:play", command);
      }

      emitHistory(io, state);
      ack(callback, {
        ok: receiversOnline > 0,
        message:
          receiversOnline > 0
            ? "Mensaje enviado a la PC receptora."
            : "La PC receptora no está conectada.",
        actionId,
      });
    });

    socket.on("audio:played", (actionId, ok, detail) => {
      state.updateHistoryStatus(actionId, ok ? "played" : "failed", detail);
      emitHistory(io, state);
    });

    socket.on("voice:signal", (signal) => {
      const enrichedSignal = {
        ...signal,
        fromSocketId: socket.id,
        fromRole: socket.data.role,
      };

      if (signal.targetSocketId) {
        io.to(signal.targetSocketId).emit("voice:signal", enrichedSignal);
        return;
      }

      io.to(signal.targetRole).emit("voice:signal", enrichedSignal);
    });

    socket.on("voice:status", (status) => {
      if (socket.data.role === "operator") {
        const isLive = status.state === "starting" || status.state === "live";
        state.setLiveVoice(status.sessionId, isLive);

        state.addHistory({
          id: status.sessionId,
          type: "voice",
          label: "Voz en vivo",
          status: isLive ? "started" : status.state === "failed" ? "failed" : "ended",
          actor: socket.data.name,
          detail: status.detail,
        });
      }

      io.emit("voice:status", status);
      emitPresence(io, state);
      emitHistory(io, state);
    });

    socket.on("disconnect", () => {
      state.unregister(socket.id);
      emitPresence(io, state);
    });
  });

  return io;
};
