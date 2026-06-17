import { AlertCircle, CheckCircle2 } from "lucide-react";
import { PRESET_MESSAGES } from "@school-door/shared";
import { ConnectionBadge } from "./components/ConnectionBadge";
import { HistoryList } from "./components/HistoryList";
import { LiveTalkButton } from "./components/LiveTalkButton";
import { MessageButton } from "./components/MessageButton";
import { useOperatorSocket } from "./hooks/useOperatorSocket";

export const App = () => {
  const {
    connected,
    presence,
    history,
    lastAck,
    busyMessageId,
    voiceState,
    sendPreset,
    startLiveVoice,
    stopLiveVoice,
  } = useOperatorSocket();
  const controlsDisabled = !connected || !presence.receiverOnline;
  const lastAction = history[0];

  return (
    <main className="min-h-dvh overflow-hidden bg-[#0B0F14] text-[#F8FAFC]">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_20%_0%,rgba(253,186,116,0.12),transparent_30%),radial-gradient(circle_at_80%_14%,rgba(134,239,172,0.08),transparent_28%),linear-gradient(180deg,#111827_0%,#0B0F14_45%,#090D12_100%)]" />
      <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 pb-5 pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 lg:px-8">
        <header className="flex items-center justify-between gap-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[15px] font-medium text-[#F8FAFC]">
              <span
                className={`h-2 w-2 rounded-full ${
                  connected && presence.receiverOnline ? "bg-[#86EFAC]" : "bg-[#FDBA74]"
                }`}
              />
              <span>Operador</span>
            </div>
            <p className="mt-1 text-sm font-medium text-slate-500">Puerta principal</p>
          </div>
          <ConnectionBadge connected={connected} presence={presence} />
        </header>

        {lastAck ? (
          <div
            className={`mt-4 flex items-center gap-3 rounded-[20px] border px-4 py-3 text-sm font-medium shadow-[0_18px_55px_rgba(0,0,0,0.22)] backdrop-blur-[20px] ${
              lastAck.ok
                ? "border-[#86EFAC]/20 bg-[#86EFAC]/10 text-[#86EFAC]"
                : "border-[#FDBA74]/20 bg-[#FDBA74]/10 text-[#FDBA74]"
            }`}
          >
            {lastAck.ok ? (
              <CheckCircle2 className="h-5 w-5 shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0" />
            )}
            <span>{lastAck.message}</span>
          </div>
        ) : null}

        <section className="mt-5">
          <LiveTalkButton
            disabled={controlsDisabled}
            voiceState={voiceState}
            onStart={startLiveVoice}
            onStop={stopLiveVoice}
          />
        </section>

        <section className="mt-5 grid gap-3 md:grid-cols-2">
          {PRESET_MESSAGES.map((message) => (
            <MessageButton
              key={message.id}
              message={message}
              disabled={controlsDisabled}
              busy={busyMessageId === message.id}
              onSend={sendPreset}
            />
          ))}
        </section>

        <section className="mt-5 grid gap-4 lg:grid-cols-[0.82fr_1.18fr]">
          <div className="rounded-[24px] border border-white/[0.06] bg-white/[0.05] p-4 shadow-[0_18px_55px_rgba(0,0,0,0.22)] backdrop-blur-[20px]">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">
              Última acción
            </p>
            <p className="mt-3 truncate text-lg font-semibold text-[#F8FAFC]">
              {lastAction?.label ?? "Sin actividad"}
            </p>
            <p className="mt-1 truncate text-sm font-medium text-slate-500">
              {lastAction?.detail ?? "Esperando el primer envío."}
            </p>
          </div>
          <HistoryList history={history} />
        </section>
      </div>
    </main>
  );
};
