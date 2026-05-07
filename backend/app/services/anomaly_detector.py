import os
import joblib
import numpy as np
from datetime import datetime

# Path resolution to find the stored ML models
BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODELS_DIR = os.path.join(BASE_DIR, 'ml', 'models')

# Load models on startup 
try:
    anomaly_model = joblib.load(os.path.join(MODELS_DIR, 'anomaly_model.pkl'))
    classifier = joblib.load(os.path.join(MODELS_DIR, 'classifier_model.pkl'))
    scaler = joblib.load(os.path.join(MODELS_DIR, 'scaler.pkl'))
    MODELS_LOADED = True
    print("✅ ML models loaded successfully")
except Exception as e:
    print(f"❌ Model loading failed: {e}")
    MODELS_LOADED = False
    anomaly_model, classifier, scaler = None, None, None

def run_anomaly_detector(ph: float, turbidity_ntu: float, tds_ppm: float, temperature_c: float) -> dict:
    if not MODELS_LOADED or not anomaly_model or not classifier or not scaler:
        # Fallback if models are not loaded
        return {
            "safety_score": 75,
            "is_contaminated": False,
            "contamination_probability": 0.0,
            "contamination_type": "Unknown",
            "model_confidence": "LOW",
            "alert_reason": None
        }

    try:
        # Step 1: Scale input using loaded scaler
        features = scaler.transform([[ph, turbidity_ntu, tds_ppm, temperature_c]])

        # Step 2: Isolation Forest prediction
        if_score = anomaly_model.decision_function(features)[0]
        if_prediction = anomaly_model.predict(features)[0]

        # Step 3: Random Forest prediction  
        rf_prediction = classifier.predict(features)[0]
        rf_probability = classifier.predict_proba(features)[0]
        contamination_probability = rf_probability[1] * 100

        # Step 4: Combine both models
        is_contaminated = (if_prediction == -1) or (rf_prediction == 1)

        # Step 5: Calculate safety score
        base_score = 100
        score = max(0, int(base_score - contamination_probability))
        if ph < 6.0 or ph > 9.5: score = min(score, 20)
        if turbidity_ntu > 10: score = min(score, 15)
        if tds_ppm > 800: score = min(score, 25)

        # Step 6: Identify contamination type
        contamination_type = "Unknown Anomaly"
        if ph < 6.5 and turbidity_ntu > 8:
            contamination_type = "Industrial Discharge"
        elif ph > 8.8 and temperature_c > 27:
            contamination_type = "Biological Contamination"
        elif turbidity_ntu > 10 and tds_ppm > 550:
            contamination_type = "Sediment Runoff"

        reason = f"{contamination_type} detected with {contamination_probability:.1f}% probability"

        return {
            "safety_score": score,
            "is_contaminated": bool(is_contaminated),
            "contamination_probability": round(float(contamination_probability), 1),
            "contamination_type": contamination_type if is_contaminated else None,
            "isolation_forest_score": round(float(if_score), 4),
            "model_confidence": "HIGH" if rf_probability.max() > 0.85 
                                else "MEDIUM" if rf_probability.max() > 0.65 
                                else "LOW",
            "alert_reason": reason if is_contaminated else None
        }
    except Exception as e:
        print(f"❌ Anomaly detection error: {e}")
        return {
            "safety_score": 70,
            "is_contaminated": False,
            "contamination_probability": 0.0,
            "contamination_type": "Unknown", 
            "model_confidence": "LOW",
            "alert_reason": str(e)
        }


def _get_minutes(ts) -> float:
    if isinstance(ts, (int, float)):
        # Handle ms vs s timestamp
        if ts > 1e11:
            ts = ts / 1000.0
        return ts / 60.0
    if isinstance(ts, str):
        try:
            return datetime.fromisoformat(ts.replace("Z", "+00:00")).timestamp() / 60.0
        except Exception:
            pass
    if hasattr(ts, 'timestamp'):
        return ts.timestamp() / 60.0
    return 0.0


def predict_trend(readings: list[dict]) -> dict:
    if len(readings) < 2:
        return {
            "ph_trend": "stable",
            "turbidity_trend": "stable",
            "tds_trend": "stable",
            "temperature_trend": "stable",
            "risk_level": "LOW",
            "estimated_breach_minutes": None,
            "prediction_message": "Not enough data for prediction."
        }

    phs = [float(r.get('ph', r.get('ph_value', 7.2))) for r in readings]
    turbs = [float(r.get('turbidity', r.get('turbidity_ntu', 1.0))) for r in readings]
    tdss = [float(r.get('tds', r.get('tds_ppm', 200.0))) for r in readings]
    temps = [float(r.get('temperature', r.get('temperature_c', 20.0))) for r in readings]

    # Handle timing to compute per-minute rates
    has_ts = all('timestamp' in r for r in readings)
    if has_ts:
        mins = [_get_minutes(r['timestamp']) for r in readings]
        t0 = mins[0]
        x = np.array([m - t0 for m in mins])
        # fallback if all timestamps evaluate to same minute
        if np.all(x == 0):
            x = np.arange(len(readings))
    else:
        x = np.arange(len(readings))

    ph_slope = np.polyfit(x, phs, 1)[0]
    turb_slope = np.polyfit(x, turbs, 1)[0]
    tds_slope = np.polyfit(x, tdss, 1)[0]
    temp_slope = np.polyfit(x, temps, 1)[0]

    def get_trend_str(slope, threshold):
        if slope > threshold: return "rising"
        if slope < -threshold: return "falling"
        return "stable"

    ph_trend = get_trend_str(ph_slope, 0.01)
    turb_trend = get_trend_str(turb_slope, 0.05)
    tds_trend = get_trend_str(tds_slope, 1.0)
    temp_trend = get_trend_str(temp_slope, 0.05)

    turb_limit = 4.0
    tds_limit = 500.0

    estimated_breach_minutes = None
    prediction_message = "All parameters are currently stable."
    risk_level = "LOW"

    if turb_trend == "rising" and turb_slope > 0:
        current_turb = turbs[-1]
        if current_turb < turb_limit:
            remaining_mins = (turb_limit - current_turb) / turb_slope
            estimated_breach_minutes = int(remaining_mins)
            prediction_message = f"Turbidity rising steadily. Projected to exceed {turb_limit} NTU in approximately {estimated_breach_minutes} minutes. Recommend investigation of upstream sources."
            risk_level = "ELEVATED"
    elif tds_trend == "rising" and tds_slope > 0:
        current_tds = tdss[-1]
        if current_tds < tds_limit:
            remaining_mins = (tds_limit - current_tds) / tds_slope
            estimated_breach_minutes = int(remaining_mins)
            prediction_message = f"TDS rising steadily. Projected to exceed {tds_limit} ppm in approximately {estimated_breach_minutes} minutes. Monitor closely."
            risk_level = "ELEVATED"

    # Bump risk level if breach is imminent
    if estimated_breach_minutes is not None:
        if estimated_breach_minutes < 30:
            risk_level = "CRITICAL"
        elif estimated_breach_minutes < 60:
            risk_level = "HIGH"

    return {
        "ph_trend": ph_trend,
        "turbidity_trend": turb_trend,
        "tds_trend": tds_trend,
        "temperature_trend": temp_trend,
        "risk_level": risk_level,
        "estimated_breach_minutes": estimated_breach_minutes,
        "prediction_message": prediction_message
    }
