from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import desc, select
from sqlalchemy.orm import Session
import os
import json

from app.db import get_db
from app.models import Alert, SensorData
from app.schemas import AlertOut, SensorDataIn, SensorDataOut
from app.services.alerting import detect_threshold_alerts
from app.services.anomaly_detector import run_anomaly_detector, predict_trend

router = APIRouter(tags=["sensor-data"])


@router.get("/prediction/{sensor_id}")
def get_prediction(sensor_id: str, db: Session = Depends(get_db)):
    # Fetch last 10 readings for sensor_id
    q = select(SensorData).where(SensorData.device_id == sensor_id).order_by(desc(SensorData.created_at)).limit(10)
    readings_orm = list(db.execute(q).scalars().all())
    
    if not readings_orm:
        raise HTTPException(status_code=404, detail="No readings found for sensor")
        
    readings = []
    # Readings are ordered latest first, we want oldest to newest for trend prediction
    for r in reversed(readings_orm):
        readings.append({
            "ph": r.ph,
            "turbidity": r.turbidity_ntu,
            "tds": r.tds_ppm,
            "temperature": r.temperature_c,
            "timestamp": r.created_at.timestamp() if hasattr(r.created_at, 'timestamp') else r.created_at
        })
    
    return predict_trend(readings)


@router.get("/model-info")
def get_model_info():
    BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    info_path = os.path.join(BASE_DIR, 'ml', 'models', 'model_info.json')
    try:
        with open(info_path, 'r') as f:
            return json.load(f)
    except Exception as e:
        raise HTTPException(status_code=404, detail="Model info not found")

@router.post("/sensor-data", response_model=SensorDataOut)
def post_sensor_data(payload: SensorDataIn, db: Session = Depends(get_db)):
    """
    Ingest a single sensor reading, run threshold + anomaly detectors,
    persist both the reading and any alerts, and return the stored row.
    """
    row = SensorData(
        device_id=payload.device_id,
        ph=payload.ph,
        turbidity_ntu=payload.turbidity_ntu,
        tds_ppm=payload.tds_ppm,
        temperature_c=payload.temperature_c,
    )
    db.add(row)
    db.flush()  # assign id

    # Rule-based alerts
    alert_candidates = list(
        detect_threshold_alerts(
            ph=payload.ph,
            turbidity_ntu=payload.turbidity_ntu,
            tds_ppm=payload.tds_ppm,
        )
    )

    # ML / anomaly-based alerts
    _contaminated, anomaly_alerts = run_anomaly_detector(
        ph=payload.ph,
        turbidity_ntu=payload.turbidity_ntu,
        tds_ppm=payload.tds_ppm,
        temperature_c=payload.temperature_c,
    )
    alert_candidates.extend(anomaly_alerts)

    for cand in alert_candidates:
        db.add(
            Alert(
                device_id=payload.device_id,
                severity=cand.severity,
                type=cand.type,
                message=cand.message,
            )
        )

    db.commit()
    db.refresh(row)
    return row


@router.get("/alerts", response_model=list[AlertOut])
def get_alerts(device_id: str | None = None, limit: int = 50, db: Session = Depends(get_db)):
    q = select(Alert).order_by(desc(Alert.created_at)).limit(min(max(limit, 1), 200))
    if device_id:
        q = q.where(Alert.device_id == device_id)
    return list(db.execute(q).scalars().all())


