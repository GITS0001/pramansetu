"""Scripted full demo against a running PramanSetu stack (log, departments, monitor, attacks)."""

from __future__ import annotations

import os
import sys
from typing import Any

import httpx


def run_demo() -> int:
    dept_url = os.environ.get("DEPARTMENTS_URL", "http://localhost:8002").rstrip("/")
    mon_url = os.environ.get("MONITOR_URL", "http://localhost:8003").rstrip("/")
    atk_url = os.environ.get("ATTACKS_URL", "http://localhost:8004").rstrip("/")
    mon_token = os.environ["MONITOR_TOKEN"]
    demo_token = os.environ["DEMO_TOKEN"]

    mon_hdr = {"Authorization": f"Bearer {mon_token}"}
    demo_hdr = {"Authorization": f"Bearer {demo_token}"}

    with httpx.Client(timeout=15.0) as client:
        client.post(f"{atk_url}/demo/reset", params={"confirm": "true"}, headers=demo_hdr).raise_for_status()

        # Issue a record and a corrected record for rollback
        r1 = client.post(f"{dept_url}/departments/revenue/records", json={"holder": "Demo Citizen", "amt": 100}).json()
        r2 = client.post(f"{dept_url}/departments/land/records", json={"parcel": "DEMO-P1", "area": 120}).json()
        ref1 = r1["entry"]["ref"]
        ref2 = r2["entry"]["ref"]
        client.post(f"{dept_url}/departments/land/records/{ref2}/correct", json={"parcel": "DEMO-P1", "area": 150}).raise_for_status()
        client.post(f"{mon_url}/monitor/poll", headers=mon_hdr).raise_for_status()

        scenarios: list[tuple[str, str, dict[str, Any]]] = [
            ("tamper", "/attacks/tamper", {"dept": "revenue", "ref": ref1}),
            ("delete", "/attacks/delete", {"dept": "revenue", "ref": ref1}),
            ("rollback", "/attacks/rollback", {"dept": "land", "ref": ref2}),
            ("backdate", "/attacks/backdate", {"dept": "rti"}),
            ("log-rewrite", "/attacks/log-rewrite", {"index": 3}),
            ("log-shrink", "/attacks/log-shrink", {"count": 1}),
            ("split-view", "/attacks/split-view", {}),
            ("forge-issuer (blocked)", "/attacks/forge-issuer", {"mode": "blocked"}),
            ("forge-issuer (colluding)", "/attacks/forge-issuer", {"mode": "colluding-log"}),
        ]

        print(f"{'Attack':<26} | {'Alerts Raised':<38} | Summary")
        print("-" * 95)
        for label, path, payload in scenarios:
            res = client.post(f"{atk_url}{path}", json=payload, headers=demo_hdr).json()
            poll = client.post(f"{mon_url}/monitor/poll", headers=mon_hdr).json()
            kinds = [a["kind"] for a in poll.get("new_alerts", [])]
            if label == "split-view":
                alerts = client.get(f"{mon_url}/monitor/alerts", params={"kind": "SPLIT_VIEW"}).json()["alerts"]
                kinds = [a["kind"] for a in alerts]
            print(f"{label:<26} | {', '.join(kinds) or '(blocked at log)':<38} | {res.get('notes', '')}")

        client.post(f"{atk_url}/demo/reset", params={"confirm": "true"}, headers=demo_hdr).raise_for_status()
    return 0


if __name__ == "__main__":
    sys.exit(run_demo())
