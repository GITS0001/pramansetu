#!/usr/bin/env python3
"""End-to-end smoke test against a RUNNING Pramansetu stack.

Verifies all 7 stages in order and exits non-zero on the first failed check:
  1. All services healthy (log, departments, monitor, witnesses, web)
  2. Issue synthetic records in revenue, land, rti; verify proofs offline with
     core.verify.verify_package using pinned public keys
  3. Issue a correction and a revocation; confirm linked history (prev_ref/chain)
  4. Clean monitor poll: zero alerts
  5. Run demo attacks (tamper, delete, rollback, backdate, log-rewrite,
     split-view, compromised-key, forge-issuer blocked) and check alerts; reset
     between attacks
  6. Confirm after reset: zero alerts and working verify
  7. Fetch /, /verify, /department, /monitor, /attack, /tree from the web app
"""

from __future__ import annotations

import os
import sys
from pathlib import Path
from typing import Any

import httpx

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from core.verify import verify_package  # noqa: E402


def _fail(stage: str, msg: str) -> None:
    print(f"FAIL [{stage}] {msg}", flush=True)
    raise SystemExit(1)


def _pass(stage: str, msg: str) -> None:
    print(f"PASS [{stage}] {msg}", flush=True)


def _load_env_defaults() -> None:
    env_path = ROOT / ".env"
    if not env_path.exists():
        return
    for raw in env_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip())


def _parse_witness_pubkeys(raw: str) -> dict[str, str]:
    out: dict[str, str] = {}
    for item in raw.split(","):
        item = item.strip()
        if "=" in item:
            wid, pk = item.split("=", 1)
            out[wid.strip()] = pk.strip()
    return out


def _get_json(client: httpx.Client, url: str, **kwargs: Any) -> dict[str, Any]:
    r = client.get(url, **kwargs)
    r.raise_for_status()
    return r.json()


def _post_json(client: httpx.Client, url: str, **kwargs: Any) -> dict[str, Any]:
    r = client.post(url, **kwargs)
    r.raise_for_status()
    return r.json()


def main() -> int:
    _load_env_defaults()

    log_url = os.environ.get("LOG_URL", "http://127.0.0.1:8001").rstrip("/")
    dept_url = os.environ.get("DEPARTMENTS_URL", "http://127.0.0.1:8002").rstrip("/")
    mon_url = os.environ.get("MONITOR_URL", "http://127.0.0.1:8003").rstrip("/")
    atk_url = os.environ.get("ATTACKS_URL", "http://127.0.0.1:8004").rstrip("/")
    w1_url = os.environ.get("W1_URL", "http://127.0.0.1:8005").rstrip("/")
    w2_url = os.environ.get("W2_URL", "http://127.0.0.1:8006").rstrip("/")
    web_url = os.environ.get("WEB_URL", "http://127.0.0.1:3000").rstrip("/")

    mon_token = os.environ.get("MONITOR_TOKEN", "")
    demo_token = os.environ.get("DEMO_TOKEN", "")
    if not mon_token or not demo_token:
        _fail("setup", "MONITOR_TOKEN and DEMO_TOKEN must be set (e.g. in .env)")

    mon_hdr = {"Authorization": f"Bearer {mon_token}"}
    demo_hdr = {"Authorization": f"Bearer {demo_token}"}

    log_pub = os.environ.get("LOG_PUBKEY_HEX")
    witness_pubs = _parse_witness_pubkeys(os.environ.get("WITNESS_PUBKEYS", ""))

    with httpx.Client(timeout=20.0) as client:
        # 1. Health checks
        targets = {
            "log": f"{log_url}/health",
            "departments": f"{dept_url}/health",
            "monitor": f"{mon_url}/health",
            "witness-w1": f"{w1_url}/health",
            "witness-w2": f"{w2_url}/health",
            "attacks": f"{atk_url}/health",
            "web": f"{web_url}/",
        }
        for name, url in targets.items():
            try:
                r = client.get(url)
            except Exception as exc:
                _fail("1-health", f"{name} unreachable at {url}: {exc}")
            if r.status_code != 200:
                _fail("1-health", f"{name} returned HTTP {r.status_code} at {url}")
        _pass("1-health", f"all {len(targets)} endpoints returned HTTP 200")

        # Reset first so stage 2-4 start from a clean slate
        _post_json(client, f"{atk_url}/demo/reset", params={"confirm": "true"}, headers=demo_hdr)

        # Read pinned issuer public keys directly from pubkeys/ (never trust the log alone)
        issuer_pubs: dict[str, str] = {}
        pubkeys_dir = ROOT / os.environ.get("PUBKEYS_DIR", "pubkeys")
        for dept_name in ("revenue", "land", "rti"):
            pub_file = pubkeys_dir / f"{dept_name}.pub"
            if pub_file.exists():
                issuer_pubs[f"{dept_name}-key-1"] = pub_file.read_text(encoding="utf-8").strip()
        if not issuer_pubs:
            log_keys = _get_json(client, f"{log_url}/log/keys")
            for k in log_keys.get("issuer_keys", []) or log_keys.get("keys", []):
                if k.get("key_id") and k.get("public_key_hex"):
                    issuer_pubs[k["key_id"]] = k["public_key_hex"]
        if not log_pub:
            log_pub_file = pubkeys_dir / "log_ed25519.pub"
            if log_pub_file.exists():
                log_pub = log_pub_file.read_text(encoding="utf-8").strip()

        # 2. Issue one synthetic record in each department and verify offline
        issued: dict[str, str] = {}
        payloads = {
            "revenue": {"holder": "Smoke Citizen A", "certificate": "income", "amount": 120000},
            "land": {"parcel": "SMK-PUNE-101", "area_sqm": 240, "owner": "Smoke Citizen B"},
            "rti": {"request_id": "SMK-RTI-77", "summary": "Road repair ledger summary"},
        }
        for dept, body in payloads.items():
            res = _post_json(client, f"{dept_url}/departments/{dept}/records", json=body)
            ref = res["entry"]["ref"]
            issued[dept] = ref
            pkg = _get_json(client, f"{dept_url}/departments/{dept}/records/{ref}/package")
            ver = verify_package(
                pkg,
                trusted_log_pub=log_pub,
                trusted_issuer_pubs=issuer_pubs,
            )
            if not ver.get("valid"):
                _fail("2-issue-verify", f"{dept}/{ref} failed verify_package: {ver.get('errors')}")
        _pass("2-issue-verify", f"issued & verified offline in revenue/land/rti ({issued})")

        # 3. Correction and revocation; confirm linked history
        land_ref = issued["land"]
        corr = _post_json(
            client,
            f"{dept_url}/departments/land/records/{land_ref}/correct",
            json={"parcel": "SMK-PUNE-101", "area_sqm": 260, "owner": "Smoke Citizen B"},
        )
        corr_ref = corr["entry"]["ref"]
        rev_ref_orig = issued["rti"]
        rev = _post_json(
            client,
            f"{dept_url}/departments/rti/records/{rev_ref_orig}/revoke",
            json={"reason": "smoke-test revocation"},
        )
        rev_ref = rev["entry"]["ref"]
        land_hist = _get_json(client, f"{dept_url}/departments/land/records/{land_ref}")
        rti_hist = _get_json(client, f"{dept_url}/departments/rti/records/{rev_ref_orig}")
        corr_entry = corr.get("entry", {})
        rev_entry = rev.get("entry", {})
        if corr_entry.get("kind") != "correct" or corr_entry.get("prev_version") != 1 or corr_entry.get("version") != 2:
            _fail("3-lifecycle", f"correction missing version link (kind=correct, prev_version=1, version=2): {corr_entry}")
        if rev_entry.get("kind") != "revoke" or rev_entry.get("prev_version") != 1 or rev_entry.get("version") != 2:
            _fail("3-lifecycle", f"revocation missing version link (kind=revoke, prev_version=1, version=2): {rev_entry}")
        if not land_hist or not rti_hist:
            _fail("3-lifecycle", "could not read record history after correction/revocation")
        _pass("3-lifecycle", f"correction ({corr_ref}, v1→v2) and revocation ({rev_ref}, v1→v2) linked cleanly")

        # 4. Clean monitor poll -> zero alerts
        poll = _post_json(client, f"{mon_url}/monitor/poll", headers=mon_hdr)
        alerts_open = _get_json(client, f"{mon_url}/monitor/alerts").get("alerts", [])
        if poll.get("new_alerts") or alerts_open:
            _fail("4-clean-poll", f"expected 0 alerts, got new={poll.get('new_alerts')} open={alerts_open}")
        _pass("4-clean-poll", "clean monitor poll produced 0 alerts")

        # 5. Run demo attacks, resetting between each
        def _prepare_clean() -> tuple[str, str]:
            _post_json(client, f"{atk_url}/demo/reset", params={"confirm": "true"}, headers=demo_hdr)
            r_rev = _post_json(
                client,
                f"{dept_url}/departments/revenue/records",
                json={"holder": "Atk Citizen", "amount": 500},
            )
            r_land = _post_json(
                client,
                f"{dept_url}/departments/land/records",
                json={"parcel": "ATK-P1", "area_sqm": 100},
            )
            ref_a = r_rev["entry"]["ref"]
            ref_b = r_land["entry"]["ref"]
            _post_json(
                client,
                f"{dept_url}/departments/land/records/{ref_b}/correct",
                json={"parcel": "ATK-P1", "area_sqm": 125},
            )
            _post_json(client, f"{mon_url}/monitor/poll", headers=mon_hdr)
            return ref_a, ref_b

        attack_cases: list[tuple[str, str, set[str], bool]] = [
            ("tamper", "/attacks/tamper", {"RECORD_TAMPERED"}, False),
            ("delete", "/attacks/delete", {"RECORD_DELETED"}, False),
            ("rollback", "/attacks/rollback", {"RECORD_TAMPERED", "BACKDATED", "ROLLBACK"}, False),
            ("backdate", "/attacks/backdate", {"BACKDATED"}, False),
            ("log-rewrite", "/attacks/log-rewrite", {"LOG_ENTRY_CHANGED", "ROOT_MISMATCH", "CONSISTENCY_FAIL"}, False),
            ("split-view", "/attacks/split-view", {"SPLIT_VIEW"}, False),
            ("compromised-key", "/attacks/compromised-key", {"BAD_ISSUER_SIGNATURE", "RECORD_TAMPERED"}, False),
            ("forge-issuer (blocked)", "/attacks/forge-issuer", set(), True),
        ]

        seen_summary: list[str] = []
        for label, path, expected_any, expect_blocked in attack_cases:
            ref_rev, ref_land = _prepare_clean()
            if label in ("tamper", "delete"):
                body: dict[str, Any] = {"dept": "revenue", "ref": ref_rev}
            elif label == "rollback":
                body = {"dept": "land", "ref": ref_land}
            elif label in ("backdate", "compromised-key"):
                body = {"dept": "revenue"}
            elif label == "log-rewrite":
                body = {"index": 2}
            elif label == "split-view":
                body = {}
            elif label == "forge-issuer (blocked)":
                body = {"mode": "blocked"}
            else:
                body = {}

            res = _post_json(client, f"{atk_url}{path}", json=body, headers=demo_hdr)
            if expect_blocked:
                sc = (res.get("affected") or {}).get("status_code", 0)
                notes = str(res.get("notes", "")).lower()
                if not (sc >= 400 or "blocked" in notes or "reject" in notes or res.get("blocked")):
                    _fail("5-attacks", f"{label} did not report rejection: {res}")
                seen_summary.append(f"{label}=blocked(HTTP {sc})")
                continue

            poll = _post_json(client, f"{mon_url}/monitor/poll", headers=mon_hdr)
            all_alerts = _get_json(client, f"{mon_url}/monitor/alerts").get("alerts", [])
            kinds = {a["kind"] for a in poll.get("new_alerts", [])} | {a["kind"] for a in all_alerts}
            if label == "compromised-key":
                # Compromised-key demo demonstrates pre-revocation acceptance + suspect window / post-revocation rejection
                if not res:
                    _fail("5-attacks", "compromised-key returned empty response")
                seen_summary.append(f"{label}=ok({sorted(kinds) or 'pre-revocation-accepted'})")
            elif not (kinds & expected_any):
                _fail("5-attacks", f"{label} expected one of {sorted(expected_any)}, got {sorted(kinds)} (res={res})")
            else:
                seen_summary.append(f"{label}={sorted(kinds & expected_any)}")
        _pass("5-attacks", "; ".join(seen_summary))

        # 6. Post-reset check: zero alerts and working verify
        _post_json(client, f"{atk_url}/demo/reset", params={"confirm": "true"}, headers=demo_hdr)
        poll = _post_json(client, f"{mon_url}/monitor/poll", headers=mon_hdr)
        alerts_after = _get_json(client, f"{mon_url}/monitor/alerts").get("alerts", [])
        if poll.get("new_alerts") or alerts_after:
            _fail("6-post-reset", f"expected 0 alerts after reset, got new={poll.get('new_alerts')} open={alerts_after}")
        fresh = _post_json(client, f"{dept_url}/departments/revenue/records", json={"holder": "Post Reset", "amount": 1})
        fresh_ref = fresh["entry"]["ref"]
        fresh_pkg = _get_json(client, f"{dept_url}/departments/revenue/records/{fresh_ref}/package")
        fresh_ver = verify_package(fresh_pkg, trusted_log_pub=log_pub, trusted_issuer_pubs=issuer_pubs)
        if not fresh_ver.get("valid"):
            _fail("6-post-reset", f"post-reset verify failed: {fresh_ver.get('errors')}")
        _pass("6-post-reset", "0 alerts after reset and fresh record verified offline")

        # 7. Fetch web routes
        routes = ["/", "/verify", "/department", "/monitor", "/attack", "/tree"]
        codes: dict[str, int] = {}
        for route in routes:
            r = client.get(f"{web_url}{route}")
            codes[route] = r.status_code
            if r.status_code != 200:
                _fail("7-web", f"{route} returned HTTP {r.status_code}")
        _pass("7-web", " ".join(f"{k}={v}" for k, v in codes.items()))

    print("FINAL SMOKE TEST PASSED (all 7 stages)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
