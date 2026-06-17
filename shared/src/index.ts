export type PortalRole = "operator" | "receiver";

export type MessageTone = "orange" | "green" | "cream" | "mint";

export interface PresetMessage {
  id: string;
  label: string;
  shortLabel: string;
  filename: string;
  tone: MessageTone;
  icon: "clock" | "check" | "arrow" | "door";
}

export const PRESET_MESSAGES = [
  {
    id: "wait-moment",
    label: "Espere un momento",
    shortLabel: "Espere",
    filename: "espere-un-momento.mp3",
    tone: "orange",
    icon: "clock",
  },
  {
    id: "staff-notified",
    label: "Ya avisamos al personal",
    shortLabel: "Avisado",
    filename: "ya-avisamos-al-personal.mp3",
    tone: "green",
    icon: "check",
  },
  {
    id: "go-reception",
    label: "Diríjase a recepción",
    shortLabel: "Recepción",
    filename: "dirijase-a-recepcion.mp3",
    tone: "mint",
    icon: "arrow",
  },
  {
    id: "enter-soon",
    label: "Ingresaremos en breve",
    shortLabel: "Ingreso",
    filename: "ingresaremos-en-breve.mp3",
    tone: "cream",
    icon: "door",
  },
] as const satisfies readonly PresetMessage[];

export type PresetMessageId = (typeof PRESET_MESSAGES)[number]["id"];

export interface PresenceState {
  receiverOnline: boolean;
  receiverCount: number;
  operatorCount: number;
  liveVoice: boolean;
  updatedAt: string;
}

export interface ClientRegistration {
  role: PortalRole;
  name?: string;
  deviceId?: string;
}

export interface AudioCommand {
  actionId: string;
  messageId: PresetMessageId;
  label: string;
  filename: string;
  audioPath: string;
  issuedAt: string;
  issuedBy?: string;
}

export interface ActionHistoryEntry {
  id: string;
  type: "preset" | "voice";
  label: string;
  status: "sent" | "played" | "failed" | "started" | "ended";
  actor?: string;
  createdAt: string;
  detail?: string;
}

export interface CommandAck {
  ok: boolean;
  message: string;
  actionId?: string;
}

export type VoiceState = "starting" | "live" | "ended" | "failed";

export interface VoiceStatusPayload {
  sessionId: string;
  state: VoiceState;
  detail?: string;
}

export interface WebRtcSignal {
  sessionId: string;
  targetRole: PortalRole;
  targetSocketId?: string;
  fromSocketId?: string;
  fromRole?: PortalRole;
  description?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
}

export interface ServerToClientEvents {
  "system:presence": (presence: PresenceState) => void;
  "history:update": (history: ActionHistoryEntry[]) => void;
  "audio:play": (command: AudioCommand) => void;
  "voice:signal": (signal: WebRtcSignal) => void;
  "voice:status": (status: VoiceStatusPayload) => void;
}

export interface ClientToServerEvents {
  "client:register": (registration: ClientRegistration, ack?: (ack: CommandAck) => void) => void;
  "audio:command": (messageId: PresetMessageId, ack?: (ack: CommandAck) => void) => void;
  "audio:played": (actionId: string, ok: boolean, detail?: string) => void;
  "voice:signal": (signal: WebRtcSignal) => void;
  "voice:status": (status: VoiceStatusPayload) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  role?: PortalRole;
  name?: string;
  deviceId?: string;
  registeredAt?: string;
}

export const findPresetMessage = (messageId: string): PresetMessage | undefined =>
  PRESET_MESSAGES.find((message) => message.id === messageId);
