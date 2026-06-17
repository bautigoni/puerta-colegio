import { Radio, Wifi, WifiOff } from "lucide-react";

interface StatusPillProps {
  connected: boolean;
  live: boolean;
}

export const StatusPill = ({ connected, live }: StatusPillProps) => (
  <div
    className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium shadow-[0_10px_30px_rgba(0,0,0,0.18)] backdrop-blur-[20px] ${
      connected
        ? "border-[#86EFAC]/25 bg-[#86EFAC]/10 text-[#86EFAC]"
        : "border-[#FDBA74]/25 bg-[#FDBA74]/10 text-[#FDBA74]"
    }`}
  >
    {connected ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
    <span>{connected ? "Servidor conectado" : "Reconectando"}</span>
    {live ? <Radio className="h-4 w-4 animate-pulse" /> : null}
  </div>
);
