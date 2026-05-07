from fastapi import APIRouter, Depends
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Alert, SensorData
from app.schemas import DashboardOut
from app.services.scoring import compute_water_safety_score

router = APIRouter(tags=["dashboard"])


@router.get("/dashboard", response_model=DashboardOut)
def get_dashboard(device_id: str = "esp32-001", limit: int = 50, db: Session = Depends(get_db)):
    limit = min(max(limit, 1), 500)

    recent_q = (
        select(SensorData)
        .where(SensorData.device_id == device_id)
        .order_by(desc(SensorData.created_at))
        .limit(limit)
    )
    recent = list(db.execute(recent_q).scalars().all())
    latest = recent[0] if recent else None

    alerts_q = (
        select(Alert).where(Alert.device_id == device_id).order_by(desc(Alert.created_at)).limit(25)
    )
    alerts = list(db.execute(alerts_q).scalars().all())

    score = compute_water_safety_score(
        ph=getattr(latest, "ph", None),
        turbidity_ntu=getattr(latest, "turbidity_ntu", None),
        tds_ppm=getattr(latest, "tds_ppm", None),
        temperature_c=getattr(latest, "temperature_c", None),
    )

    contamination_detected = any(a.severity.lower() == "critical" for a in alerts)

    return {
        "device_id": device_id,
        "water_safety_score": score,
        "latest": latest,
        "recent": list(reversed(recent)),  # oldest -> newest for charting
        "alerts": alerts,
        "contamination_detected": contamination_detected,
    }


