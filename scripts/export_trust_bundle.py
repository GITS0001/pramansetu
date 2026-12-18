"""Export public trust bundle (log_pub, fingerprint, issuer_pubs, checkpoint, generated_at) to web/public/trust.json."""

from __future__ import annotations

import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

import httpx

from pramansetu_core.crypto import sha256_hex


def export_trust_bundle(
    log_url: str,
    out_path: Path,
    witness_urls: dict[str, str] | None = None,
    witness_threshold: int | None = None,
) -> dict:
    with httpx.Client(base_url=log_url.rstrip("/"), timeout=10.0) as client:
        keys_resp = client.get("/log/keys")
        keys_resp.raise_for_status()
        keys_data = keys_resp.json()

        cp_resp = client.get("/log/checkpoint")
        cp_resp.raise_for_status()
        checkpoint = cp_resp.json()

    witness_pubs: dict[str, str] = {}
    if witness_urls:
        for wid, wurl in witness_urls.items():
            with httpx.Client(base_url=wurl.rstrip("/"), timeout=5.0) as wc:
                r = wc.get("/witness/pubkey")
                r.raise_for_status()
                witness_pubs[wid] = r.json()["public_key_hex"]

    log_pub_hex = keys_data["log_pub"]
    fingerprint = sha256_hex(bytes.fromhex(log_pub_hex))[:16]
    issuer_keys = {
        k["key_id"]: {
            "public_key_hex": k["public_key_hex"],
            "enrolled_index": k["enrolled_index"],
            "revoked_index": k.get("revoked_index"),
            "compromised_from_index": k.get("compromised_from_index"),
        }
        for k in keys_data.get("keys", [])
        if "enrolled_index" in k
    }
    bundle: dict = {
        "log_pub": log_pub_hex,
        "log_pub_fingerprint": fingerprint,
        "generated_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "bundle_checkpoint_size": checkpoint.get("size", 0),
        "issuer_keys": issuer_keys,
        "issuer_pubs": {
            k["key_id"]: k["public_key_hex"]
            for k in keys_data.get("keys", [])
            if k.get("status") == "active"
        },
        "checkpoint": checkpoint,
    }
    if witness_pubs:
        bundle["witness_pubs"] = witness_pubs
        bundle["witness_threshold"] = (
            witness_threshold if witness_threshold is not None else len(witness_pubs)
        )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(bundle, indent=2) + "\n", encoding="utf-8")
    return bundle


def main() -> int:
    log_url = os.environ.get("LOG_URL", "http://localhost:8001")
    out_path = Path(os.environ.get("TRUST_BUNDLE_PATH", "web/public/trust.json"))
    raw_w = os.environ.get("WITNESS_URLS", "")
    w_urls = {
        k.strip(): v.strip()
        for item in raw_w.split(",")
        if "=" in item
        for k, v in [item.split("=", 1)]
        if k.strip() and v.strip()
    }
    thresh = int(os.environ["WITNESS_THRESHOLD"]) if "WITNESS_THRESHOLD" in os.environ else None
    bundle = export_trust_bundle(log_url, out_path, witness_urls=w_urls or None, witness_threshold=thresh)
    print(f"Wrote trust bundle to {out_path} (fingerprint={bundle['log_pub_fingerprint']}).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
