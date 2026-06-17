import { Volume1, Volume2, VolumeX } from "lucide-react";

interface VolumeControlProps {
  volume: number;
  onChange: (volume: number) => void;
}

export const VolumeControl = ({ volume, onChange }: VolumeControlProps) => {
  const Icon = volume === 0 ? VolumeX : volume < 0.55 ? Volume1 : Volume2;

  return (
    <label className="rounded-[24px] border border-white/[0.06] bg-white/[0.05] p-4 shadow-[0_18px_55px_rgba(0,0,0,0.22)] backdrop-blur-[20px]">
      <span className="mb-4 flex items-center justify-between">
        <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-slate-500">
          <Icon className="h-4 w-4" />
          Volumen
        </span>
        <span className="text-sm font-semibold text-[#F8FAFC]">{Math.round(volume * 100)}%</span>
      </span>
      <input
        className="h-8 w-full cursor-pointer"
        min="0"
        max="1"
        step="0.01"
        type="range"
        value={volume}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
};
