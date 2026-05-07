# AquaSentinel

**AquaSentinel** is an AI-powered IoT water quality monitoring system that detects and predicts water contamination using sensor data.

## Repo structure

- `backend/`: FastAPI + PostgreSQL ingestion + scoring + alerts
- `frontend/`: React dashboard (score, charts, alerts)
- `iot/`: ESP32 firmware starter (reads sensors and posts JSON)
- `docs/`: PRD/TRD/architecture docs

## Quickstart (local dev)

### 1) Start PostgreSQL
Run Postgres however you prefer. Create a database named `aquasentinel`.

Example connection string used by the backend:

- `postgresql+psycopg2://postgres:postgres@localhost:5432/aquasentinel`

### 2) Run backend

```bash
cd backend
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Endpoints:
- `POST /sensor-data`
- `GET /alerts`
- `GET /dashboard`

### 3) Run frontend

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open the dashboard at `http://localhost:5173`.

### 4) Flash ESP32
- Open `iot/esp32/AquaSentinel.ino`
- Update WiFi credentials and set `API_BASE` to your computer’s LAN IP (not `localhost`)
- Flash to ESP32

## Notes
- The MVP alerting is **threshold-based** and the safety score is a **heuristic**; both are intentionally modular so you can drop in anomaly detection (Isolation Forest, autoencoders) later.
- For hackathons, the backend auto-creates DB tables on startup (swap to migrations later).

