import { Radio, Wifi, WifiOff } from "lucide-react";
import type { PresenceState } from "@school-door/shared";

interface ConnectionBadgeProps {
  connected: boolean;
  presence: PresenceState;
}

export const ConnectionBadge = ({ connected, presence }: ConnectionBadgeProps) => {
  const ready = connected && presence.receiverOnline;

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium shadow-[0_10px_30px_rgba(0,0,0,0.18)] backdrop-blur-[20px] transition ${
        ready
          ? "border-[#86EFAC]/25 bg-[#86EFAC]/10 text-[#86EFAC]"
          : "border-[#FDBA74]/25 bg-[#FDBA74]/10 text-[#FDBA74]"
      }`}
    >
      {ready ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
      <span>{ready ? "PC conectada" : connected ? "Sin PC receptora" : "Reconectando"}</span>
      {presence.liveVoice ? <Radio className="h-4 w-4 animate-pulse" /> : null}
    </div>
  );
};
