"""Seed synthetic Revenue, Land, and RTI records and verify every returned proof package."""

from __future__ import annotations

import os
import sys
from typing import Any

import httpx

from pramansetu_core.verify import verify_package


def synthetic_income_certificate(i: int) -> dict[str, Any]:
    """Generate a synthetic Income Certificate record (no real PII)."""
    return {
        "record_type": "income_certificate",
        "certificate_no": f"SYNTH-INC-2026-{1000 + i}",
        "applicant_alias": f"Citizen-{i:03d}",
        "annual_income_inr": 240000 + i * 15000,
        "district_code": f"DIST-{(i % 3) + 1:02d}",
        "financial_year": "2026-27",
    }


def synthetic_land_extract(i: int) -> dict[str, Any]:
    """Generate a synthetic Land Extract record (no real PII)."""
    return {
        "record_type": "land_extract",
        "parcel_id": f"SYNTH-PLOT-{200 + i}",
        "holder_alias": f"Landholder-{i:03d}",
        "area_sq_m": 120 + i * 25,
        "taluka_code": f"TAL-{(i % 4) + 1:02d}",
        "land_class": "agricultural" if i % 2 == 0 else "residential",
    }


def synthetic_rti_reply(i: int) -> dict[str, Any]:
    """Generate a synthetic RTI Reply record (no real PII)."""
    return {
        "record_type": "rti_reply",
        "application_no": f"SYNTH-RTI-2026-{300 + i}",
        "requester_alias": f"Requester-{i:03d}",
        "public_authority": f"Dept-Unit-{(i % 3) + 1}",
        "disclosed_pages": 4 + i,
        "summary": f"Synthetic RTI disclosure summary #{i}",
    }


GENERATORS = {
    "revenue": synthetic_income_certificate,
    "land": synthetic_land_extract,
    "rti": synthetic_rti_reply,
}


def seed(
    departments_url: str,
    log_url: str,
    per_dept: int = 5,
    wait_timeout_s: float = 15.0,
) -> list[dict[str, Any]]:
    """Wait for department keys to be enrolled, then issue & verify synthetic records."""
    import time

    with httpx.Client(timeout=10.0) as client:
        deadline = time.monotonic() + wait_timeout_s
        keys_data: dict[str, Any] = {}
        while True:
            keys_resp = client.get(f"{log_url.rstrip('/')}/log/keys")
            keys_resp.raise_for_status()
            keys_data = keys_resp.json()
            active_depts = {k["dept"] for k in keys_data.get("keys", []) if k.get("status") == "active"}
            if {"revenue", "land", "rti"}.issubset(active_depts):
                break
            if time.monotonic() >= deadline:
                raise RuntimeError("Timed out waiting for revenue/land/rti keys to be enrolled by registrar")
            time.sleep(0.5)

        trusted_log_pub = keys_data["log_pub"]
        trusted_issuer_pubs = {
            k["key_id"]: k["public_key_hex"]
            for k in keys_data["keys"]
            if k["status"] == "active"
        }

        packages: list[dict[str, Any]] = []
        for dept, gen in GENERATORS.items():
            for i in range(1, per_dept + 1):
                rec = gen(i)
                resp = client.post(
                    f"{departments_url.rstrip('/')}/departments/{dept}/records",
                    json=rec,
                )
                resp.raise_for_status()
                pkg = resp.json()
                verdict = verify_package(
                    pkg,
                    trusted_log_pub=trusted_log_pub,
                    trusted_issuer_pubs=trusted_issuer_pubs,
                )
                if not verdict["valid"] or not verdict["keys_verified"]:
                    raise RuntimeError(
                        f"Seeded record verification failed for {dept} #{i}: {verdict['errors']}"
                    )
                packages.append(pkg)
        return packages


def main() -> int:
    dept_url = os.environ.get("DEPARTMENTS_URL", "http://localhost:8002")
    log_url = os.environ.get("LOG_URL", "http://localhost:8001")
    per_dept = int(os.environ.get("SEED_COUNT", "5"))
    packages = seed(dept_url, log_url, per_dept=per_dept)
    print(f"Seeded and verified {len(packages)} synthetic records ({per_dept} per department).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
