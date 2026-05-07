# 🌊 AquaSentinel: AI-Powered Water Quality Monitoring

**AquaSentinel** is a state-of-the-art IoT solution designed to monitor water quality in real-time. By leveraging Machine Learning (ML) and IoT sensors, it detects contamination early, ensuring safe water access for communities and industrial applications.

---

## 🚀 Project Overview

AquaSentinel provides a full-stack ecosystem for environmental monitoring:
- **IoT Integration:** Real-time data collection from ESP32-based sensor nodes.
- **AI Intelligence:** Advanced anomaly detection (Isolation Forest) and classification (Random Forest) to identify pollutants.
- **Dynamic Dashboard:** A premium, glassmorphic UI built with React and Framer Motion for data visualization and alerting.
- **Automated Alerts:** Instant notifications when water quality parameters (pH, Turbidity, TDS, Temp) deviate from safe levels.

---

## 🛠️ Technology Stack

| Component | Technology |
| :--- | :--- |
| **Frontend** | React, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts |
| **Backend** | FastAPI (Python), SQLAlchemy, PostgreSQL/SQLite |
| **ML Engine** | Scikit-learn (Isolation Forest, Random Forest), NumPy, Pandas |
| **IoT / Firmware** | C++ (ESP32), WiFi-based JSON Ingestion |
| **Design** | Glassmorphism, Dark Mode Optimized |

---

## 📁 Repository Structure

- `backend/`: FastAPI server + ML scoring engine + Alerting logic.
- `frontend/`: Modern React dashboard with real-time polling.
- `iot/`: Firmware for ESP32 and sensor simulation scripts.
- `docs/`: Product Requirements (PRD) and Architecture documents.

---

## ⚡ Quickstart (Local Development)

### 1. Prerequisites
- Python 3.9+
- Node.js 18+
- PostgreSQL (Optional, defaults to SQLite if not provided)

### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` to view the dashboard.

### 4. IoT Simulation (Optional)
If you don't have hardware, run the simulation script:
```bash
cd iot
python simulate_sensors.py
```

---

## 🧠 ML Model Details
The system uses a dual-model approach:
1. **Anomaly Detection:** An Isolation Forest model trained on historical "normal" water data to flag any unusual fluctuations.
2. **Classification:** A Random Forest model to categorize anomalies into specific events like "Industrial Discharge" or "Runoff".

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

*Developed with ❤️ for a safer, cleaner world.*

