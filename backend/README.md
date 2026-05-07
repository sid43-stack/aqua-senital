# AquaSentinel Backend (FastAPI)

## Quickstart

1) Create a virtualenv and install deps:

```bash
pip install -r requirements.txt
```

2) Configure environment:

- Copy `.env.example` to `.env` and update `DATABASE_URL`.

3) Run the API:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## Endpoints

- `POST /sensor-data`
- `GET /alerts`
- `GET /dashboard`

Health check:

- `GET /health`

