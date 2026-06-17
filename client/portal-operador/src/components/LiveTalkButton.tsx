import { Mic, MicOff, Radio } from "lucide-react";

interface LiveTalkButtonProps {
  disabled: boolean;
  voiceState: "idle" | "starting" | "live" | "failed";
  onStart: () => void;
  onStop: () => void;
}

export const LiveTalkButton = ({
  disabled,
  voiceState,
  onStart,
  onStop,
}: LiveTalkButtonProps) => {
  const active = voiceState === "starting" || voiceState === "live";
  const Icon = active ? MicOff : Mic;
  const handleStop = () => {
    if (active) {
      onStop();
    }
  };

  return (
    <button
      type="button"
      disabled={disabled && !active}
      onPointerDown={() => {
        if (!active && !disabled) {
          onStart();
        }
      }}
      onPointerUp={handleStop}
      onPointerCancel={handleStop}
      onPointerLeave={handleStop}
      onKeyDown={(event) => {
        if ((event.key === " " || event.key === "Enter") && !active && !disabled) {
          event.preventDefault();
          onStart();
        }
      }}
      onKeyUp={(event) => {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          handleStop();
        }
      }}
      className={`relative isolate flex min-h-[260px] w-full select-none flex-col items-center justify-center overflow-hidden rounded-[28px] border px-7 py-8 text-center shadow-[0_30px_90px_rgba(0,0,0,0.34)] backdrop-blur-[20px] transition duration-200 active:scale-[0.992] disabled:cursor-not-allowed disabled:opacity-45 ${
        active
          ? "border-[#FDBA74]/30 bg-[#FDBA74]/12 text-white"
          : "border-white/[0.08] bg-white/[0.08] text-[#F8FAFC] hover:border-white/[0.14] hover:bg-white/[0.1]"
      }`}
      aria-label={active ? "Finalizar voz en vivo" : "Hablar en vivo"}
    >
      <span className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_20%,rgba(253,186,116,0.18),transparent_42%),radial-gradient(circle_at_50%_80%,rgba(134,239,172,0.08),transparent_38%)]" />
      <span
        className={`relative inline-flex h-28 w-28 items-center justify-center rounded-full border shadow-[0_24px_70px_rgba(0,0,0,0.34)] ${
          active
            ? "border-[#FDBA74]/35 bg-[#FDBA74]/20 text-[#FDBA74]"
            : "border-white/[0.1] bg-[#0B0F14]/70 text-[#F8FAFC]"
        }`}
      >
        {voiceState === "live" ? (
          <Radio className="absolute h-36 w-36 animate-ping text-[#FDBA74] opacity-10" />
        ) : null}
        <Icon className="h-11 w-11" />
      </span>
      <span className="mt-7 text-[13px] font-medium uppercase tracking-[0.18em] text-slate-400">
        Voz en vivo
      </span>
      <span className="mt-2 text-3xl font-semibold tracking-normal sm:text-4xl">
        {active ? "Transmitiendo" : "Mantener para hablar"}
      </span>
      <span className="mt-3 max-w-xs text-sm font-medium leading-6 text-slate-400">
        {active ? "Soltá para cortar el audio." : "Audio directo a la PC de ingreso."}
      </span>
    </button>
  );
};
