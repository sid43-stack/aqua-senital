import argparse
import os
import random
import time
from dataclasses import dataclass
from datetime import datetime, timezone

import requests


def _utc_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def clamp(v: float, lo: float, hi: float) -> float:
    return max(lo, min(hi, v))


def _subscore_range(value: float | None, ok_min: float, ok_max: float, soft_min: float, soft_max: float) -> float:
    if value is None:
        return 50.0
    if ok_min <= value <= ok_max:
        return 100.0
    if value < ok_min:
        if value <= soft_min:
            return 0.0
        return 100.0 * (value - soft_min) / (ok_min - soft_min)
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
    ph_score = _subscore_range(ph, ok_min=6.5, ok_max=8.5, soft_min=4.0, soft_max=10.5)
    turb_score = _subscore_range(turbidity_ntu, ok_min=0.0, ok_max=5.0, soft_min=0.0, soft_max=50.0)
    tds_score = _subscore_range(tds_ppm, ok_min=0.0, ok_max=500.0, soft_min=0.0, soft_max=2000.0)
    temp_score = _subscore_range(temperature_c, ok_min=5.0, ok_max=30.0, soft_min=0.0, soft_max=45.0)
    score = 0.35 * ph_score + 0.30 * turb_score + 0.25 * tds_score + 0.10 * temp_score
    return round(clamp(score, 0.0, 100.0), 2)


def status_from_score(score: float) -> str:
    if score >= 80:
        return "✅ SAFE"
    if score >= 55:
        return "🟡 CAUTION"
    return "⚠️ ALERT"


@dataclass
class NodeProfile:
    node_id: str
    baseline_ph: float
    baseline_turbidity_ntu: float
    baseline_tds_ppm: float
    baseline_temperature_c: float


def sample_normal(profile: NodeProfile) -> dict:
    # Slight noise around the baseline for a "live" feel.
    ph = random.gauss(profile.baseline_ph, 0.05)
    turb = max(0.0, random.gauss(profile.baseline_turbidity_ntu, 0.35))
    tds = max(0.0, random.gauss(profile.baseline_tds_ppm, 18.0))
    temp = random.gauss(profile.baseline_temperature_c, 0.25)
    return {
        "ph": round(ph, 2),
        "turbidity_ntu": round(turb, 2),
        "tds_ppm": int(round(tds)),
        "temperature_c": round(temp, 1),
    }


def apply_contamination_spike(readings: dict) -> dict:
    # Push multiple values out of range to make alerts + charts visually obvious.
    out = dict(readings)
    out["turbidity_ntu"] = round(max(out.get("turbidity_ntu", 0.0), random.uniform(12.0, 28.0)), 2)
    out["tds_ppm"] = int(max(out.get("tds_ppm", 0), random.uniform(750, 1400)))
    out["ph"] = round(random.choice([random.uniform(5.0, 6.0), random.uniform(9.2, 10.2)]), 2)
    return out


def clear_screen():
    os.system("cls" if os.name == "nt" else "clear")


def render_table(rows: list[dict], *, api_url: str, next_spike_in_s: float, spiking_node: str | None):
    clear_screen()
    print("AquaSentinel — Multi-node sensor simulator")
    print(f"POST → {api_url}")
    spike_line = f"Next random contamination spike in ~{int(next_spike_in_s)}s"
    if spiking_node:
        spike_line += f" | Active spike: {spiking_node}"
    print(spike_line)
    print()

    header = f"{'NODE':<15} {'pH':>5} {'TURBIDITY':>10} {'TDS':>6} {'TEMP':>6} {'SCORE':>7}  {'STATUS'}"
    print(header)
    print("-" * len(header))
    for r in rows:
        print(
            f"{r['node_id']:<15} "
            f"{r['ph']:>5.2f} "
            f"{r['turbidity_ntu']:>10.2f} "
            f"{r['tds_ppm']:>6d} "
            f"{r['temperature_c']:>6.1f} "
            f"{r['score']:>7.0f}  "
            f"{r['status']}"
        )


def main() -> int:
    parser = argparse.ArgumentParser(description="Send simulated multi-node sensor data to the AquaSentinel backend.")
    parser.add_argument(
        "--url",
        default="http://localhost:8000/sensor-data",
        help="Endpoint to POST JSON sensor data to.",
    )
    parser.add_argument("--interval-seconds", type=float, default=3.0, help="Seconds between readings per node.")
    parser.add_argument(
        "--spike-every-seconds",
        type=float,
        default=45.0,
        help="Seconds between random contamination spikes (random node).",
    )
    parser.add_argument(
        "--spike-duration-seconds",
        type=float,
        default=12.0,
        help="How long a spike stays active on the chosen node.",
    )
    parser.add_argument("--timeout-seconds", type=float, default=5.0, help="HTTP request timeout (seconds).")
    args = parser.parse_args()

    nodes = [
        NodeProfile("node-river", baseline_ph=7.20, baseline_turbidity_ntu=2.10, baseline_tds_ppm=320, baseline_temperature_c=21.5),
        NodeProfile("node-tap", baseline_ph=7.40, baseline_turbidity_ntu=1.80, baseline_tds_ppm=310, baseline_temperature_c=22.0),
        NodeProfile(
            "node-industrial",
            baseline_ph=7.00,
            baseline_turbidity_ntu=3.50,
            baseline_tds_ppm=420,
            baseline_temperature_c=28.0,
        ),
    ]

    next_spike_at = time.monotonic() + args.spike_every_seconds
    spike_active_until: dict[str, float] = {n.node_id: 0.0 for n in nodes}
    current_spike_node: str | None = None

    last_rows: dict[str, dict] = {}

    try:
        while True:
            now = time.monotonic()

            # Trigger a random spike periodically.
            if now >= next_spike_at:
                chosen = random.choice(nodes).node_id
                spike_active_until[chosen] = now + args.spike_duration_seconds
                current_spike_node = chosen
                next_spike_at = now + args.spike_every_seconds

            # If no node is currently spiking, clear the banner.
            if current_spike_node and now >= spike_active_until.get(current_spike_node, 0.0):
                current_spike_node = None

            # Send one reading per node each tick.
            for node in nodes:
                readings = sample_normal(node)
                is_spike = now < spike_active_until[node.node_id]
                if is_spike:
                    readings = apply_contamination_spike(readings)

                payload = {
                    "device_id": node.node_id,
                    "timestamp": _utc_iso(),
                    **readings,
                }

                try:
                    requests.post(args.url, json=payload, timeout=args.timeout_seconds)
                except requests.RequestException:
                    # Keep demo going; the table will still render locally.
                    pass

                score = compute_water_safety_score(
                    ph=readings["ph"],
                    turbidity_ntu=readings["turbidity_ntu"],
                    tds_ppm=readings["tds_ppm"],
                    temperature_c=readings["temperature_c"],
                )
                last_rows[node.node_id] = {
                    "node_id": node.node_id,
                    **readings,
                    "score": score,
                    "status": status_from_score(score),
                }

            rows = [last_rows[n.node_id] for n in nodes if n.node_id in last_rows]
            render_table(
                rows,
                api_url=args.url,
                next_spike_in_s=max(0.0, next_spike_at - time.monotonic()),
                spiking_node=current_spike_node,
            )

            time.sleep(args.interval_seconds)
    except KeyboardInterrupt:
        print("\nStopped.")
        return 0


if __name__ == "__main__":
    raise SystemExit(main())

