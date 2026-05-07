from datetime import datetime

from pydantic import BaseModel, Field


class SensorDataIn(BaseModel):
    """
    Payload from devices.

    Matches the ESP32 JSON keys and keeps names consistent with DB + frontend.
    """

    device_id: str = Field(default="esp32-001", max_length=64)
    ph: float | None = None
    turbidity_ntu: float | None = None
    tds_ppm: float | None = None
    temperature_c: float | None = None


class SensorDataOut(BaseModel):
    id: int
    device_id: str
    ph: float | None = None
    turbidity_ntu: float | None = None
    tds_ppm: float | None = None
    temperature_c: float | None = None
    created_at: datetime


class AlertOut(BaseModel):
    id: int
    device_id: str
    severity: str
    type: str
    message: str
    created_at: datetime


class DashboardOut(BaseModel):
    device_id: str
    water_safety_score: float
    latest: SensorDataOut | None
    recent: list[SensorDataOut]
    alerts: list[AlertOut]
    contamination_detected: bool | None = None


