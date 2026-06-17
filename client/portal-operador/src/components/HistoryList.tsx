import { CheckCircle2, Clock3, Radio, XCircle } from "lucide-react";
import type { ActionHistoryEntry } from "@school-door/shared";

const formatTime = (value: string) =>
  new Intl.DateTimeFormat("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(value));

const iconFor = (entry: ActionHistoryEntry) => {
  if (entry.type === "voice") {
    return Radio;
  }

  if (entry.status === "failed") {
    return XCircle;
  }

  if (entry.status === "played") {
    return CheckCircle2;
  }

  return Clock3;
};

interface HistoryListProps {
  history: ActionHistoryEntry[];
}

export const HistoryList = ({ history }: HistoryListProps) => {
  const visibleHistory = history.slice(0, 6);

  return (
    <section className="rounded-[24px] border border-white/[0.06] bg-white/[0.05] p-4 shadow-[0_18px_55px_rgba(0,0,0,0.22)] backdrop-blur-[20px]">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">Historial</h2>
        <span className="text-xs font-medium text-slate-500">{visibleHistory.length}</span>
      </div>
      <div className="space-y-2">
        {visibleHistory.length === 0 ? (
          <p className="py-4 text-sm font-medium text-slate-500">Todavía no hay acciones.</p>
        ) : (
          visibleHistory.map((entry) => {
            const Icon = iconFor(entry);
            return (
              <article
                className="flex items-center gap-3 rounded-2xl border border-white/[0.05] bg-[#151A21]/80 px-3 py-3"
                key={entry.id}
              >
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.05] text-slate-300">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-[#F8FAFC]">
                    {entry.label}
                  </span>
                  <span className="block truncate text-xs font-medium text-slate-500">
                    {entry.detail ?? entry.status}
                  </span>
                </span>
                <time className="text-xs font-medium text-slate-500">{formatTime(entry.createdAt)}</time>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
};
