"""Generate cross-language parity test vectors (Python -> TypeScript)."""

from __future__ import annotations

import copy
import json
from datetime import datetime, timezone
from pathlib import Path

from pramansetu_core.checkpoint import create_checkpoint, create_cosignature
from pramansetu_core.crypto import compute_commitment, generate_salt, sha256
from pramansetu_core.entries import append_log_time, build_entry, hash_log_entry
from pramansetu_core.merkle import MerkleTree
from pramansetu_core.verify import verify_package
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey


def _flip_hex(h: str) -> str:
    b = int(h[:2], 16) ^ 0x01
    return f"{b:02x}" + h[2:]


def main() -> None:
    issuer_priv = sha256(b"parity-issuer-key")
    log_priv = sha256(b"parity-log-key")
    issuer_pub = (
        Ed25519PrivateKey.from_private_bytes(issuer_priv)
        .public_key()
        .public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)
    )
    log_pub = (
        Ed25519PrivateKey.from_private_bytes(log_priv)
        .public_key()
        .public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)
    )

    clock = lambda: datetime(2026, 12, 17, 12, 0, 0, tzinfo=timezone.utc)
    rec0 = {"cert_id": "PAR-0", "holder": "Parity Zero", "val": 10}
    rec1 = {"cert_id": "PAR-1", "holder": "Parity One", "val": 20}
    salt0 = bytes.fromhex("00" * 16)
    salt1 = bytes.fromhex("11" * 16)

    e0 = append_log_time(
        build_entry(
            commitment=compute_commitment(rec0, salt0),
            dept="revenue",
            key_id="rev-k1",
            ref="revenue-aaaaaaaaaaaa",
            version=1,
            claimed_date="2026-12-17",
            kind="issue",
            prev_version=None,
            private_key=issuer_priv,
        ),
        clock=clock,
    )
    e1 = append_log_time(
        build_entry(
            commitment=compute_commitment(rec1, salt1),
            dept="land",
            key_id="land-k1",
            ref="land-bbbbbbbbbbbb",
            version=1,
            claimed_date="2026-12-17",
            kind="issue",
            prev_version=None,
            private_key=issuer_priv,
        ),
        clock=clock,
    )

    tree = MerkleTree()
    tree.append_leaf_hash(hash_log_entry(e0))
    idx = tree.append_leaf_hash(hash_log_entry(e1))
    cp = create_checkpoint(
        log="bharat-trust-log",
        size=tree.size,
        root=tree.root().hex(),
        private_key=log_priv,
        clock=clock,
    )

    base_pkg = {
        "record": rec1,
        "salt": salt1.hex(),
        "entry": e1,
        "index": idx,
        "proof": [p.hex() for p in tree.inclusion_proof(idx)],
        "checkpoint": cp,
        "issuer_pub": issuer_pub.hex(),
        "log_pub": log_pub.hex(),
    }
    trusted_log = log_pub.hex()
    trusted_issuers = {"land-k1": issuer_pub.hex()}

    raw_cases: list[tuple[str, dict, str, dict[str, str]]] = [
        ("valid", copy.deepcopy(base_pkg), trusted_log, trusted_issuers),
        (
            "tampered_record",
            {**copy.deepcopy(base_pkg), "record": {**rec1, "val": 999}},
            trusted_log,
            trusted_issuers,
        ),
        (
            "tampered_salt",
            {**copy.deepcopy(base_pkg), "salt": _flip_hex(base_pkg["salt"])},
            trusted_log,
            trusted_issuers,
        ),
        (
            "tampered_proof_node",
            {**copy.deepcopy(base_pkg), "proof": [_flip_hex(base_pkg["proof"][0])]},
            trusted_log,
            trusted_issuers,
        ),
        (
            "tampered_root",
            {
                **copy.deepcopy(base_pkg),
                "checkpoint": {**cp, "root": _flip_hex(cp["root"])},
            },
            trusted_log,
            trusted_issuers,
        ),
        (
            "tampered_issuer_sig",
            {
                **copy.deepcopy(base_pkg),
                "entry": {**e1, "sig": _flip_hex(e1["sig"])},
            },
            trusted_log,
            trusted_issuers,
        ),
        (
            "tampered_checkpoint_sig",
            {
                **copy.deepcopy(base_pkg),
                "checkpoint": {**cp, "sig": _flip_hex(cp["sig"])},
            },
            trusted_log,
            trusted_issuers,
        ),
        (
            "wrong_trusted_key",
            copy.deepcopy(base_pkg),
            _flip_hex(trusted_log),
            trusted_issuers,
        ),
        (
            "wrong_index",
            {**copy.deepcopy(base_pkg), "index": 0},
            trusted_log,
            trusted_issuers,
        ),
    ]

    w1_priv = sha256(b"parity-witness-w1")
    w2_priv = sha256(b"parity-witness-w2")
    w1_pub = (
        Ed25519PrivateKey.from_private_bytes(w1_priv)
        .public_key()
        .public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)
    ).hex()
    w2_pub = (
        Ed25519PrivateKey.from_private_bytes(w2_priv)
        .public_key()
        .public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw)
    ).hex()
    witness_pubs = {"w1": w1_pub, "w2": w2_pub}
    cosig_w1 = create_cosignature("w1", cp, w1_priv)
    cosig_w2 = create_cosignature("w2", cp, w2_priv)

    out = []
    for name, pkg, t_log, t_iss in raw_cases:
        py_res = verify_package(pkg, trusted_log_pub=t_log, trusted_issuer_pubs=t_iss)
        out.append(
            {
                "name": name,
                "package": pkg,
                "trusted_log_pub": t_log,
                "trusted_issuer_pubs": t_iss,
                "trusted_issuer_keys": None,
                "bundle_checkpoint_size": None,
                "trusted_witness_pubs": None,
                "witness_threshold": None,
                "python_result": {
                    "valid": py_res["valid"],
                    "keys_verified": py_res["keys_verified"],
                    "checks": py_res["checks"],
                    "key_status": py_res["key_status"],
                    "key_history_outdated": py_res["key_history_outdated"],
                    "key_status_notes": py_res["key_status_notes"],
                },
            }
        )

    witness_cases = [
        (
            "witness_quorum_pass",
            {**copy.deepcopy(base_pkg), "witness_cosignatures": [cosig_w1, cosig_w2]},
            witness_pubs,
            2,
        ),
        (
            "witness_quorum_fail_insufficient",
            {**copy.deepcopy(base_pkg), "witness_cosignatures": [cosig_w1]},
            witness_pubs,
            2,
        ),
        (
            "witness_quorum_tampered_cosig",
            {
                **copy.deepcopy(base_pkg),
                "witness_cosignatures": [cosig_w1, {"witness": "w2", "sig": _flip_hex(cosig_w2["sig"])}],
            },
            witness_pubs,
            2,
        ),
    ]
    for name, pkg, t_wit, thresh in witness_cases:
        py_res = verify_package(
            pkg,
            trusted_log_pub=trusted_log,
            trusted_issuer_pubs=trusted_issuers,
            trusted_witness_pubs=t_wit,
            witness_threshold=thresh,
        )
        out.append(
            {
                "name": name,
                "package": pkg,
                "trusted_log_pub": trusted_log,
                "trusted_issuer_pubs": trusted_issuers,
                "trusted_issuer_keys": None,
                "bundle_checkpoint_size": None,
                "trusted_witness_pubs": t_wit,
                "witness_threshold": thresh,
                "python_result": {
                    "valid": py_res["valid"],
                    "keys_verified": py_res["keys_verified"],
                    "checks": py_res["checks"],
                    "key_status": py_res["key_status"],
                    "key_history_outdated": py_res["key_history_outdated"],
                    "key_status_notes": py_res["key_status_notes"],
                },
            }
        )

    # Key lifecycle status parity cases (base_pkg has index=1, checkpoint.size=2, key_id="land-k1")
    iss_hex = issuer_pub.hex()
    key_lifecycle_cases: list[tuple[str, dict | None, dict | None, int | None]] = [
        (
            "key_status_active_at_log_index",
            None,
            {"land-k1": {"public_key_hex": iss_hex, "enrolled_index": 0, "revoked_index": None, "compromised_from_index": None}},
            2,
        ),
        (
            "key_status_suspect_window",
            None,
            {"land-k1": {"public_key_hex": iss_hex, "enrolled_index": 0, "revoked_index": 5, "compromised_from_index": 1}},
            5,
        ),
        (
            "key_status_revoked_before_entry",
            None,
            {"land-k1": {"public_key_hex": iss_hex, "enrolled_index": 0, "revoked_index": 1, "compromised_from_index": None}},
            2,
        ),
        (
            "key_status_not_yet_enrolled",
            None,
            {"land-k1": {"public_key_hex": iss_hex, "enrolled_index": 1, "revoked_index": None, "compromised_from_index": None}},
            2,
        ),
        (
            "key_status_unknown",
            None,
            {},
            2,
        ),
        (
            "key_history_outdated",
            None,
            {"land-k1": {"public_key_hex": iss_hex, "enrolled_index": 0, "revoked_index": None, "compromised_from_index": None}},
            1,
        ),
        (
            "flat_issuer_pubs_unknown_status",
            trusted_issuers,
            None,
            None,
        ),
    ]
    for name, flat_pubs, idx_keys, b_size in key_lifecycle_cases:
        py_res = verify_package(
            copy.deepcopy(base_pkg),
            trusted_log_pub=trusted_log,
            trusted_issuer_pubs=flat_pubs,
            trusted_issuer_keys=idx_keys,
            bundle_checkpoint_size=b_size,
        )
        out.append(
            {
                "name": name,
                "package": copy.deepcopy(base_pkg),
                "trusted_log_pub": trusted_log,
                "trusted_issuer_pubs": flat_pubs,
                "trusted_issuer_keys": idx_keys,
                "bundle_checkpoint_size": b_size,
                "trusted_witness_pubs": None,
                "witness_threshold": None,
                "python_result": {
                    "valid": py_res["valid"],
                    "keys_verified": py_res["keys_verified"],
                    "checks": py_res["checks"],
                    "key_status": py_res["key_status"],
                    "key_history_outdated": py_res["key_history_outdated"],
                    "key_status_notes": py_res["key_status_notes"],
                },
            }
        )

    out_path = Path(__file__).resolve().parents[1] / "shared" / "test_vectors" / "parity_cases.json"
    out_path.write_text(json.dumps(out, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(out)} parity cases to {out_path}")


if __name__ == "__main__":
    main()
