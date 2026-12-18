"""Unit tests for core/keys.py, compromised_from_index, and hash backward-compatibility."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path

import pytest

from pramansetu_core.crypto import generate_keypair, sha256_hex
from pramansetu_core.entries import (
    EntryValidationError,
    build_entry,
    entry_signing_payload,
    hash_log_entry,
    validate_entry_structure,
)
from pramansetu_core.keys import (
    REASON_AFTER_KEY_REVOKE,
    REASON_NOT_REGISTRAR,
    REASON_PUBLISHED_MISMATCH,
    REASON_PUBLISHED_NOT_ENROLLED,
    REASON_REENROLLED,
    REASON_SIGNED_AFTER_REVOCATION,
    REASON_SIGNED_BEFORE_ENROLMENT,
    STATUS_ACTIVE,
    STATUS_NOT_YET_ENROLLED,
    STATUS_REVOKED_BEFORE_ENTRY,
    STATUS_SUSPECT_WINDOW,
    STATUS_UNKNOWN,
    build_issuer_keys,
    build_key_enroll,
    build_key_revoke,
    check_department_entry,
    derive_key_history,
    key_status,
    verify_published_keys,
)

VECTORS_DIR = Path(__file__).resolve().parents[2] / "shared" / "test_vectors"


def test_entries_without_compromised_from_index_hash_identically() -> None:
    """Prove existing proof_package.json entry signing payload & Merkle leaf hash are unchanged."""
    pkg = json.loads((VECTORS_DIR / "proof_package.json").read_text(encoding="utf-8"))
    entry = pkg["entry"]
    assert "compromised_from_index" not in entry
    assert hash_log_entry(entry).hex() == "527ddd13d16736ceddfe5a86b74065ca2303fdc26b64b3a23b8a2e051a82344f"
    assert (
        hashlib.sha256(entry_signing_payload(entry)).hexdigest()
        == "c1e5ffc6ffb3dd16a90c3ac320f78eadeeef8816f7d6d77b25f4579d8bf58614"
    )


def test_compromised_from_index_only_on_key_revoke() -> None:
    priv, _ = generate_keypair()
    with pytest.raises(EntryValidationError, match="key_revoke"):
        build_entry(
            commitment="00" * 32,
            dept="revenue",
            key_id="k1",
            ref="rev-1",
            version=1,
            claimed_date="2026-12-18",
            kind="issue",
            prev_version=None,
            private_key=priv,
            compromised_from_index=0,
        )

    # Omitted when None on key_revoke
    reg_priv, _ = generate_keypair()
    _, dept_pub = generate_keypair()
    rev_no_cfi = build_key_revoke(
        registrar_key_id="registrar-1",
        registrar_private_key=reg_priv,
        dept="revenue",
        target_key_id="revenue-key-1",
        target_public_key=dept_pub,
        claimed_date="2026-12-18",
    )
    assert "compromised_from_index" not in rev_no_cfi
    validate_entry_structure(rev_no_cfi)

    rev_with_cfi = build_key_revoke(
        registrar_key_id="registrar-1",
        registrar_private_key=reg_priv,
        dept="revenue",
        target_key_id="revenue-key-1",
        target_public_key=dept_pub,
        claimed_date="2026-12-18",
        compromised_from_index=3,
    )
    assert rev_with_cfi["compromised_from_index"] == 3
    validate_entry_structure(rev_with_cfi)
    assert hash_log_entry(rev_with_cfi) != hash_log_entry(rev_no_cfi)


def test_derive_key_history_and_log_order_trust_rules() -> None:
    reg_priv, reg_pub = generate_keypair()
    dept_priv, dept_pub = generate_keypair()
    rogue_priv, _ = generate_keypair()

    e0_enroll = build_key_enroll(
        registrar_key_id="reg-1",
        registrar_private_key=reg_priv,
        dept="revenue",
        target_key_id="rev-k1",
        target_public_key=dept_pub,
        claimed_date="2026-12-18",
    )
    e1_rec = build_entry(
        commitment="aa" * 32, dept="revenue", key_id="rev-k1", ref="r-1",
        version=1, claimed_date="2026-12-18", kind="issue", prev_version=None, private_key=dept_priv,
    )
    e2_suspect = build_entry(
        commitment="bb" * 32, dept="revenue", key_id="rev-k1", ref="r-2",
        version=1, claimed_date="2026-12-18", kind="issue", prev_version=None, private_key=dept_priv,
    )
    e3_revoke = build_key_revoke(
        registrar_key_id="reg-1",
        registrar_private_key=reg_priv,
        dept="revenue",
        target_key_id="rev-k1",
        target_public_key=dept_pub,
        claimed_date="2026-12-18",
        compromised_from_index=2,
    )
    # Invalid key events to verify violation detection:
    e4_not_reg = build_key_enroll(
        registrar_key_id="reg-1",
        registrar_private_key=rogue_priv,
        dept="revenue",
        target_key_id="rev-k2",
        target_public_key=dept_pub,
        claimed_date="2026-12-18",
    )
    e5_reenroll = build_key_enroll(
        registrar_key_id="reg-1",
        registrar_private_key=reg_priv,
        dept="revenue",
        target_key_id="rev-k1",
        target_public_key=dept_pub,
        claimed_date="2026-12-18",
    )
    e6_after_revoke = build_key_revoke(
        registrar_key_id="reg-1",
        registrar_private_key=reg_priv,
        dept="revenue",
        target_key_id="rev-k1",
        target_public_key=dept_pub,
        claimed_date="2026-12-18",
    )

    hist = derive_key_history(
        [e0_enroll, e1_rec, e2_suspect, e3_revoke, e4_not_reg, e5_reenroll, e6_after_revoke],
        registrar_key_id="reg-1",
        registrar_pub=reg_pub,
    )
    keys = hist["keys"]
    reasons = [v["reason"] for v in hist["violations"]]
    assert reasons == [REASON_NOT_REGISTRAR, REASON_REENROLLED, REASON_AFTER_KEY_REVOKE]

    # Log-order status checks
    assert key_status(keys, "rev-k1", 0) == STATUS_NOT_YET_ENROLLED
    assert key_status(keys, "rev-k1", 1) == STATUS_ACTIVE
    assert key_status(keys, "rev-k1", 2) == STATUS_SUSPECT_WINDOW
    assert key_status(keys, "rev-k1", 3) == STATUS_REVOKED_BEFORE_ENTRY
    assert key_status(keys, "rev-k1", 4) == STATUS_REVOKED_BEFORE_ENTRY
    assert key_status(keys, "unknown-k", 1) == STATUS_UNKNOWN

    assert check_department_entry(keys, e1_rec, 0) == REASON_SIGNED_BEFORE_ENROLMENT
    assert check_department_entry(keys, e1_rec, 1) is None
    assert check_department_entry(keys, e2_suspect, 2) is None  # suspect_window is flagged, not rejected
    assert check_department_entry(keys, e1_rec, 4) == REASON_SIGNED_AFTER_REVOCATION

    # verify_published_keys & build_issuer_keys
    assert verify_published_keys(keys, {"rev-k1": dept_pub.hex()}) == []
    assert verify_published_keys(keys, {"rev-k1": "00" * 32})[0]["reason"] == REASON_PUBLISHED_MISMATCH
    assert verify_published_keys(keys, {"ghost": dept_pub.hex()})[0]["reason"] == REASON_PUBLISHED_NOT_ENROLLED
    issuer_keys = build_issuer_keys(keys, {"rev-k1": dept_pub.hex()})
    assert issuer_keys["rev-k1"] == {
        "public_key_hex": dept_pub.hex(),
        "enrolled_index": 0,
        "revoked_index": 3,
        "compromised_from_index": 2,
    }
    assert sha256_hex(dept_pub) == keys["rev-k1"]["commitment"]
