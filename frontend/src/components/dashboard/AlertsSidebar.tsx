import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import type { Alert } from "../../lib/api";

function timeAgo(iso: string) {
  const t = new Date(iso).getTime();
  const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (s < 10) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

function sevBadge(sev: string) {
  const s = (sev ?? "").toLowerCase();
  if (s === "critical" || s === "high") return { label: "HIGH", cls: "bg-rose-400/15 text-rose-200 border-rose-400/25" };
  if (s === "warning" || s === "medium") return { label: "MEDIUM", cls: "bg-amber-300/15 text-amber-100 border-amber-300/25" };
  return { label: "LOW", cls: "bg-sky-400/15 text-sky-100 border-sky-400/25" };
}

export default function AlertsSidebar({ alerts }: { alerts: Alert[] }) {
  return (
    <div className="sticky top-20 rounded-3xl border border-[#1e2d45] bg-[#0d1526] p-5">
      <div className="flex items-center justify-between">
        <div className="text-xs font-semibold tracking-widest text-muted">ALERTS</div>
        <div className="text-xs text-white/55">{alerts.length ? `${alerts.length}` : ""}</div>
      </div>

      <div className="mt-4">
        {alerts.length === 0 ? (
          <div className="rounded-2xl border border-[#1e2d45] bg-[#0a0f1e] p-5 text-center">
            <CheckCircle2 className="mx-auto h-6 w-6 text-accent" />
            <div className="mt-2 text-sm font-semibold text-white/90">No alerts</div>
            <div className="mt-1 text-sm text-muted">All systems normal.</div>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence initial={false}>
              {alerts.slice(0, 12).map((a) => {
                const badge = sevBadge(a.severity);
                return (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 14 }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                    className="rounded-2xl border border-[#1e2d45] bg-[#0a0f1e] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <ShieldAlert className="h-4 w-4 text-white/65" />
                          <div className="truncate text-sm font-semibold text-white/90">{a.type}</div>
                        </div>
                        <div className="mt-1 text-sm text-muted">{a.message}</div>
                      </div>
                      <div className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-bold ${badge.cls}`}>
                        {badge.label}
                      </div>
                    </div>
                    <div className="mt-3 text-xs text-white/45">{timeAgo(a.created_at)}</div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

