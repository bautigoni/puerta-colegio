import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  ActionHistoryEntry,
  AudioCommand,
  ClientToServerEvents,
  PresenceState,
  ServerToClientEvents,
  VoiceStatusPayload,
  WebRtcSignal,
} from "@school-door/shared";
import { io, type Socket } from "socket.io-client";
import { getDeviceId } from "../utils/device";
import { getSocketUrl } from "../utils/socketUrl";

type ReceiverSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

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

const resolveAudioUrl = (path: string) => new URL(path, getSocketUrl()).toString();

const speakFallback = (label: string) =>
  new Promise<boolean>((resolve) => {
    if (!("speechSynthesis" in window)) {
      resolve(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(label);
    utterance.lang = "es-AR";
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.onend = () => resolve(true);
    utterance.onerror = () => resolve(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  });

export const useReceiverSocket = () => {
  const [connected, setConnected] = useState(false);
  const [presence, setPresence] = useState<PresenceState>(initialPresence);
  const [history, setHistory] = useState<ActionHistoryEntry[]>([]);
  const [unlocked, setUnlocked] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentCommand, setCurrentCommand] = useState<AudioCommand | null>(null);
  const [queueSize, setQueueSize] = useState(0);
  const [volume, setVolumeState] = useState(0.92);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatusPayload | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  const socketRef = useRef<ReceiverSocket | null>(null);
  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const pendingCommandsRef = useRef<AudioCommand[]>([]);
  const playbackChainRef = useRef(Promise.resolve());
  const unlockedRef = useRef(false);
  const volumeRef = useRef(volume);
  const peerRef = useRef<RTCPeerConnection | null>(null);
  const activeVoiceSessionRef = useRef<string | null>(null);
  const deviceId = useMemo(getDeviceId, []);

  const closePeer = useCallback(() => {
    peerRef.current?.close();
    peerRef.current = null;
    activeVoiceSessionRef.current = null;
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = null;
    }
  }, []);

  const setVolume = useCallback((nextVolume: number) => {
    const normalized = Math.min(1, Math.max(0, nextVolume));
    volumeRef.current = normalized;
    setVolumeState(normalized);

    if (playbackAudioRef.current) {
      playbackAudioRef.current.volume = normalized;
    }

    if (remoteAudioRef.current) {
      remoteAudioRef.current.volume = normalized;
    }
  }, []);

  const playCommand = useCallback(async (command: AudioCommand) => {
    const socket = socketRef.current;
    const audio = playbackAudioRef.current;
    setCurrentCommand(command);
    setPlaying(true);
    setLastError(null);

    try {
      if (!audio) {
        throw new Error("No hay reproductor de audio disponible.");
      }

      audio.pause();
      audio.src = resolveAudioUrl(command.audioPath);
      audio.volume = volumeRef.current;
      audio.currentTime = 0;

      await audio.play();
      await new Promise<void>((resolve, reject) => {
        audio.onended = () => resolve();
        audio.onerror = () => reject(new Error("El archivo de audio no se pudo reproducir."));
        audio.onabort = () => reject(new Error("La reproducción fue interrumpida."));
      });

      socket?.emit("audio:played", command.actionId, true, "Reproducido en la PC");
    } catch (error) {
      const fallbackOk = await speakFallback(command.label);
      const detail =
        fallbackOk && error instanceof Error
          ? `Voz sintetizada por fallback: ${error.message}`
          : error instanceof Error
            ? error.message
            : "No se pudo reproducir el audio.";

      setLastError(detail);
      socket?.emit("audio:played", command.actionId, fallbackOk, detail);
    } finally {
      setPlaying(false);
    }
  }, []);

  const schedulePlayback = useCallback(
    (command: AudioCommand) => {
      if (!unlockedRef.current) {
        pendingCommandsRef.current = [...pendingCommandsRef.current, command];
        setQueueSize(pendingCommandsRef.current.length);
        return;
      }

      playbackChainRef.current = playbackChainRef.current
        .then(() => playCommand(command))
        .catch(() => undefined);
    },
    [playCommand],
  );

  const unlockAudio = useCallback(async () => {
    const AudioContextConstructor =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (AudioContextConstructor) {
      const context = new AudioContextConstructor();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      gain.gain.value = 0;
      oscillator.connect(gain).connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.03);
      await context.resume();
    }

    unlockedRef.current = true;
    setUnlocked(true);

    const queued = [...pendingCommandsRef.current];
    pendingCommandsRef.current = [];
    setQueueSize(0);
    queued.forEach(schedulePlayback);
  }, [schedulePlayback]);

  useEffect(() => {
    const socket: ReceiverSocket = io(getSocketUrl(), {
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 600,
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("client:register", {
        role: "receiver",
        name: "PC puerta",
        deviceId,
      });
    });

    socket.on("disconnect", () => {
      setConnected(false);
      closePeer();
    });

    socket.on("system:presence", setPresence);
    socket.on("history:update", setHistory);
    socket.on("audio:play", schedulePlayback);

    socket.on("voice:signal", async (signal: WebRtcSignal) => {
      if (!signal.fromSocketId || signal.fromRole !== "operator") {
        return;
      }

      try {
        let peer = peerRef.current;
        if (!peer || activeVoiceSessionRef.current !== signal.sessionId) {
          closePeer();
          peer = new RTCPeerConnection(iceServers);
          peerRef.current = peer;
          activeVoiceSessionRef.current = signal.sessionId;

          peer.onicecandidate = (event) => {
            if (event.candidate && signal.fromSocketId) {
              socket.emit("voice:signal", {
                sessionId: signal.sessionId,
                targetRole: "operator",
                targetSocketId: signal.fromSocketId,
                candidate: event.candidate.toJSON(),
              });
            }
          };

          peer.ontrack = (event) => {
            const [stream] = event.streams;
            if (stream && remoteAudioRef.current) {
              remoteAudioRef.current.srcObject = stream;
              remoteAudioRef.current.volume = volumeRef.current;
              remoteAudioRef.current.play().catch(() => {
                setLastError("Active el parlante para recibir voz en vivo.");
              });
            }
          };
        }

        if (signal.description) {
          await peer.setRemoteDescription(new RTCSessionDescription(signal.description));
          const answer = await peer.createAnswer();
          await peer.setLocalDescription(answer);
          socket.emit("voice:signal", {
            sessionId: signal.sessionId,
            targetRole: "operator",
            targetSocketId: signal.fromSocketId,
            description: peer.localDescription?.toJSON(),
          });
        }

        if (signal.candidate) {
          await peer.addIceCandidate(new RTCIceCandidate(signal.candidate));
        }
      } catch (error) {
        setLastError(
          error instanceof Error ? error.message : "No se pudo recibir la transmisión en vivo.",
        );
        socket.emit("voice:status", {
          sessionId: signal.sessionId,
          state: "failed",
          detail: "La PC no pudo negociar WebRTC",
        });
      }
    });

    socket.on("voice:status", (status) => {
      setVoiceStatus(status);
      if (status.state === "ended" || status.state === "failed") {
        closePeer();
      }
    });

    return () => {
      closePeer();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [closePeer, deviceId, schedulePlayback]);

  return {
    connected,
    presence,
    history,
    unlocked,
    playing,
    currentCommand,
    queueSize,
    volume,
    voiceStatus,
    lastError,
    playbackAudioRef,
    remoteAudioRef,
    setVolume,
    unlockAudio,
  };
};
