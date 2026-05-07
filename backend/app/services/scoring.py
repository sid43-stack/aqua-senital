def clamp(v: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, v))


def _subscore_range(value: float | None, ok_min: float, ok_max: float, soft_min: float, soft_max: float) -> float:
    """
    Returns 0..100 where 100 is ideal (inside ok range), and decays linearly to 0 at soft bounds.
    """
    if value is None:
        return 50.0
    if ok_min <= value <= ok_max:
        return 100.0
    if value < ok_min:
        if value <= soft_min:
            return 0.0
        return 100.0 * (value - soft_min) / (ok_min - soft_min)
    # value > ok_max
    if value >= soft_max:
        return 0.0
    return 100.0 * (soft_max - value) / (soft_max - ok_max)


def compute_water_safety_score(
    *,
    ph: float | None,
    turbidity_ntu: float | None,
    tds_ppm: float | None,
    temperature_c: float | None,
) -> float:
    # Hackathon-friendly heuristic weights (adjustable later).
    ph_score = _subscore_range(ph, ok_min=6.5, ok_max=8.5, soft_min=4.0, soft_max=10.5)
    turb_score = _subscore_range(turbidity_ntu, ok_min=0.0, ok_max=5.0, soft_min=0.0, soft_max=50.0)
    tds_score = _subscore_range(tds_ppm, ok_min=0.0, ok_max=500.0, soft_min=0.0, soft_max=2000.0)
    temp_score = _subscore_range(temperature_c, ok_min=5.0, ok_max=30.0, soft_min=0.0, soft_max=45.0)

    score = 0.35 * ph_score + 0.30 * turb_score + 0.25 * tds_score + 0.10 * temp_score
    return round(clamp(score, 0.0, 100.0), 2)

