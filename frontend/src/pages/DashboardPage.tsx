import { AnimatePresence, motion } from "framer-motion";
import { Droplets, Gauge as GaugeIcon, LogOut, Home as HomeIcon, LayoutDashboard, Thermometer, UserCircle2, Waves } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { pageTransition, pageVariants } from "../app/motion";
import { useAuth } from "../app/auth";
import AlertsSidebar from "../components/dashboard/AlertsSidebar";
import Charts from "../components/dashboard/Charts";
import Gauge from "../components/dashboard/Gauge";
import KpiCard from "../components/dashboard/KpiCard";
import AiIntelligenceCards from "../components/dashboard/AiIntelligenceCards";
import Button from "../components/ui/Button";
import DemoStoryOverlay from "../components/dashboard/DemoStoryOverlay";
import type { Alert, Dashboard, ModelInfo, Prediction } from "../lib/api";
import { fetchAlerts, fetchDashboard, fetchModelInfo, fetchPrediction } from "../lib/api";

type Trend = "up" | "down" | "flat";

function trend(now: number | null | undefined, prev: number | null | undefined): Trend {
  if (now === null || now === undefined || prev === null || prev === undefined) return "flat";
  const d = now - prev;
  if (Math.abs(d) < 1e-6) return "flat";
  return d > 0 ? "up" : "down";
}

function toneFor(title: string, value: number | null | undefined) {
  if (value === null || value === undefined) return "warn" as const;
  if (title === "pH") {
    if (value < 6.0 || value > 9.0) return "bad" as const;
    if (value < 6.5 || value > 8.5) return "warn" as const;
    return "good" as const;
  }
  if (title.includes("Turbidity")) {
    if (value > 25) return "bad" as const;
    if (value > 5) return "warn" as const;
    return "good" as const;
  }
  if (title.includes("TDS")) {
    if (value > 1200) return "bad" as const;
    if (value > 500) return "warn" as const;
    return "good" as const;
  }
  if (title.includes("Temperature")) {
    if (value < 2 || value > 40) return "bad" as const;
    if (value < 5 || value > 30) return "warn" as const;
    return "good" as const;
  }
  return "good" as const;
}

function fmt(v: number | null | undefined, digits: number) {
  if (v === null || v === undefined || Number.isNaN(v)) return "—";
  return v.toFixed(digits);
}

function liveTimestamp(ts: string | undefined) {
  if (!ts) return "—";
  const d = new Date(ts);
  return d.toLocaleString();
}

export default function DashboardPage() {
  const auth = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    if (!auth.isAuthed) nav("/login");
  }, [auth.isAuthed, nav]);

  const knownNodes = ["node-river", "node-tap", "node-industrial", "esp32-001"];
  const [deviceId, setDeviceId] = useState<string>("node-river");

  const [data, setData] = useState<Dashboard | null>(null);
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [showDemo, setShowDemo] = useState(false);

  const pollRef = useRef<number | null>(null);

  useEffect(() => {
    async function tick() {
      setLoading(true);
      setError(null);
      try {
        const [d, a, m, p] = await Promise.all([
          fetchDashboard(deviceId), 
          fetchAlerts(deviceId, 50),
          fetchModelInfo(),
          fetchPrediction(deviceId)
        ]);
        setData(d);
        setAlerts(a);
        setModelInfo(m);
        setPrediction(p);
        setLastUpdated(new Date().toISOString());
      } catch (e: any) {
        setError(e?.message ?? "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    }

    tick();
    if (pollRef.current) window.clearInterval(pollRef.current);
    pollRef.current = window.setInterval(tick, 5000);
    return () => {
      if (pollRef.current) window.clearInterval(pollRef.current);
      pollRef.current = null;
    };
  }, [deviceId]);

  const latest = data?.latest ?? null;
  const recent = data?.recent ?? [];
  const score = data?.water_safety_score ?? 0;
  const contaminated = score < 50 || !!data?.contamination_detected;

  const prev = recent.length >= 2 ? recent[recent.length - 2] : null;

  const kpis = useMemo(() => {
    return [
      {
        title: "pH",
        value: latest?.ph ?? null,
        unit: "",
        digits: 2,
        icon: Droplets,
        trend: trend(latest?.ph, prev?.ph),
      },
      {
        title: "Turbidity",
        value: latest?.turbidity_ntu ?? null,
        unit: "NTU",
        digits: 2,
        icon: Waves,
        trend: trend(latest?.turbidity_ntu, prev?.turbidity_ntu),
      },
      {
        title: "TDS",
        value: latest?.tds_ppm ?? null,
        unit: "ppm",
        digits: 0,
        icon: GaugeIcon,
        trend: trend(latest?.tds_ppm, prev?.tds_ppm),
      },
      {
        title: "Temperature",
        value: latest?.temperature_c ?? null,
        unit: "°C",
        digits: 1,
        icon: Thermometer,
        trend: trend(latest?.temperature_c, prev?.temperature_c),
      },
    ];
  }, [latest, prev]);

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
      <div className="relative min-h-screen text-white overflow-hidden">
        {/* Ambient Layers */}
        <div className="ambient-layer-1" />
        <div className="ambient-layer-2" />

        <AnimatePresence>
          {showDemo && <DemoStoryOverlay onClose={() => setShowDemo(false)} />}
        </AnimatePresence>

        {/* Navbar */}
        <div className="sticky top-0 z-40" style={{ background: "rgba(2, 11, 24, 0.85)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(0, 212, 170, 0.15)", boxShadow: "0 1px 15px rgba(0, 212, 170, 0.05)" }}>
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
            <Link to="/" className="inline-flex items-center gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[rgba(0,212,170,0.15)] bg-white/[0.05] shadow-glow">
                <Droplets className="h-5 w-5 text-accent" />
              </span>
              <div className="text-sm font-extrabold tracking-tight">
                Aqua<span className="text-accent">Sentinel</span>
              </div>
            </Link>

            <div className="flex items-center gap-4">
              <button 
                onClick={() => setShowDemo(true)}
                className="hidden sm:inline-flex items-center gap-2 border border-[#00d4aa] text-[#00d4aa] px-4 py-1.5 rounded-lg text-sm font-semibold hover:bg-[#00d4aa] hover:text-[#020b18] transition-all"
              >
                ▶ Watch Live Demo
              </button>
              
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-100">
                <span className="h-2 w-2 rounded-full bg-emerald-300 animate-pulseSoft" />
                Live
              </span>
              <Button
                variant="secondary"
                onClick={() => auth.logout()}
                className="px-3 py-2 text-sm"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-5 pb-12 pt-8">
          {/* Header */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="text-3xl font-extrabold tracking-tight">Water Quality Command Center</div>
              <div className="mt-2 text-sm text-muted">
                Last updated: <span className="text-white/80">{liveTimestamp(lastUpdated ?? undefined)}</span>
                {loading ? <span className="ml-2 text-white/45">(updating…)</span> : null}
                {error ? <span className="ml-2 text-rose-200">(disconnected)</span> : null}
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="text-xs font-semibold tracking-widest text-muted">NODE</div>
              <select
                value={deviceId}
                onChange={(e) => setDeviceId(e.target.value)}
                style={{
                  backgroundColor: '#0d1526',
                  color: 'white',
                  border: '1px solid #1e2d45',
                  borderRadius: '8px',
                  padding: '6px 12px'
                }}
                className="outline-none focus:ring-2 focus:ring-[#00d4aa]/40"
              >
                {knownNodes.map((n) => (
                  <option key={n} value={n} className="bg-bg">
                    {n}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Contamination banner */}
          <AnimatePresence>
            {contaminated && !error ? (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mt-5 rounded-3xl px-5 py-4 contamination-banner"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-extrabold tracking-widest text-rose-100 animate-pulseSoft">
                      CONTAMINATION DETECTED
                    </div>
                    <div className="mt-1 text-sm text-rose-100/75">
                      Investigate immediately. Check latest readings and alerts for details.
                    </div>
                  </div>
                  <div className="hidden rounded-2xl border border-rose-400/25 bg-rose-400/10 px-4 py-2 text-xs font-semibold text-rose-100 sm:block">
                    Priority: HIGH
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Layout */}
          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              {/* KPI row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2">
                {kpis.map((k) => (
                  <KpiCard
                    key={k.title}
                    title={k.title}
                    value={fmt(k.value as any, k.digits)}
                    unit={k.unit}
                    icon={k.icon}
                    trend={k.trend}
                    tone={toneFor(k.title, k.value as any)}
                  />
                ))}
              </div>

              {/* AI Intelligence Cards */}
              <AiIntelligenceCards modelInfo={modelInfo} prediction={prediction} />

              {/* Score */}
              <div className="mt-4">
                <Gauge score={score} />
              </div>

              {/* Charts */}
              <div className="mt-4">
                <Charts recent={recent} />
              </div>
            </div>

            <div className="lg:col-span-1">
              <AlertsSidebar alerts={alerts} />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

