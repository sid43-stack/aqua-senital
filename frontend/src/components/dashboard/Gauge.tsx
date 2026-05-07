import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect, useMemo } from "react";

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function scoreColor(score: number) {
  // green -> yellow -> red
  if (score >= 80) return "#00d4aa";
  if (score >= 50) return "#ffa502";
  return "#ff4757";
}

export default function Gauge({ score }: { score: number }) {
  const v = useMotionValue(score);
  const s = useSpring(v, { stiffness: 120, damping: 18, mass: 0.6 });
  useEffect(() => {
    v.set(score);
  }, [score, v]);

  const display = useTransform(s, (x) => Math.round(x));
  const sweep = useTransform(s, (x) => (Math.max(0, Math.min(100, x)) / 100) * 180);

  const radius = 86;
  const stroke = 14;
  const cx = 110;
  const cy = 110;

  const d = useMemo(() => {
    const a0 = 180;
    const a1 = 0;
    const x0 = cx + radius * Math.cos((Math.PI * a0) / 180);
    const y0 = cy + radius * Math.sin((Math.PI * a0) / 180);
    const x1 = cx + radius * Math.cos((Math.PI * a1) / 180);
    const y1 = cy + radius * Math.sin((Math.PI * a1) / 180);
    return `M ${x0} ${y0} A ${radius} ${radius} 0 0 1 ${x1} ${y1}`;
  }, []);

  const arcLen = Math.PI * radius;
  const dash = useTransform(sweep, (deg) => {
    const t = deg / 180;
    return lerp(0, arcLen, t);
  });

  const gaugeDropShadow = score < 50 ? "drop-shadow(0 0 12px rgba(255, 71, 87, 0.4))" : "drop-shadow(0 0 12px rgba(0, 212, 170, 0.4))";

  return (
    <div className="relative overflow-hidden rounded-[16px] border border-[rgba(0,212,170,0.1)] bg-[rgba(13,21,38,0.8)] backdrop-blur-[10px] p-5 hover:border-[rgba(0,212,170,0.3)] hover:shadow-[0_0_20px_rgba(0,212,170,0.05)] hover:-translate-y-[2px] transition-all duration-300 ease-in-out">
      <div className="absolute inset-0 bg-[radial-gradient(900px_320px_at_20%_10%,rgba(0,212,170,0.12),transparent_60%)]" />
      <div className="relative flex items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold tracking-widest text-muted">WATER SAFETY SCORE</div>
          <div className="mt-2 text-sm text-white/70">0–100 • higher is safer</div>
        </div>
        <div className="rounded-full border border-[#1e2d45] bg-[#0a0f1e] px-3 py-1 text-xs text-white/80">
          Auto-updating
        </div>
      </div>

      <div className="relative mt-5 flex items-center justify-center" style={{ filter: gaugeDropShadow }}>
        <svg width="220" height="140" viewBox="0 0 220 140" className="overflow-visible">
          <path d={d} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth={stroke} strokeLinecap="round" />
          <motion.path
            d={d}
            fill="none"
            stroke={scoreColor(score)}
            strokeWidth={stroke}
            strokeLinecap="round"
            style={{
              strokeDasharray: arcLen,
              strokeDashoffset: useTransform(dash, (x) => arcLen - x),
              filter: "drop-shadow(0px 0px 14px rgba(0,212,170,0.22))",
            }}
          />
        </svg>
        <div className="absolute bottom-2 text-center">
          <motion.div className="text-5xl font-extrabold tabular-nums tracking-tight text-white" style={{}}>
            <motion.span>{display}</motion.span>
          </motion.div>
          <div className="mt-1 text-xs font-semibold tracking-widest text-muted">SCORE</div>
        </div>
      </div>
    </div>
  );
}

