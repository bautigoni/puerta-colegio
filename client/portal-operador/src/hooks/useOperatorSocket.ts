import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  ActionHistoryEntry,
  ClientToServerEvents,
  CommandAck,
  PresenceState,
  PresetMessageId,
  ServerToClientEvents,
  VoiceStatusPayload,
  WebRtcSignal,
} from "@school-door/shared";
import { io, type Socket } from "socket.io-client";
import { getDeviceId } from "../utils/device";
import { getSocketUrl } from "../utils/socketUrl";

type OperatorSocket = Socket<ServerToClientEvents, ClientToServerEvents>;
type VoiceUiState = "idle" | "starting" | "live" | "failed";

const initialPresence: PresenceState = {
  receiverOnline: false,
  receiverCount: 0,
  operatorCount: 0,
  liveVoice: false,
  updatedAt: new Date().toISOString(),
};

const iceServers: RTCConfiguration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

export const useOperatorSocket = () => {
  const [connected, setConnected] = useState(false);
  const [presence, setPresence] = useState<PresenceState>(initialPresence);
  const [history, setHistory] = useState<ActionHistoryEntry[]>([]);
  const [lastAck, setLastAck] = useState<CommandAck | null>(null);
  const [busyMessageId, setBusyMessageId] = useState<PresetMessageId | null>(null);
  const [voiceState, setVoiceState] = useState<VoiceUiState>("idle");

  const socketRef = useRef<OperatorSocket | null>(null);
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<string | null>(null);
  const deviceId = useMemo(getDeviceId, []);

  const closeVoice = useCallback((notify: boolean, detail?: string) => {
    const socket = socketRef.current;
    const sessionId = sessionRef.current;

    streamRef.current?.getTracks().forEach((track) => track.stop());
    peerRef.current?.close();
    streamRef.current = null;
    peerRef.current = null;
    sessionRef.current = null;
    setVoiceState("idle");

    if (notify && socket?.connected && sessionId) {
      socket.emit("voice:status", {
        sessionId,
        state: "ended",
        detail: detail ?? "Transmisión finalizada",
      });
    }
  }, []);

  useEffect(() => {
    const socket: OperatorSocket = io(getSocketUrl(), {
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 600,
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit(
        "client:register",
        {
          role: "operator",
          name: "Operador móvil",
          deviceId,
        },
        setLastAck,
      );
    });

    socket.on("disconnect", () => {
      setConnected(false);
      setPresence((current) => ({ ...current, receiverOnline: false, receiverCount: 0 }));
    });

    socket.on("system:presence", setPresence);
    socket.on("history:update", setHistory);

    socket.on("voice:signal", async (signal: WebRtcSignal) => {
      const peer = peerRef.current;
      if (!peer || signal.sessionId !== sessionRef.current) {
        return;
      }

      try {
        if (signal.description) {
          await peer.setRemoteDescription(new RTCSessionDescription(signal.description));
          setVoiceState("live");
          socket.emit("voice:status", {
            sessionId: signal.sessionId,
            state: "live",
            detail: "Micrófono transmitiendo",
          });
        }

        if (signal.candidate) {
          await peer.addIceCandidate(new RTCIceCandidate(signal.candidate));
        }
      } catch (error) {
        setVoiceState("failed");
        setLastAck({
          ok: false,
          message: error instanceof Error ? error.message : "No se pudo conectar la voz en vivo.",
        });
      }
    });

    socket.on("voice:status", (status: VoiceStatusPayload) => {
      if (status.state === "ended" && status.sessionId === sessionRef.current) {
        closeVoice(false);
      }
    });

    return () => {
      closeVoice(false);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [closeVoice, deviceId]);

  const sendPreset = useCallback((messageId: PresetMessageId) => {
    const socket = socketRef.current;
    if (!socket?.connected) {
      setLastAck({ ok: false, message: "El teléfono no está conectado al servidor." });
      return;
    }

    setBusyMessageId(messageId);
    let settled = false;
    const timeout = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        setBusyMessageId(null);
        setLastAck({ ok: false, message: "El servidor tardó demasiado en responder." });
      }
    }, 5000);

    socket.emit("audio:command", messageId, (response) => {
      if (settled) {
        return;
      }
      settled = true;
      window.clearTimeout(timeout);
      setBusyMessageId(null);
      setLastAck(response);
    });
  }, []);

  const startLiveVoice = useCallback(async () => {
    const socket = socketRef.current;
    if (!socket?.connected) {
      setLastAck({ ok: false, message: "El teléfono no está conectado al servidor." });
      return;
    }

    if (!presence.receiverOnline) {
      setLastAck({ ok: false, message: "La PC receptora no está conectada." });
      return;
    }

    try {
      setVoiceState("starting");
      const sessionId =
        typeof window.crypto.randomUUID === "function"
          ? window.crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      const peer = new RTCPeerConnection(iceServers);

      sessionRef.current = sessionId;
      streamRef.current = stream;
      peerRef.current = peer;

      stream.getAudioTracks().forEach((track) => peer.addTrack(track, stream));

      peer.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit("voice:signal", {
            sessionId,
            targetRole: "receiver",
            candidate: event.candidate.toJSON(),
          });
        }
      };

      peer.onconnectionstatechange = () => {
        if (peer.connectionState === "connected") {
          setVoiceState("live");
        }

        if (["failed", "disconnected", "closed"].includes(peer.connectionState)) {
          setVoiceState(peer.connectionState === "closed" ? "idle" : "failed");
        }
      };

      socket.emit("voice:status", {
        sessionId,
        state: "starting",
        detail: "Preparando micrófono",
      });

      const offer = await peer.createOffer({
        offerToReceiveAudio: false,
        offerToReceiveVideo: false,
      });
      await peer.setLocalDescription(offer);

      socket.emit("voice:signal", {
        sessionId,
        targetRole: "receiver",
        description: peer.localDescription?.toJSON(),
      });

      setLastAck({ ok: true, message: "Micrófono conectado. Hable con claridad." });
    } catch (error) {
      closeVoice(true, "No se pudo iniciar la voz en vivo");
      setVoiceState("failed");
      setLastAck({
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : "Revise permisos de micrófono y que la página use HTTPS.",
      });
    }
  }, [closeVoice, presence.receiverOnline]);

  const stopLiveVoice = useCallback(() => {
    closeVoice(true);
  }, [closeVoice]);

  return {
    connected,
    presence,
    history,
    lastAck,
    busyMessageId,
    voiceState,
    sendPreset,
    startLiveVoice,
    stopLiveVoice,
  };
};
