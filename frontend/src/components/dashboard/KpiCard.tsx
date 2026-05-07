import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import Card from "../ui/Card";

type Props = {
  title: string;
  value: string;
  unit?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "flat";
  tone?: "good" | "warn" | "bad";
};

function toneClasses(tone: Props["tone"]) {
  if (tone === "bad") return "shadow-dangerGlow";
  if (tone === "warn") return "shadow-[0_0_0_1px_rgba(255,165,2,0.18),0_0_40px_rgba(255,165,2,0.10)]";
  return "";
}

function cardAccent(title: string) {
  if (title === "pH" || title === "PH") return { borderTop: "2px solid #00d4aa" };
  if (title.includes("Turbidity")) return { borderTop: "2px solid #0096b4" };
  if (title.includes("TDS")) return { borderTop: "2px solid #7b61ff" };
  if (title.includes("Temperature")) return { borderTop: "2px solid #ffa502" };
  return {};
}

function trendGlyph(trend: Props["trend"]) {
  if (trend === "up") return "↗";
  if (trend === "down") return "↘";
  return "→";
}

export default function KpiCard({ title, value, unit, icon: Icon, trend = "flat", tone = "good" }: Props) {
  return (
    <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.18 }}>
      <Card className={`p-4 ${toneClasses(tone)}`}>
        <div className="flex items-start justify-between gap-3" style={cardAccent(title)}>
          <div>
            <div className="text-xs font-semibold tracking-widest text-muted">{title.toUpperCase()}</div>
            <div className="mt-3 flex items-baseline gap-2">
              <div className="text-3xl font-extrabold tabular-nums tracking-tight text-white">{value}</div>
              {unit ? <div className="text-sm font-semibold text-white/50">{unit}</div> : null}
            </div>
            <div className="mt-2 text-xs font-semibold text-white/60">
              Trend: <span className="text-white/80">{trendGlyph(trend)}</span>
            </div>
          </div>
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(0,212,170,0.15)] bg-white/[0.04]">
            <Icon className="h-5 w-5 text-accent" />
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

