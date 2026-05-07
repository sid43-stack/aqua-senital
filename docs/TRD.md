# Technical Requirements Document (TRD)
## AquaSentinel — AI-Powered IoT Water Quality Monitoring System

**Version:** 1.0  
**Date:** March 2026  
**Status:** Draft  

---

## 1. System Architecture Overview

```
[ESP32 Sensor Nodes]
        |
        | HTTP POST (JSON) every 5s
        v
[FastAPI Backend]  ←→  [SQLite Database]
        |
        | Calls anomaly_detector.py
        v
[AI Detection Module]
        |
        | Returns safety_score + is_contaminated
        v
[React Dashboard]  ←  GET /dashboard every 5s
```

---

## 2. Technology Stack

| Layer | Technology | Reason |
|-------|-----------|--------|
| IoT Firmware | ESP32 + Arduino C++ / Python simulator | Low cost, WiFi built-in |
| Backend Framework | FastAPI (Python) | Fast, async, auto docs |
| Database | SQLite | Zero setup, portable |
| AI / ML | scikit-learn (Isolation Forest) | Lightweight anomaly detection |
| Frontend | React + Tailwind CSS | Fast UI development |
| Charts | Recharts | React-native charting |
| Simulation | Python (requests library) | Hardware-free demo |

---

## 3. Backend Specification

### 3.1 Tech: FastAPI + Python 3.10+

### 3.2 File Structure

```
backend/
├── main.py               # FastAPI app + endpoints
├── models.py             # SQLAlchemy DB models
├── database.py           # DB connection + session
├── anomaly_detector.py   # AI detection module
└── requirements.txt
```

### 3.3 API Endpoints

#### POST /sensor-data
Receives sensor readings from ESP32 or simulator.

**Request Body:**
```json
{
  "sensor_id": "node-01",
  "ph": 7.2,
  "turbidity": 2.1,
  "tds": 320,
  "temperature": 21.5
}
```

**Response:**
```json
{
  "status": "ok",
  "safety_score": 87,
  "is_contaminated": false,
  "alert": null
}
```

---

#### GET /dashboard
Returns the latest reading from each sensor node.

**Response:**
```json
{
  "latest_readings": [
    {
      "sensor_id": "node-01",
      "ph": 7.2,
      "turbidity": 2.1,
      "tds": 320,
      "temperature": 21.5,
      "safety_score": 87,
      "timestamp": "2026-03-13T10:22:00"
    }
  ]
}
```

---

#### GET /alerts
Returns recent contamination alerts.

**Response:**
```json
{
  "alerts": [
    {
      "id": 1,
      "sensor_id": "node-01",
      "parameter": "turbidity",
      "value": 15.3,
      "threshold": 4.0,
      "severity": "HIGH",
      "timestamp": "2026-03-13T10:15:00"
    }
  ]
}
```

---

#### GET /history/{sensor_id}
Returns last 50 readings for a sensor (for chart display).

---

### 3.4 Database Schema

#### Table: sensor_readings
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PK | Auto increment |
| sensor_id | TEXT | Identifier of sensor node |
| ph | FLOAT | pH value |
| turbidity | FLOAT | NTU value |
| tds | FLOAT | ppm value |
| temperature | FLOAT | Celsius |
| safety_score | INTEGER | 0–100 |
| is_contaminated | BOOLEAN | AI output |
| timestamp | DATETIME | Auto set |

#### Table: alerts
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER PK | Auto increment |
| sensor_id | TEXT | Source sensor |
| parameter | TEXT | Breached parameter |
| value | FLOAT | Actual reading |
| threshold | FLOAT | Safe limit |
| severity | TEXT | LOW / MEDIUM / HIGH |
| timestamp | DATETIME | Auto set |

---

### 3.5 requirements.txt
```
fastapi
uvicorn
sqlalchemy
scikit-learn
numpy
requests
```

---

## 4. AI Detection Module Specification

### File: `anomaly_detector.py`

### 4.1 Logic Flow

```
Input: ph, turbidity, tds, temperature
       |
       v
Step 1: Threshold Rule Check
  - Any value out of safe range? → flag parameter
       |
       v
Step 2: Isolation Forest Score
  - Trained on synthetic normal data
  - Returns anomaly score
       |
       v
Step 3: Combine scores → safety_score (0-100)
       |
       v
Output: safety_score, is_contaminated, alert_reason
```

### 4.2 Threshold Rules

```python
SAFE_RANGES = {
    "ph": (6.5, 8.5),
    "turbidity": (0, 4),       # NTU
    "tds": (0, 500),           # ppm
    "temperature": (10, 25)    # Celsius
}
```

### 4.3 Safety Score Formula

```
score = 100
For each parameter out of range:
    score -= penalty based on how far out of range

Final score clamped to 0–100
is_contaminated = True if score < 50
```

---

## 5. Frontend Specification

### 5.1 Tech: React + Tailwind CSS

### 5.2 File Structure

```
frontend/
├── src/
│   ├── App.jsx
│   ├── components/
│   │   ├── SafetyGauge.jsx      # Big score display
│   │   ├── SensorCards.jsx      # pH / turbidity / TDS / temp
│   │   ├── AlertBanner.jsx      # Red alert bar
│   │   └── HistoryChart.jsx     # Line chart (Recharts)
│   └── index.css
├── package.json
└── vite.config.js
```

### 5.3 Data Refresh Strategy
- `useEffect` with `setInterval` every 5000ms
- Calls `GET /dashboard` and `GET /alerts`
- No page reload needed — React state update triggers re-render

### 5.4 Key UI States

| State | Display |
|-------|---------|
| score > 80 | Green gauge, "Safe" label |
| score 50–80 | Yellow gauge, "Caution" label |
| score < 50 | Red gauge, Alert banner shown |

---

## 6. IoT Simulator Specification

### File: `iot/simulate_sensors.py`

### 6.1 Behavior
- Sends POST to `http://localhost:8000/sensor-data` every 3 seconds
- Normal readings 90% of the time
- Contamination spike every ~30 seconds (turbidity: 15 NTU, TDS: 800 ppm, pH: 5.1)
- Prints each reading to terminal

### 6.2 Sample Output
```
[NORMAL]   pH=7.2  turbidity=2.1  TDS=320  temp=21.5  → score: 89
[NORMAL]   pH=7.4  turbidity=1.8  TDS=310  temp=22.0  → score: 92
[SPIKE!]   pH=5.1  turbidity=15.3 TDS=810  temp=28.0  → score: 12 ⚠ ALERT
```

---

## 7. Security Considerations (v1.0 — Hackathon Scope)

- No authentication required for v1.0
- CORS enabled for localhost only
- Input validation on all API endpoints (FastAPI handles via Pydantic)
- No sensitive data stored

---

## 8. Running the System Locally

### Step 1 — Start Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Step 2 — Start Frontend
```bash
cd frontend
npm install
npm run dev
```

### Step 3 — Run Simulator
```bash
cd iot
python simulate_sensors.py
```

### Step 4 — Open Dashboard
```
http://localhost:5173
```

---

## 9. Future Technical Improvements

| Improvement | Technology |
|-------------|------------|
| Replace SQLite with PostgreSQL | PostgreSQL + Docker |
| Add WebSocket for push alerts | FastAPI WebSocket |
| Deploy to cloud | AWS / GCP / Railway |
| MQTT protocol for IoT | MQTT broker (Mosquitto) |
| Real ML model training | Time-series dataset + LSTM |
| Multi-node map view | Leaflet.js |