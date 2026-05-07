from dataclasses import dataclass


@dataclass(frozen=True)
class AlertCandidate:
    severity: str
    type: str
    message: str


def detect_threshold_alerts(*, ph: float | None, turbidity_ntu: float | None, tds_ppm: float | None) -> list[AlertCandidate]:
    alerts: list[AlertCandidate] = []

    if ph is not None and (ph < 6.5 or ph > 8.5):
        sev = "critical" if (ph < 5.5 or ph > 9.5) else "warning"
        alerts.append(AlertCandidate(severity=sev, type="ph", message=f"pH out of safe range: {ph:.2f}"))

    if turbidity_ntu is not None and turbidity_ntu > 5.0:
        sev = "critical" if turbidity_ntu > 25.0 else "warning"
        alerts.append(
            AlertCandidate(severity=sev, type="turbidity", message=f"Turbidity elevated: {turbidity_ntu:.2f} NTU")
        )

    if tds_ppm is not None and tds_ppm > 500.0:
        sev = "critical" if tds_ppm > 1200.0 else "warning"
        alerts.append(AlertCandidate(severity=sev, type="tds", message=f"TDS elevated: {tds_ppm:.0f} ppm"))

    return alerts

