import { ArrowRight, CheckCircle2, Clock3, DoorOpen } from "lucide-react";
import type { PresetMessage, PresetMessageId } from "@school-door/shared";

const toneClasses: Record<PresetMessage["tone"], string> = {
  orange: "bg-[#FDBA74]/10 text-[#FDBA74] ring-[#FDBA74]/15",
  green: "bg-[#86EFAC]/10 text-[#86EFAC] ring-[#86EFAC]/15",
  cream: "bg-white/[0.06] text-[#F8FAFC] ring-white/[0.08]",
  mint: "bg-[#86EFAC]/10 text-[#86EFAC] ring-[#86EFAC]/15",
};

const iconMap = {
  clock: Clock3,
  check: CheckCircle2,
  arrow: ArrowRight,
  door: DoorOpen,
};

interface MessageButtonProps {
  message: PresetMessage;
  disabled: boolean;
  busy: boolean;
  onSend: (id: PresetMessageId) => void;
}

export const MessageButton = ({ message, disabled, busy, onSend }: MessageButtonProps) => {
  const Icon = iconMap[message.icon];

  return (
    <button
      type="button"
      disabled={disabled || busy}
      onClick={() => onSend(message.id as PresetMessageId)}
      className="group flex min-h-[76px] w-full items-center gap-4 rounded-[22px] border border-white/[0.06] bg-[#151A21]/90 px-4 py-3 text-left shadow-[0_18px_55px_rgba(0,0,0,0.22)] backdrop-blur-[20px] transition duration-200 hover:border-white/[0.12] hover:bg-[#181F28] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
      aria-label={`Reproducir ${message.label}`}
    >
      <span
        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1 ${toneClasses[message.tone]}`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold leading-5 text-[#F8FAFC]">
          {message.label}
        </span>
        <span className="mt-0.5 block text-xs font-medium text-slate-400">Audio pregrabado</span>
      </span>
      <span
        className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${
          busy
            ? "border-[#FDBA74]/25 bg-[#FDBA74]/10 text-[#FDBA74]"
            : "border-white/[0.08] bg-white/[0.04] text-slate-400"
        }`}
      >
        {busy ? "Enviando" : "Enviar"}
      </span>
    </button>
  );
};
