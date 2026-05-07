# AquaSentinel — Architecture

## High-level flow
Sensors → ESP32 → FastAPI → PostgreSQL → Analysis (score/alerts/ML) → React Dashboard

## Module breakdown

### IoT (`iot/`)
- Reads raw sensor signals (ADC / digital)
- Converts to engineering units (pH, NTU, ppm, °C)
- Posts JSON to backend periodically

### Backend (`backend/`)
- `app/main.py`: FastAPI app, CORS, startup
- `app/models.py`: SQLAlchemy models (`SensorData`, `Alert`)
- `app/services/`: business logic
  - `scoring.py`: water safety score
  - `alerting.py`: detection rules
- `app/routers/`: HTTP endpoints

### Database
- PostgreSQL stores time-series-ish sensor rows and alert rows.

### Frontend (`frontend/`)
- Polls `GET /dashboard`
- Renders KPI tiles, score card, charts, alerts

## Evolution path
- Replace `create_all` with Alembic migrations.
- Add background workers for ML and alert fanout.
- Support multi-device dashboards + device management.

