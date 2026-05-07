import { motion, useInView } from "framer-motion";
import { ArrowRight, BarChart3, BellRing, Cpu, Droplets, LineChart, ShieldCheck, Waves, Users, AlertTriangle, Zap, Check, X } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import { CountUp } from "../components/ui/CountUp";
import { pageTransition, pageVariants } from "../app/motion";
import { useRef } from "react";

const features = [
  { icon: LineChart, title: "Real-Time Monitoring", desc: "Live sensor data every 5 seconds" },
  { icon: Cpu, title: "AI Contamination Detection", desc: "Isolation Forest ML model" },
  { icon: ShieldCheck, title: "Water Safety Score", desc: "0-100 score with instant feedback" },
  { icon: Waves, title: "Multi-Node Support", desc: "Monitor multiple locations simultaneously" },
  { icon: BellRing, title: "Instant Alerts", desc: "Triggered the moment anomaly is detected" },
  { icon: BarChart3, title: "Historical Analytics", desc: "Trend analysis and pattern detection" },
];

const faqs = [
  {
    q: "Do I need physical hardware to use AquaSentinel?",
    a: "No. AquaSentinel includes a built-in simulator that posts realistic sensor streams to the backend for demos.",
  },
  {
    q: "How accurate is the AI contamination detection?",
    a: "The model uses Isolation Forest combined with threshold rules; in the hackathon MVP it’s designed for fast, interpretable detection.",
  },
  { q: "What water parameters does it monitor?", a: "pH, Turbidity (NTU), TDS (ppm), and Temperature (°C)." },
  {
    q: "Can it monitor multiple locations at once?",
    a: "Yes. Multiple ESP32 nodes can report to the same backend and the dashboard can switch between nodes.",
  },
  {
    q: "Is real-time alerting supported?",
    a: "Yes. Alerts are triggered within ~10 seconds of anomaly detection in typical demo setups.",
  },
  {
    q: "Can I connect real IoT hardware later?",
    a: "Absolutely. The simulator and real ESP32 use the same JSON format and ingestion endpoint.",
  },
];

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
      <div className="text-lg font-extrabold tracking-tight text-white">{value}</div>
      <div className="text-xs font-medium text-muted">{label}</div>
    </div>
  );
}

function Accordion({ q, a }: { q: string; a: string }) {
  return (
    <details className="group rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <summary className="cursor-pointer list-none select-none text-sm font-semibold text-white/90">
        <div className="flex items-center justify-between gap-3">
          <span>{q}</span>
          <span className="text-white/40 transition group-open:rotate-45 group-open:text-white/70">+</span>
        </div>
      </summary>
      <div className="mt-2 text-sm text-muted">{a}</div>
    </details>
  );
}

export default function HomePage() {
  const statsRef = useRef(null);
  const isInView = useInView(statsRef, { once: true, margin: "-100px" });

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" transition={pageTransition}>
      <div className="relative min-h-screen text-white overflow-hidden">
        {/* Ambient Layers */ }
        <div className="ambient-layer-1" />
        <div className="ambient-layer-2" />
        <div className="wave-line wave-line-1"><div className="wave-line-inner" /></div>
        <div className="wave-line wave-line-2"><div className="wave-line-inner" /></div>
        <div className="wave-line wave-line-3"><div className="wave-line-inner" /></div>

        <div className="sticky top-0 z-40" style={{ background: "rgba(2, 11, 24, 0.85)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(0, 212, 170, 0.15)", boxShadow: "0 1px 15px rgba(0, 212, 170, 0.05)" }}>
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 border-none">
            <Link to="/" className="group inline-flex items-center gap-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[rgba(0,212,170,0.15)] bg-white/[0.05] shadow-glow">
                <Droplets className="h-5 w-5 text-[#00d4aa]" />
              </span>
              <div className="text-sm font-extrabold tracking-tight">
                Aqua<span className="text-[#00d4aa]">Sentinel</span>
              </div>
            </Link>
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/dashboard">
                <Button variant="ghost" className="text-white/85">
                  Live Demo
                </Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary">Login</Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="relative mx-auto flex max-w-6xl flex-col px-5 pb-14 pt-10 mt-6">


          <div className="mt-16 grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs font-semibold text-white/80">
                <span className="h-2 w-2 rounded-full bg-accent animate-pulseSoft" />
                Real-time contamination intelligence
              </div>
              <div className="relative inline-block mt-5">
                <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                  Know Your Water.
                  <span className="block bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
                    Before It&apos;s Too Late.
                  </span>
                </h1>
                <div className="water-ripple" />
              </div>
              <p className="mt-4 max-w-xl text-base text-muted">
                AI-powered real-time water quality monitoring for smart cities, industries, and communities.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row shadow-xl">
                <Link to="/login">
                  <button className="px-6 py-3 rounded-full font-semibold text-white border-2 border-[#00d4aa] hover:bg-[#00d4aa] hover:text-[#020b18] transition-all duration-300 w-full sm:w-auto">
                    Get Started &rarr;
                  </button>
                </Link>
                <Link to="/dashboard">
                  <Button variant="secondary" className="w-full sm:w-auto">
                    View Live Demo
                  </Button>
                </Link>
              </div>
              <div className="mt-6 text-xs text-white/45">
                Built for hackathon demo purposes • Modular backend & multi-node simulator included
              </div>
            </div>

            <Card className="relative overflow-hidden p-6 bg-[#0d1526]">
              <div className="absolute inset-0 bg-[radial-gradient(900px_420px_at_20%_10%,rgba(0,212,170,0.15),transparent_55%),radial-gradient(700px_350px_at_80%_30%,rgba(255,165,2,0.10),transparent_60%)]" />
              <div className="relative">
                <div className="text-xs font-semibold tracking-widest text-muted">LIVE CAPABILITIES</div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    ["Multi-node streaming", "3 simulated nodes + ESP32-ready"],
                    ["Fast detection loop", "< 10s alerting path"],
                    ["Operator dashboard", "Score + charts + alerts"],
                    ["Extensible ML", "Swap in Isolation Forest"],
                  ].map(([t, d]) => (
                    <div key={t} className="rounded-2xl border border-[rgba(0,212,170,0.1)] bg-[rgba(13,21,38,0.5)] p-4 backdrop-blur-sm">
                      <div className="text-sm font-semibold">{t}</div>
                      <div className="mt-1 text-sm text-muted">{d}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-2xl border border-[rgba(0,212,170,0.1)] bg-[rgba(13,21,38,0.5)] p-4 backdrop-blur-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-semibold">Signal integrity</div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-white/80">
                      <span className="h-2 w-2 rounded-full bg-accent animate-pulseSoft" />
                      Live
                    </div>
                  </div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-accent/90 to-emerald-400/70" />
                  </div>
                  <div className="mt-2 text-xs text-muted">Streaming • scoring • alerting • dashboard refresh</div>
                </div>
              </div>
            </Card>
          </div>

          {/* Scroll indicator */}
          <div className="mt-12 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2 text-xs text-white/55">
              <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">Scroll</div>
              <div className="h-8 w-5 rounded-full border border-white/10 bg-white/[0.02] p-1">
                <div className="mx-auto h-2 w-2 rounded-full bg-white/60 animate-scrollHint" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <section className="px-5 pb-16 pt-10 text-white relative z-10">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <div className="text-xs font-semibold tracking-widest text-muted">WHY AQUASENTINEL?</div>
            <div className="mt-2 text-3xl font-extrabold tracking-tight">Why AquaSentinel?</div>
            <div className="mt-3 text-sm text-muted">A modern monitoring stack designed for speed, clarity, and action.</div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="group relative rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:-translate-y-0.5 hover:shadow-glow"
                >
                  <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-accent/0 via-accent/10 to-accent/0 opacity-0 blur-xl transition group-hover:opacity-100" />
                  <div className="relative">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
                      <Icon className="h-5 w-5 text-accent" />
                    </div>
                    <div className="mt-4 text-sm font-bold">{f.title}</div>
                    <div className="mt-1 text-sm text-muted">{f.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* The Problem We're Solving */}
      <section className="relative z-10 bg-[#020b18] py-24 px-5">
        <div className="absolute inset-0 bg-rose-500/5 pointer-events-none" />
        <div className="mx-auto max-w-6xl relative">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/20 px-3 py-1 text-xs font-bold text-[#ff4757] tracking-widest uppercase">
              The problem we're solving
            </div>
            
            <h2 className="mt-6 text-4xl font-bold text-white sm:text-5xl">
              India's Water Crisis Is Silent. <span className="text-white">And Deadly.</span>
            </h2>
            
            <p className="mt-5 mx-auto max-w-2xl text-lg text-[#8892a4]">
              Contamination events go undetected for days. By the time lab results return, people are already sick.
            </p>
          </div>

          <div ref={statsRef} className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { num: 37.7, suffix: " Million", decimals: 1, label: "Indians affected by waterborne disease yearly", icon: Users, color: "#ff4757" },
              { num: 1.5, suffix: " Lakh", decimals: 1, label: "Deaths annually from contaminated water", icon: AlertTriangle, color: "#ffa502" },
              { num: 70, suffix: "%", decimals: 0, label: "Of India's surface water is polluted", icon: Droplets, color: "#ff4757" },
              { num: 10, suffix: " sec", decimals: 0, label: "AquaSentinel detection time", icon: Zap, color: "#00d4aa" }
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                className="flex flex-col items-center justify-center rounded-2xl border border-[#1e2d45] bg-[#0d1526] p-8 text-center relative overflow-hidden group"
              >
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300"
                  style={{ background: `radial-gradient(circle at center, ${stat.color}, transparent)` }}
                />
                <stat.icon className="h-8 w-8 mb-4 opacity-80" style={{ color: stat.color }} />
                <div className="text-4xl font-extrabold tracking-tight text-white mb-2" style={{ color: stat.color }}>
                  {isInView ? <CountUp end={stat.num} decimals={stat.decimals} suffix={stat.suffix} /> : "0" + stat.suffix}
                </div>
                <div className="text-sm font-medium text-muted">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Contrast Row */}
          <div className="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="rounded-3xl border border-rose-500/20 bg-[#0d1526] p-8 md:p-10 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-rose-500/50" />
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-rose-500/10 blur-3xl opacity-50" />
              
              <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400">
                  <X className="h-5 w-5" />
                </span>
                Without AquaSentinel
              </h3>
              
              <ul className="space-y-5">
                {[
                  "Lab testing takes 3-5 days",
                  "Results arrive after harm is done",
                  "No real-time visibility",
                  "Reactive, not preventive",
                  "Communities unaware until sick"
                ].map((item, i) => (
                  <li key={i} className="flex gap-4 text-white/70 items-start">
                    <span className="mt-1 text-rose-500 shrink-0"><X className="h-4 w-4" /></span>
                    <span className="text-[15px]">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="rounded-3xl border border-[#00d4aa]/30 bg-[#0d1526] p-8 md:p-10 relative overflow-hidden shadow-[0_0_40px_rgba(0,212,170,0.05)]"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-[#00d4aa]" />
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#00d4aa]/10 blur-3xl opacity-50" />
              
              <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00d4aa]/20 text-[#00d4aa]">
                  <Check className="h-5 w-5" />
                </span>
                With AquaSentinel
              </h3>
              
              <ul className="space-y-5">
                {[
                  "Detection in under 10 seconds",
                  "AI predicts breach 2 hours early",
                  "Live dashboard for operators",
                  "Proactive contamination alerts",
                  "Communities protected before harm"
                ].map((item, i) => (
                  <li key={i} className="flex gap-4 text-white/90 items-start font-medium">
                    <span className="mt-1 text-[#00d4aa] shrink-0"><Check className="h-5 w-5" /></span>
                    <span className="text-[15px]">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16 text-center"
          >
            <p className="text-2xl italic text-[#00d4aa] font-medium tracking-wide">
              "AquaSentinel gives water authorities a 2-hour head start. That changes everything."
            </p>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-5 pb-16 text-white relative z-10">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <div className="text-xs font-semibold tracking-widest text-muted">PIPELINE</div>
            <div className="mt-2 text-3xl font-extrabold tracking-tight">How It Works</div>
          </div>

          <div className="relative mt-10">
            <div className="pointer-events-none absolute left-0 right-0 top-8 hidden h-px bg-gradient-to-r from-transparent via-accent/35 to-transparent lg:block" />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
              {[
                {
                  n: "01",
                  icon: Droplets,
                  title: "Sensors",
                  desc: "Collect pH, Turbidity, TDS, Temperature",
                },
                { n: "02", icon: Waves, title: "ESP32", desc: "Transmits data via WiFi every 5 seconds" },
                { n: "03", icon: Cpu, title: "AI", desc: "Analyzes for contamination patterns" },
                { n: "04", icon: BellRing, title: "Operators", desc: "Dashboard alerts in real time" },
              ].map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.n} className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                    <div className="flex items-start justify-between">
                      <div className="text-3xl font-extrabold tracking-tight text-white/15">{s.n}</div>
                      <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
                        <Icon className="h-5 w-5 text-accent" />
                      </div>
                    </div>
                    <div className="mt-3 text-sm font-bold">{s.title}</div>
                    <div className="mt-1 text-sm text-muted">{s.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="px-5 pb-16 text-white relative z-10">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Stat value="< 10 seconds" label="Detection Time" />
              <Stat value="99.9%" label="System Uptime" />
              <Stat value="4" label="Parameters Monitored" />
              <Stat value="0" label="False Positives (demo)" />
            </div>
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section className="px-5 pb-16 text-white relative z-10">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <div className="text-xs font-semibold tracking-widest text-muted">USE CASES</div>
            <div className="mt-2 text-3xl font-extrabold tracking-tight">Built For Every Environment</div>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {[
              {
                icon: Waves,
                title: "Smart Cities",
                desc: "Municipal water supply monitoring",
                bg: "from-sky-500/10 via-teal-400/10 to-accent/10",
              },
              {
                icon: Cpu,
                title: "Industrial Plants",
                desc: "Effluent and process water safety",
                bg: "from-orange-400/10 via-rose-400/10 to-purple-500/10",
              },
              {
                icon: Droplets,
                title: "Rural Communities",
                desc: "Affordable clean water access",
                bg: "from-emerald-400/10 via-accent/10 to-cyan-400/10",
              },
            ].map((c) => {
              const Icon = c.icon;
              return (
                <div
                  key={c.title}
                  className={`relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br ${c.bg} p-6 transition hover:-translate-y-0.5 hover:shadow-glow`}
                >
                  <div className="absolute inset-0 bg-[radial-gradient(700px_250px_at_20%_15%,rgba(255,255,255,0.08),transparent_60%)]" />
                  <div className="relative">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05]">
                      <Icon className="h-6 w-6 text-white/90" />
                    </div>
                    <div className="mt-4 text-lg font-extrabold tracking-tight">{c.title}</div>
                    <div className="mt-2 text-sm text-muted">{c.desc}</div>
                    <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white/85">
                      Learn More <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="px-5 pb-16 text-white relative z-10">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <div className="text-xs font-semibold tracking-widest text-muted">FAQ</div>
            <div className="mt-2 text-3xl font-extrabold tracking-tight">Frequently Asked Questions</div>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-3 lg:grid-cols-2">
            {faqs.map((f) => (
              <Accordion key={f.q} q={f.q} a={f.a} />
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-5 pb-10 text-white relative z-10">
        <div className="mx-auto max-w-6xl rounded-[16px] border border-[rgba(0,212,170,0.1)] bg-[rgba(13,21,38,0.8)] backdrop-blur-[10px] p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05]">
                <Droplets className="h-5 w-5 text-accent" />
              </span>
              <div>
                <div className="text-sm font-extrabold tracking-tight">AquaSentinel</div>
                <div className="text-xs text-muted">Built for hackathon demo purposes</div>
              </div>
            </div>
            <div className="flex items-center gap-4 text-sm text-white/75">
              <Link className="hover:text-white" to="/">
                Home
              </Link>
              <Link className="hover:text-white" to="/dashboard">
                Dashboard
              </Link>
              <Link className="hover:text-white" to="/login">
                Login
              </Link>
            </div>
          </div>
          <div className="mt-6 text-xs text-white/45">© 2026 AquaSentinel</div>
        </div>
      </footer>
    </motion.div>
  );
}

