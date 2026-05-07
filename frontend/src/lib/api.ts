export type SensorData = {
  id: number;
  device_id: string;
  ph: number | null;
  turbidity_ntu: number | null;
  tds_ppm: number | null;
  temperature_c: number | null;
  created_at: string;
};

export type Alert = {
  id: number;
  device_id: string;
  severity: string;
  type: string;
  message: string;
  created_at: string;
};

export type Dashboard = {
  device_id: string;
  water_safety_score: number;
  latest: SensorData | null;
  recent: SensorData[];
  alerts: Alert[];
  contamination_detected?: boolean;
};

export type Prediction = {
  ph_trend: "rising" | "falling" | "stable";
  turbidity_trend: "rising" | "falling" | "stable";
  tds_trend: "rising" | "falling" | "stable";
  temperature_trend: "rising" | "falling" | "stable";
  risk_level: "LOW" | "ELEVATED" | "HIGH" | "CRITICAL";
  estimated_breach_minutes: number | null;
  prediction_message: string;
};

export type ModelInfo = {
  trained_on: string;
  normal_samples: number;
  anomaly_samples: number;
  isolation_forest_accuracy: number;
  classifier_accuracy: number;
  feature_importances: Record<string, number>;
  contamination_patterns: string[];
};

// Keep this fixed for hackathon/demo simplicity (per requirements).
export const API_BASE = "http://localhost:8000";

export async function fetchDashboard(deviceId?: string): Promise<Dashboard> {
  const url = deviceId ? `${API_BASE}/dashboard?device_id=${encodeURIComponent(deviceId)}&limit=80` : `${API_BASE}/dashboard`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Dashboard error: ${res.status}`);
  return (await res.json()) as Dashboard;
}

export async function fetchAlerts(deviceId?: string, limit = 50): Promise<Alert[]> {
  const params = new URLSearchParams();
  params.set("limit", String(limit));
  if (deviceId) params.set("device_id", deviceId);
  const res = await fetch(`${API_BASE}/alerts?${params.toString()}`);
  if (!res.ok) throw new Error(`Alerts error: ${res.status}`);
  return (await res.json()) as Alert[];
}

export async function fetchPrediction(deviceId: string): Promise<Prediction> {
  const res = await fetch(`${API_BASE}/prediction/${encodeURIComponent(deviceId)}`);
  if (!res.ok) throw new Error(`Prediction error: ${res.status}`);
  return (await res.json()) as Prediction;
}

export async function fetchModelInfo(): Promise<ModelInfo> {
  const res = await fetch(`${API_BASE}/model-info`);
  if (!res.ok) throw new Error(`Model info error: ${res.status}`);
  return (await res.json()) as ModelInfo;
}

