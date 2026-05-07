import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { X, CheckCircle2, TrendingUp, AlertTriangle, ShieldAlert, BadgeCheck, Zap } from "lucide-react";
import Button from "../ui/Button";

type Props = {
  onClose: () => void;
};

export default function DemoStoryOverlay({ onClose }: Props) {
  const [step, setStep] = useState(0);

  // Auto-advance
  useEffect(() => {
    if (step >= 4) return;
    const timer = setTimeout(() => {
      setStep((s) => s + 1);
    }, 3000);
    return () => clearTimeout(timer);
  }, [step]);

  // Framer motion variants
  const fadeIn = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
    exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(2,11,24,0.95)] backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl rounded-2xl border border-[#1e2d45] bg-[#0d1526] p-8 shadow-2xl overflow-hidden">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-2 text-white/50 hover:bg-white/10 hover:text-white transition"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Progress Bar */}
        <div className="mb-8 flex items-center justify-between relative">
          <div className="absolute left-0 right-0 h-1 bg-[#1e2d45] top-1/2 -translate-y-1/2 z-0" />
          {[0, 1, 2, 3, 4].map((i) => (
            <div 
              key={i} 
              className={`relative z-10 w-4 h-4 rounded-full transition-colors duration-500 ${
                i <= step ? "bg-[#00d4aa] shadow-[0_0_10px_rgba(0,212,170,0.5)]" : "bg-[#1e2d45]"
              }`} 
            />
          ))}
        </div>

        {/* Story Content Area */}
        <div className="min-h-[220px] relative">
          <AnimatePresence mode="wait">
            
            {step === 0 && (
              <motion.div key="step0" variants={fadeIn} initial="hidden" animate="visible" exit="exit" className="space-y-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="text-2xl font-bold text-white flex items-center gap-2">
                    🌊 System Online
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold tracking-wider">
                    ALL CLEAR
                  </span>
                </div>
                <p className="text-white/80">AquaSentinel is monitoring 3 sensor nodes. All parameters within safe limits.</p>
                
                <div className="mt-6 flex flex-col gap-3">
                  {["node-river — Safe (score: 94)", "node-tap — Safe (score: 91)", "node-industrial — Safe (score: 88)"].map((node, i) => (
                    <motion.div 
                      key={node}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.5 + 0.5 }}
                      className="flex items-center gap-2 text-emerald-400 font-mono text-sm"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {node}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 1 && (
              <motion.div key="step1" variants={fadeIn} initial="hidden" animate="visible" exit="exit" className="space-y-4">
                <div className="text-2xl font-bold text-white flex items-center gap-2">
                  📈 Anomaly Detected
                </div>
                <p className="text-white/80">
                  AI model detecting rising turbidity pattern at <span className="text-orange-300 font-mono px-1">node-industrial</span>. 
                  Isolation Forest flagging deviation from baseline.
                </p>
                
                <div className="mt-8 relative h-16 w-full max-w-md mx-auto flex items-end justify-between px-4">
                  {[
                    { v: "2.1", c: "bg-emerald-400" },
                    { v: "4.8", c: "bg-amber-400" },
                    { v: "8.2", c: "bg-orange-400" },
                    { v: "15.3", c: "bg-rose-500" },
                  ].map((pt, i) => (
                    <motion.div 
                      key={i}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: `${parseInt(pt.v) * 4}px`, opacity: 1 }}
                      transition={{ delay: i * 0.6 + 0.2 }}
                      className={`w-12 rounded-t-md flex items-start justify-center pt-1 transition-all ${pt.c}`}
                    >
                      <span className="text-[10px] font-bold text-black/60 -mt-5">{pt.v}</span>
                    </motion.div>
                  ))}
                  {/* Fake trend line SVG overlay */}
                  <motion.svg 
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ delay: 0.5, duration: 2 }}
                    className="absolute inset-0 h-full w-full pointer-events-none" 
                    preserveAspectRatio="none"
                  >
                    <path d="M 40 50 L 150 40 L 260 25 L 370 0" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="2" strokeDasharray="4 4" />
                  </motion.svg>
                </div>
                <div className="text-center text-xs text-white/40 mt-2 uppercase tracking-widest">Turbidity (NTU) over last 15 mins</div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="step2" variants={fadeIn} initial="hidden" animate="visible" exit="exit" className="space-y-4">
                <div className="text-2xl font-bold text-white flex items-center gap-2">
                  ⚠️ Prediction Triggered
                </div>
                <p className="text-white/80">
                  Linear regression trend analysis complete. Turbidity projected to reach 25 NTU in 47 minutes. TDS rising. 
                  Possible industrial discharge upstream.
                </p>
                
                <motion.div 
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-6 rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 w-full max-w-sm"
                >
                  <div className="flex items-center justify-between mb-3 border-b border-rose-500/20 pb-2">
                    <div className="text-xs uppercase tracking-widest font-semibold text-rose-300">Risk Level</div>
                    <div className="bg-rose-500 text-white text-xs font-bold px-2 py-0.5 rounded animate-pulse">HIGH</div>
                  </div>
                  <div className="space-y-2 text-sm text-rose-100/90">
                    <div className="flex justify-between">
                      <span>Estimated breach:</span>
                      <strong className="text-white">47 minutes</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Pattern match:</span>
                      <strong className="text-white text-right">Industrial Discharge<br/><span className="text-rose-300 text-xs font-normal">(89% confidence)</span></strong>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div key="step3" variants={fadeIn} initial="hidden" animate="visible" exit="exit" className="space-y-4">
                <div className="text-2xl font-bold text-white flex items-center gap-2">
                  🚨 Contamination Alert
                </div>
                <p className="text-white/80">
                  Multi-parameter anomaly confirmed by Random Forest classifier. Safety score dropped dramatically.
                </p>
                
                <div className="mt-8 flex flex-col items-center">
                  <div className="text-sm font-semibold text-white/50 mb-2 uppercase tracking-wide">Safety Score</div>
                  
                  <div className="flex items-center justify-center gap-4 text-5xl font-mono font-bold">
                    <motion.span initial={{ opacity: 1, color: "#34d399", display: "block" }} animate={{ opacity: 0, display: "none" }} transition={{ duration: 0.5, delay: 0.5 }}>88</motion.span>
                    <motion.span initial={{ opacity: 0, color: "#fbbf24", display: "none" }} animate={{ opacity: [0, 1, 0], display: ["block", "block", "none"] }} transition={{ duration: 1, delay: 0.8 }}>65</motion.span>
                    <motion.span initial={{ opacity: 0, color: "#f97316", display: "none" }} animate={{ opacity: [0, 1, 0], display: ["block", "block", "none"] }} transition={{ duration: 1, delay: 1.5 }}>34</motion.span>
                    <motion.span initial={{ opacity: 0, color: "#ef4444", display: "none", scale: 0.8 }} animate={{ opacity: 1, display: "block", scale: 1 }} transition={{ duration: 0.5, delay: 2.2 }}>12</motion.span>
                  </div>

                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 2.5 }}
                    className="mt-6 border border-rose-500 bg-rose-500/20 text-rose-400 font-bold px-4 py-2 rounded-lg text-sm tracking-widest flex items-center gap-2"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    CONTAMINATION DETECTED
                  </motion.div>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="step4" variants={fadeIn} initial="hidden" animate="visible" exit="exit" className="space-y-5">
                <div className="text-2xl font-bold text-white flex items-center gap-2">
                  ✅ Operator Notified
                </div>
                <p className="text-white/80">
                  Alert logged. Dashboard updated in real-time. 
                  Response time is vastly accelerated compared to traditional lab testing.
                </p>
                
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 }}
                  className="grid grid-cols-2 gap-4 mt-6"
                >
                  <div className="bg-[#1e2d45]/50 p-4 rounded-xl border border-[#1e2d45]">
                    <div className="flex items-center gap-2 text-white/40 text-xs font-semibold uppercase tracking-wider mb-2">
                      <Zap className="h-4 w-4 text-[#00d4aa]" /> Detection time
                    </div>
                    <div className="text-lg font-bold text-white">8.3 <span className="text-sm font-normal text-white/50">seconds</span></div>
                  </div>
                  <div className="bg-[#1e2d45]/50 p-4 rounded-xl border border-[#1e2d45]">
                    <div className="flex items-center gap-2 text-white/40 text-xs font-semibold uppercase tracking-wider mb-2">
                      <BadgeCheck className="h-4 w-4 text-indigo-400" /> Model confidence
                    </div>
                    <div className="text-lg font-bold text-white">89<span className="text-sm font-normal text-white/50">%</span></div>
                  </div>
                  <div className="bg-[#1e2d45]/50 p-4 rounded-xl border border-[#1e2d45]">
                    <div className="flex items-center gap-2 text-white/40 text-xs font-semibold uppercase tracking-wider mb-2">
                      <TrendingUp className="h-4 w-4 text-orange-400" /> Response window
                    </div>
                    <div className="text-lg font-bold text-white">47 <span className="text-sm font-normal text-white/50">minutes</span></div>
                  </div>
                  <div className="bg-emerald-500/10 p-4 rounded-xl border border-emerald-500/20">
                    <div className="flex items-center gap-2 text-emerald-500/70 text-xs font-semibold uppercase tracking-wider mb-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Lives protected
                    </div>
                    <div className="text-lg font-bold text-emerald-400">Act now</div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Controls */}
        <div className="mt-8 pt-6 border-t border-[#1e2d45] flex items-center justify-between">
          {step < 4 ? (
            <>
              <button 
                onClick={onClose}
                className="text-sm text-white/40 hover:text-white transition"
              >
                Skip Demo
              </button>
              <Button 
                variant="primary" 
                onClick={() => setStep(s => Math.min(4, s + 1))}
              >
                Next &rarr;
              </Button>
            </>
          ) : (
            <div className="w-full flex justify-center">
              <Button variant="primary" onClick={onClose} className="w-full sm:w-auto">
                Demo Complete — View Live Dashboard
              </Button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
