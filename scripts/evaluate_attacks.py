"""Evaluate every attack 20 times from a fresh state and generate docs/EVALUATION.md."""

from __future__ import annotations

import statistics
import tempfile
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from fastapi.testclient import TestClient

from attacks.app import create_attacks_app
from attacks.config import AttackSettings
from scripts.registrar import enroll_key, load_or_create_registrar_keypair
from services.departments.app import create_departments_app
from services.departments.config import DepartmentSettings
from services.log.app import create_log_app
from services.log.config import LogSettings
from services.monitor.app import create_monitor_app
from services.monitor.config import MonitorSettings
from services.witness.app import create_witness_app
from services.witness.config import WitnessSettings

ITERATIONS = 20


class _Clock:
    def __init__(self) -> None:
        self.t = datetime(2026, 12, 17, 10, 0, 0, tzinfo=timezone.utc)

    def __call__(self) -> datetime:
        val = self.t
        self.t += timedelta(seconds=1)
        return val


def _fresh_stack(tmp_dir: Path) -> dict[str, Any]:
    import os

    os.environ["DEMO_MODE"] = "true"
    os.environ["DEMO_TOKEN"] = "eval-demo-token"

    keys_dir = str(tmp_dir / "keys")
    reg_keys_dir = str(tmp_dir / "registrar_keys")
    reg_priv, reg_pub = load_or_create_registrar_keypair(Path(reg_keys_dir), pub_out_dir=Path(keys_dir))
    clock = _Clock()
    log_db = f"sqlite:///{tmp_dir / 'log.db'}"
    dept_db = f"sqlite:///{tmp_dir / 'dept.db'}"
    mon_db = f"sqlite:///{tmp_dir / 'monitor.db'}"

    log_app = create_log_app(
        LogSettings(
            database_url=log_db,
            keys_dir=keys_dir,
            registrar_pubkey_hex=reg_pub.hex(),
            checkpoint_every=1,
        ),
        clock=clock,
    )
    log_client = TestClient(log_app)

    dept_app = create_departments_app(
        DepartmentSettings(
            database_url=dept_db,
            keys_dir=keys_dir,
            log_url="http://testserver",
            audit_token="eval-audit-token",
        ),
        log_client=log_client,
        clock=clock,
        enrol_on_startup=False,
    )
    dept_client = TestClient(dept_app)
    dept_client.__enter__()

    # Enrol department keys via registrar (indices 0, 1, 2)
    for dept, (kid, _priv, pub) in dept_app.state.service._keys.items():
        enroll_key(
            log_client,
            registrar_key_id="registrar-1",
            registrar_priv=reg_priv,
            dept=dept,
            target_key_id=kid,
            target_pub=pub,
        )

    log_pub_hex = log_app.state.service.log_pub.hex()
    w1_app = create_witness_app(
        WitnessSettings(
            witness_id="w1",
            database_url=f"sqlite:///{tmp_dir / 'w1.db'}",
            keys_dir=keys_dir,
            log_url="http://testserver",
            witness_token="eval-wit-token",
            log_pubkey_hex=log_pub_hex,
            poll_interval=0,
        ),
        log_client=log_client,
        clock=clock,
        enable_background_poll=False,
    )
    w2_app = create_witness_app(
        WitnessSettings(
            witness_id="w2",
            database_url=f"sqlite:///{tmp_dir / 'w2.db'}",
            keys_dir=keys_dir,
            log_url="http://testserver",
            witness_token="eval-wit-token",
            log_pubkey_hex=log_pub_hex,
            poll_interval=0,
        ),
        log_client=log_client,
        clock=clock,
        enable_background_poll=False,
    )
    witness_clients = {"w1": TestClient(w1_app), "w2": TestClient(w2_app)}
    witness_pubkeys = {
        "w1": w1_app.state.service.pub.hex(),
        "w2": w2_app.state.service.pub.hex(),
    }

    mon_app = create_monitor_app(
        MonitorSettings(
            database_url=mon_db,
            log_url="http://testserver",
            dept_url="http://testserver",
            audit_token="eval-audit-token",
            monitor_token="eval-mon-token",
            log_pubkey_hex=log_pub_hex,
            registrar_pubkey_hex=reg_pub.hex(),
            poll_interval=0,
            witness_pubkeys=witness_pubkeys,
        ),
        log_client=log_client,
        dept_client=dept_client,
        witness_clients=witness_clients,
        clock=clock,
        enable_background_poll=False,
    )
    mon_client = TestClient(mon_app)

    atk_app = create_attacks_app(
        AttackSettings(
            demo_mode=True,
            demo_token="eval-demo-token",
            log_database_url=log_db,
            dept_database_url=dept_db,
            monitor_database_url=mon_db,
            keys_dir=keys_dir,
            log_url="http://testserver",
            dept_url="http://testserver",
            monitor_url="http://testserver",
            audit_token="eval-audit-token",
            monitor_token="eval-mon-token",
            registrar_keys_dir=reg_keys_dir,
            witness_token="eval-wit-token",
        ),
        log_client=log_client,
        dept_client=dept_client,
        monitor_client=mon_client,
        witness_clients=witness_clients,
    )
    atk_client = TestClient(atk_app)
    return {"dept": dept_client, "mon": mon_client, "atk": atk_client}


def run_evaluation(iterations: int = ITERATIONS) -> list[dict[str, Any]]:
    mon_hdr = {"Authorization": "Bearer eval-mon-token"}
    demo_hdr = {"Authorization": "Bearer eval-demo-token"}

    scenarios: list[tuple[str, set[str]]] = [
        ("clean-run (issue + correct + revoke)", set()),
        ("tamper", {"RECORD_TAMPERED"}),
        ("delete", {"RECORD_DELETED"}),
        ("rollback", {"RECORD_TAMPERED"}),
        ("backdate", {"BACKDATED"}),
        ("log-rewrite", {"CONSISTENCY_FAIL", "LOG_ENTRY_CHANGED"}),
        ("log-shrink", {"LOG_SHRANK"}),
        ("split-view (witness-based)", {"SPLIT_VIEW"}),
        ("split-view (direct /monitor/heads/compare)", {"SPLIT_VIEW"}),
        ("forge-issuer (blocked)", set()),
        ("forge-issuer (colluding-log)", {"BAD_ISSUER_SIGNATURE"}),
    ]

    results: list[dict[str, Any]] = []
    for name, expected in scenarios:
        detected = 0
        missed = 0
        false_positives = 0
        timings_ms: list[float] = []

        for _ in range(iterations):
            with tempfile.TemporaryDirectory() as td:
                s = _fresh_stack(Path(td))
                p1 = s["dept"].post("/departments/revenue/records", json={"holder": "Eval", "amt": 100}).json()
                p2 = s["dept"].post("/departments/land/records", json={"parcel": "E-1", "area": 50}).json()
                ref1 = p1["entry"]["ref"]
                ref2 = p2["entry"]["ref"]
                if name == "rollback":
                    s["dept"].post(f"/departments/land/records/{ref2}/correct", json={"parcel": "E-1", "area": 75})
                s["mon"].post("/monitor/poll", headers=mon_hdr)

                t0 = time.perf_counter()
                if name.startswith("clean-run"):
                    s["dept"].post(f"/departments/revenue/records/{ref1}/correct", json={"holder": "Eval", "amt": 150})
                    s["dept"].post(f"/departments/land/records/{ref2}/revoke", json={"reason": "closed"})
                    s["mon"].post("/monitor/poll", headers=mon_hdr)
                elif name == "tamper":
                    s["atk"].post("/attacks/tamper", json={"dept": "revenue", "ref": ref1}, headers=demo_hdr)
                    s["mon"].post("/monitor/poll", headers=mon_hdr)
                elif name == "delete":
                    s["atk"].post("/attacks/delete", json={"dept": "revenue", "ref": ref1}, headers=demo_hdr)
                    s["mon"].post("/monitor/poll", headers=mon_hdr)
                elif name == "rollback":
                    s["atk"].post("/attacks/rollback", json={"dept": "land", "ref": ref2}, headers=demo_hdr)
                    s["mon"].post("/monitor/poll", headers=mon_hdr)
                elif name == "backdate":
                    s["atk"].post("/attacks/backdate", json={"dept": "revenue"}, headers=demo_hdr)
                    s["mon"].post("/monitor/poll", headers=mon_hdr)
                elif name == "log-rewrite":
                    s["atk"].post("/attacks/log-rewrite", json={"index": 3}, headers=demo_hdr)
                    s["mon"].post("/monitor/poll", headers=mon_hdr)
                elif name == "log-shrink":
                    s["atk"].post("/attacks/log-shrink", json={"count": 1}, headers=demo_hdr)
                    s["mon"].post("/monitor/poll", headers=mon_hdr)
                elif name == "split-view (witness-based)":
                    s["atk"].post("/attacks/split-view", json={"mode": "witness"}, headers=demo_hdr)
                    s["mon"].post("/monitor/poll", headers=mon_hdr)
                elif name == "split-view (direct /monitor/heads/compare)":
                    s["atk"].post("/attacks/split-view", json={"mode": "direct"}, headers=demo_hdr)
                    s["mon"].post("/monitor/poll", headers=mon_hdr)
                elif name == "forge-issuer (blocked)":
                    s["atk"].post("/attacks/forge-issuer", json={"mode": "blocked"}, headers=demo_hdr)
                    s["mon"].post("/monitor/poll", headers=mon_hdr)
                elif name == "forge-issuer (colluding-log)":
                    s["atk"].post("/attacks/forge-issuer", json={"mode": "colluding-log"}, headers=demo_hdr)
                    s["mon"].post("/monitor/poll", headers=mon_hdr)
                elapsed_ms = (time.perf_counter() - t0) * 1000.0
                timings_ms.append(elapsed_ms)

                alerts = s["mon"].get("/monitor/alerts").json()["alerts"]
                observed = {a["kind"] for a in alerts}
                if observed == expected:
                    detected += 1
                else:
                    if not expected.issubset(observed):
                        missed += 1
                    extra = observed - expected
                    false_positives += len(extra)

                s["dept"].__exit__(None, None, None)

        results.append(
            {
                "scenario": name,
                "runs": iterations,
                "detected": detected,
                "missed": missed,
                "false_positives": false_positives,
                "median_ms": round(statistics.median(timings_ms), 2),
            }
        )

    # Compromised-key lifecycle scenario: 4 separate outcomes over 20 runs
    ck_pre_accepted = 0
    ck_suspect = 0
    ck_post_rejected = 0
    ck_colluding_alerted = 0
    ck_fp = 0
    ck_timings: list[float] = []
    for _ in range(iterations):
        with tempfile.TemporaryDirectory() as td:
            s = _fresh_stack(Path(td))
            s["dept"].post("/departments/revenue/records", json={"holder": "Eval", "amt": 100})
            s["mon"].post("/monitor/poll", headers=mon_hdr)

            t0 = time.perf_counter()
            atk_r = s["atk"].post("/attacks/compromised-key", json={"dept": "revenue"}, headers=demo_hdr).json()
            s["mon"].post("/monitor/poll", headers=mon_hdr)
            ck_timings.append((time.perf_counter() - t0) * 1000.0)

            outcomes = atk_r["outcomes"]
            if outcomes["accepted_before_revocation"]:
                ck_pre_accepted += 1
            if outcomes["suspect_window_flagged"]:
                ck_suspect += 1
            if outcomes["post_revocation_rejected"]:
                ck_post_rejected += 1

            alerts = s["mon"].get("/monitor/alerts").json()["alerts"]
            reasons = {a["details"].get("reason") for a in alerts if a["kind"] == "BAD_ISSUER_SIGNATURE"}
            if "signed after revocation" in reasons:
                ck_colluding_alerted += 1
            extra_kinds = {a["kind"] for a in alerts} - {"BAD_ISSUER_SIGNATURE"}
            ck_fp += len(extra_kinds)
            s["dept"].__exit__(None, None, None)

    ck_med = round(statistics.median(ck_timings), 2)
    results.extend(
        [
            {
                "scenario": "compromised-key: accepted before revocation (expected limitation)",
                "runs": iterations,
                "detected": f"n/a ({ck_pre_accepted}/{iterations} accepted)",
                "missed": "n/a",
                "false_positives": 0,
                "median_ms": ck_med,
            },
            {
                "scenario": "compromised-key: suspect_window flagged",
                "runs": iterations,
                "detected": ck_suspect,
                "missed": iterations - ck_suspect,
                "false_positives": 0,
                "median_ms": ck_med,
            },
            {
                "scenario": "compromised-key: post-revocation forgery rejected",
                "runs": iterations,
                "detected": ck_post_rejected,
                "missed": iterations - ck_post_rejected,
                "false_positives": 0,
                "median_ms": ck_med,
            },
            {
                "scenario": "compromised-key: colluding-log forgery alerted",
                "runs": iterations,
                "detected": ck_colluding_alerted,
                "missed": iterations - ck_colluding_alerted,
                "false_positives": ck_fp,
                "median_ms": ck_med,
            },
        ]
    )
    return results


def write_evaluation_md(results: list[dict[str, Any]], out_path: Path) -> None:
    lines = [
        "# Pramansetu Attack Detection Evaluation",
        "",
        f"Generated by `scripts/evaluate_attacks.py` ({ITERATIONS} fresh runs per scenario, in-process ASGI + SQLite).",
        "",
        "| Scenario | Runs | Detected | Missed | False Positives | Median Time-to-Detect (ms) |",
        "| --- | ---: | ---: | ---: | ---: | ---: |",
    ]
    for r in results:
        lines.append(
            f"| {r['scenario']} | {r['runs']} | {r['detected']} | {r['missed']} | {r['false_positives']} | {r['median_ms']:.2f} |"
        )
    lines.append("")
    out_path.write_text("\n".join(lines), encoding="utf-8")


def main() -> int:
    results = run_evaluation(ITERATIONS)
    out_path = Path(__file__).resolve().parents[1] / "docs" / "EVALUATION.md"
    write_evaluation_md(results, out_path)
    print(out_path.read_text(encoding="utf-8"))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
