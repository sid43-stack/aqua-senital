import { motion } from "framer-motion";
import { BrainCircuit, Activity, AlertTriangle, CheckCircle2 } from "lucide-react";
import type { ModelInfo, Prediction } from "../../lib/api";

type Props = {
  modelInfo: ModelInfo | null;
  prediction: Prediction | null;
};

function formatPercentage(val: number) {
  return `${Math.round(val * 100)}%`;
}

function TrendArrow({ trend }: { trend: "rising" | "falling" | "stable" }) {
  if (trend === "rising") return <span className="text-rose-400">↑</span>;
  if (trend === "falling") return <span className="text-emerald-400">↓</span>;
  return <span className="text-slate-400">→</span>;
}

export default function AiIntelligenceCards({ modelInfo, prediction }: Props) {
  if (!modelInfo && !prediction) return null;

  return (
    <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* AI Model Intelligence Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl border border-white/5 bg-white/[0.02] p-6 shadow-2xl backdrop-blur-xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <BrainCircuit className="w-24 h-24" />
        </div>
        
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-400">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold tracking-tight text-white">AI Model Intelligence</h2>
        </div>

        {modelInfo ? (
          <div className="space-y-4 relative z-10">
            <div>
              <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-1">Model Ensemble</div>
              <div className="text-sm font-medium text-indigo-200">Isolation Forest + Random Forest</div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-1">Training Data</div>
                <div className="text-sm font-medium text-white/90">
                  {modelInfo.normal_samples.toLocaleString()} normal + {modelInfo.anomaly_samples.toLocaleString()} anomaly
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-1">Classifier Accuracy</div>
                <div className="text-sm font-medium text-emerald-400">
                  {formatPercentage(modelInfo.classifier_accuracy)}
                </div>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Feature Importance</div>
              <div className="space-y-2">
                {[
                  { key: "turbidity", label: "Turbidity" },
                  { key: "tds", label: "TDS" },
                  { key: "ph", label: "pH" },
                  { key: "temperature", label: "Temp" }
                ]
                  .map(f => ({ ...f, val: modelInfo.feature_importances[f.key] || 0 }))
                  .sort((a, b) => b.val - a.val)
                  .map(feature => {
                    const pct = Math.round(feature.val * 100);
                    const filled = Math.round(pct / 10);
                    const empty = 10 - filled;
                    const blocks = "█".repeat(filled) + "░".repeat(empty);
                    
                    return (
                      <div key={feature.key} className="flex items-center text-sm font-mono text-white/70">
                        <span className="w-24 text-white/90">{feature.label}</span>
                        <span className="text-indigo-400/70 mr-3">{blocks}</span>
                        <span className="text-indigo-300 font-bold">{pct}%</span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-sm text-muted">Loading model info...</div>
        )}
      </motion.div>

      {/* Prediction Card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-3xl border border-white/5 bg-white/[0.02] p-6 shadow-2xl backdrop-blur-xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Activity className="w-24 h-24" />
        </div>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/20 text-orange-400">
              <Activity className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold tracking-tight text-white">Forecast & Prediction</h2>
          </div>
          
          {prediction && (
            <div className={`px-3 py-1 text-xs font-bold rounded-full ${
              prediction.risk_level === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
              prediction.risk_level === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
              prediction.risk_level === 'ELEVATED' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
              'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
            }`}>
              RISK: {prediction.risk_level}
            </div>
          )}
        </div>

        {prediction ? (
          <div className="space-y-4 relative z-10 flex flex-col h-[calc(100%-3rem)]">
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-sm text-white/70">Turbidity</span>
                <TrendArrow trend={prediction.turbidity_trend} />
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-sm text-white/70">TDS</span>
                <TrendArrow trend={prediction.tds_trend} />
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-sm text-white/70">pH</span>
                <TrendArrow trend={prediction.ph_trend} />
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="text-sm text-white/70">Temperature</span>
                <TrendArrow trend={prediction.temperature_trend} />
              </div>
            </div>
            
            <div className="mt-auto">
              <div className={`flex gap-3 p-4 rounded-xl ${
                prediction.estimated_breach_minutes 
                  ? 'bg-rose-500/10 border border-rose-500/20 text-rose-200' 
                  : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-200'
              }`}>
                <div className="mt-0.5 shrink-0">
                  {prediction.estimated_breach_minutes ? <AlertTriangle className="w-5 h-5 text-rose-400" /> : <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                </div>
                <div className="text-sm font-medium leading-relaxed">
                  {prediction.estimated_breach_minutes 
                    ? `⚠ ${prediction.prediction_message}` 
                    : "All parameters stable. No imminent risks detected."}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-sm text-muted">Loading prediction data...</div>
        )}
      </motion.div>
    </div>
  );
}
