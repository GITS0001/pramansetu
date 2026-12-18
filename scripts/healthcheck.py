"""Check health of all Pramansetu services and print a formatted status table."""

from __future__ import annotations

import os
import sys
import time

import httpx


def check_services() -> int:
    targets = [
        ("log", os.environ.get("LOG_URL", "http://localhost:8001").rstrip("/") + "/health"),
        ("departments", os.environ.get("DEPARTMENTS_URL", "http://localhost:8002").rstrip("/") + "/health"),
        ("monitor", os.environ.get("MONITOR_URL", "http://localhost:8003").rstrip("/") + "/health"),
        ("witness-w1", os.environ.get("WITNESS_W1_URL", "http://localhost:8005").rstrip("/") + "/health"),
        ("witness-w2", os.environ.get("WITNESS_W2_URL", "http://localhost:8006").rstrip("/") + "/health"),
        ("web", os.environ.get("WEB_URL", "http://localhost:3000").rstrip("/") + "/"),
    ]
    if os.environ.get("DEMO_MODE", "").strip().lower() == "true":
        targets.append(
            ("attacks", os.environ.get("ATTACKS_URL", "http://localhost:8004").rstrip("/") + "/health")
        )

    all_ok = True
    print(f"{'Service':<14} | {'Status':<8} | {'Latency':<10} | URL")
    print("-" * 72)
    with httpx.Client(timeout=3.0) as client:
        for name, url in targets:
            t0 = time.perf_counter()
            try:
                r = client.get(url)
                ms = (time.perf_counter() - t0) * 1000.0
                status = f"UP ({r.status_code})" if r.status_code < 400 else f"ERR {r.status_code}"
                if r.status_code >= 400:
                    all_ok = False
            except Exception:
                ms = (time.perf_counter() - t0) * 1000.0
                status = "DOWN"
                all_ok = False
            print(f"{name:<14} | {status:<8} | {ms:>7.1f} ms | {url}")

    return 0 if all_ok else 1


if __name__ == "__main__":
    sys.exit(check_services())
