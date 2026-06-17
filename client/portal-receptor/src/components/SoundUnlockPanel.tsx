import { Volume2 } from "lucide-react";

interface SoundUnlockPanelProps {
  unlocked: boolean;
  queueSize: number;
  onUnlock: () => void;
}

export const SoundUnlockPanel = ({ unlocked, queueSize, onUnlock }: SoundUnlockPanelProps) => {
  if (unlocked) {
    return null;
  }

  return (
    <section className="rounded-[24px] border border-[#FDBA74]/[0.18] bg-[#FDBA74]/[0.08] p-3 shadow-[0_18px_55px_rgba(0,0,0,0.24)] backdrop-blur-[20px]">
      <button
        type="button"
        onClick={onUnlock}
        className="flex w-full items-center justify-between gap-4 rounded-[20px] border border-white/[0.06] bg-[#151A21]/90 px-5 py-4 text-left text-white transition hover:bg-[#181F28] active:scale-[0.99]"
      >
        <span>
          <span className="block text-xs font-medium uppercase tracking-[0.16em] text-[#FDBA74]">
            Parlante
          </span>
          <span className="mt-1 block text-xl font-semibold">Activar sonido</span>
          {queueSize > 0 ? (
            <span className="mt-1 block text-sm font-medium text-slate-400">
              Hay {queueSize} audio{queueSize === 1 ? "" : "s"} en espera.
            </span>
          ) : null}
        </span>
        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FDBA74]/15 text-[#FDBA74] ring-1 ring-[#FDBA74]/20">
          <Volume2 className="h-6 w-6" />
        </span>
      </button>
    </section>
  );
};
