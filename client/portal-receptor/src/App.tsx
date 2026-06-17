import { Maximize2, MonitorSpeaker, Radio, ShieldCheck } from "lucide-react";
import { ReceiverHistory } from "./components/ReceiverHistory";
import { SoundUnlockPanel } from "./components/SoundUnlockPanel";
import { StatusPill } from "./components/StatusPill";
import { VolumeControl } from "./components/VolumeControl";
import { useReceiverSocket } from "./hooks/useReceiverSocket";
import { useWakeLock } from "./hooks/useWakeLock";

export const App = () => {
  const wakeLockActive = useWakeLock();
  const {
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
  } = useReceiverSocket();

  const requestFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen();
    }
  };

  return (
    <main className="min-h-dvh bg-[#0B0F14] text-[#F8FAFC]">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_18%_0%,rgba(134,239,172,0.11),transparent_30%),radial-gradient(circle_at_86%_12%,rgba(253,186,116,0.1),transparent_28%),linear-gradient(180deg,#111827_0%,#0B0F14_46%,#090D12_100%)]" />
      <audio ref={playbackAudioRef} preload="auto" />
      <audio ref={remoteAudioRef} autoPlay playsInline />

      <div className="mx-auto flex min-h-dvh w-full max-w-7xl flex-col px-5 py-5 lg:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[15px] font-medium text-[#F8FAFC]">
              <span
                className={`h-2 w-2 rounded-full ${
                  connected ? "bg-[#86EFAC]" : "bg-[#FDBA74]"
                }`}
              />
              <span>Receptor</span>
            </div>
            <p className="mt-1 text-sm font-medium text-slate-500">Puerta principal</p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <StatusPill connected={connected} live={presence.liveVoice} />
            <button
              type="button"
              onClick={requestFullscreen}
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.06] px-3 py-2 text-xs font-medium text-slate-300 shadow-[0_10px_30px_rgba(0,0,0,0.18)] backdrop-blur-[20px] transition hover:bg-white/[0.09]"
            >
              <Maximize2 className="h-4 w-4" />
              Pantalla completa
            </button>
          </div>
        </header>

        <div className="mt-6">
          <SoundUnlockPanel unlocked={unlocked} queueSize={queueSize} onUnlock={unlockAudio} />
        </div>

        <section className="mt-5 grid flex-1 gap-5 lg:grid-cols-[1.45fr_0.75fr]">
          <div className="flex min-h-[520px] flex-col justify-between overflow-hidden rounded-[28px] border border-white/[0.06] bg-white/[0.08] p-5 shadow-[0_30px_90px_rgba(0,0,0,0.34)] backdrop-blur-[20px] lg:p-7">
            <div className="flex items-center justify-between gap-4">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-medium ${
                  unlocked
                    ? "border-[#86EFAC]/25 bg-[#86EFAC]/10 text-[#86EFAC]"
                    : "border-[#FDBA74]/25 bg-[#FDBA74]/10 text-[#FDBA74]"
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                {unlocked ? "Parlante activo" : "Parlante pendiente"}
              </span>
              <span className="rounded-full border border-white/[0.08] bg-[#151A21]/70 px-3 py-2 text-xs font-medium text-slate-400">
                Cola {queueSize}
              </span>
            </div>

            <div className="py-10 text-center">
              <div
                className={`relative mx-auto mb-8 flex h-28 w-28 items-center justify-center rounded-full border shadow-[0_24px_70px_rgba(0,0,0,0.34)] ${
                  playing || presence.liveVoice
                    ? "border-[#FDBA74]/35 bg-[#FDBA74]/15 text-[#FDBA74]"
                    : "border-white/[0.08] bg-[#151A21]/80 text-slate-200"
                }`}
              >
                {presence.liveVoice ? (
                  <>
                    <Radio className="absolute h-36 w-36 animate-ping text-[#FDBA74] opacity-10" />
                    <Radio className="h-12 w-12" />
                  </>
                ) : (
                  <MonitorSpeaker className="h-12 w-12" />
                )}
              </div>
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
                {presence.liveVoice
                  ? "Voz en vivo"
                  : playing
                    ? "Reproduciendo"
                    : "Último mensaje"}
              </p>
              <h2 className="mx-auto mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-normal lg:text-6xl">
                {presence.liveVoice
                  ? "Transmitiendo ahora"
                  : currentCommand?.label ?? "En espera"}
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm font-medium leading-6 text-slate-400 lg:text-base">
                {voiceStatus?.detail ??
                  (lastError ? lastError : currentCommand ? "Audio recibido correctamente." : "Sistema listo.")}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-[20px] border border-white/[0.05] bg-[#151A21]/70 p-4">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">
                  Operadores
                </p>
                <p className="mt-2 text-2xl font-semibold text-[#F8FAFC]">{presence.operatorCount}</p>
              </div>
              <div className="rounded-[20px] border border-white/[0.05] bg-[#151A21]/70 p-4">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">
                  Receptores
                </p>
                <p className="mt-2 text-2xl font-semibold text-[#F8FAFC]">{presence.receiverCount}</p>
              </div>
              <div className="rounded-[20px] border border-white/[0.05] bg-[#151A21]/70 p-4">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">
                  Pantalla
                </p>
                <p className="mt-2 text-2xl font-semibold text-[#F8FAFC]">
                  {wakeLockActive ? "Activa" : "Normal"}
                </p>
              </div>
            </div>
          </div>

          <aside className="grid content-start gap-5">
            <VolumeControl volume={volume} onChange={setVolume} />
            <ReceiverHistory history={history} />
          </aside>
        </section>
      </div>
    </main>
  );
};
