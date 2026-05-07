import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SensorData } from "../../lib/api";

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function _subscore_range(value: number | null, ok_min: number, ok_max: number, soft_min: number, soft_max: number) {
  if (value === null || value === undefined) return 50;
  if (ok_min <= value && value <= ok_max) return 100;
  if (value < ok_min) {
    if (value <= soft_min) return 0;
    return (100 * (value - soft_min)) / (ok_min - soft_min);
  }
  if (value >= soft_max) return 0;
  return (100 * (soft_max - value)) / (soft_max - ok_max);
}

function computeScore(d: SensorData) {
  const ph = _subscore_range(d.ph, 6.5, 8.5, 4.0, 10.5);
  const turb = _subscore_range(d.turbidity_ntu, 0, 5, 0, 50);
  const tds = _subscore_range(d.tds_ppm, 0, 500, 0, 2000);
  const temp = _subscore_range(d.temperature_c, 5, 30, 0, 45);
  const score = 0.35 * ph + 0.3 * turb + 0.25 * tds + 0.1 * temp;
  return Math.round(clamp(score, 0, 100));
}

function tsLabel(iso: string) {
  const d = new Date(iso);
  return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}:${d
    .getSeconds()
    .toString()
    .padStart(2, "0")}`;
}

export default function Charts({ recent }: { recent: SensorData[] }) {
  const last = recent.slice(-20);
  const chartData = last.map((d) => ({
    t: tsLabel(d.created_at),
    ph: d.ph ?? undefined,
    turbidity_ntu: d.turbidity_ntu ?? undefined,
    tds_ppm: d.tds_ppm ?? undefined,
    temperature_c: d.temperature_c ?? undefined,
    score: computeScore(d),
  }));

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <div className="rounded-3xl border border-[#1e2d45] bg-[#0d1526] p-5">
        <div className="text-xs font-semibold tracking-widest text-muted">LAST 20 READINGS</div>
        <div className="mt-4 h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#1e2d45" />
              <XAxis dataKey="t" stroke="rgba(255,255,255,0.55)" tick={{ fontSize: 11 }} />
              <YAxis stroke="rgba(255,255,255,0.55)" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  background: "rgba(13,21,38,0.98)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 14,
                  color: "white",
                }}
                labelStyle={{ color: "rgba(255,255,255,0.75)" }}
              />
              <Legend wrapperStyle={{ color: "rgba(255,255,255,0.65)" }} />
              <Line type="monotone" dataKey="ph" name="pH" stroke="#00d4aa" dot={false} strokeWidth={2} />
              <Line
                type="monotone"
                dataKey="turbidity_ntu"
                name="Turbidity"
                stroke="#4c8dff"
                dot={false}
                strokeWidth={2}
              />
              <Line type="monotone" dataKey="tds_ppm" name="TDS" stroke="#ffa502" dot={false} strokeWidth={2} />
              <Line
                type="monotone"
                dataKey="temperature_c"
                name="Temp"
                stroke="#ff4757"
                dot={false}
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-3xl border border-[#1e2d45] bg-[#0d1526] p-5">
        <div className="text-xs font-semibold tracking-widest text-muted">SAFETY SCORE HISTORY</div>
        <div className="mt-4 h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#1e2d45" />
              <XAxis dataKey="t" stroke="rgba(255,255,255,0.55)" tick={{ fontSize: 11 }} />
              <YAxis stroke="rgba(255,255,255,0.55)" tick={{ fontSize: 11 }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  background: "rgba(13,21,38,0.98)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 14,
                  color: "white",
                }}
              />
              <Bar dataKey="score" name="Score" fill="#00d4aa" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

