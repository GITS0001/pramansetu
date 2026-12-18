"""Unit tests for log entries, signing payloads, and correction chains."""

from datetime import datetime, timezone

import pytest

from pramansetu_core.crypto import compute_commitment, generate_keypair, generate_salt
from pramansetu_core.entries import (
    EntryValidationError,
    append_log_time,
    build_entry,
    hash_log_entry,
    validate_correction_chain,
    validate_entry_structure,
    verify_entry_signature,
)


def _fixed_clock() -> datetime:
    return datetime(2026, 12, 17, 9, 30, 0, tzinfo=timezone.utc)


def test_build_entry_and_append_log_time_preserves_signature() -> None:
    priv, pub = generate_keypair()
    salt = generate_salt()
    commitment = compute_commitment({"parcel": "P-101", "owner": "Ravi"}, salt)

    entry = build_entry(
        commitment=commitment,
        dept="land",
        key_id="land-key-1",
        ref="ref-abc123",
        version=1,
        claimed_date="2026-12-17",
        kind="issue",
        prev_version=None,
        private_key=priv,
    )
    assert verify_entry_signature(entry, pub)

    logged = append_log_time(entry, clock=_fixed_clock)
    assert logged["log_time"] == "2026-12-17T09:30:00Z"
    assert "log_time" not in entry
    assert verify_entry_signature(logged, pub)
    assert hash_log_entry(logged) != hash_log_entry(entry)

    # Tampering any signed field invalidates signature
    tampered = dict(logged)
    tampered["claimed_date"] = "2026-12-16"
    assert not verify_entry_signature(tampered, pub)


def test_key_enroll_and_key_revoke_accepted_in_structure() -> None:
    priv, _ = generate_keypair()
    c = compute_commitment({"key": "k2"}, generate_salt())
    for kind in ("key_enroll", "key_revoke"):
        e = build_entry(
            commitment=c,
            dept="revenue",
            key_id="rev-admin",
            ref="key-ref-1",
            version=1,
            claimed_date="2026-12-17",
            kind=kind,
            prev_version=None,
            private_key=priv,
        )
        validate_entry_structure(e)


def test_correction_chain_valid_and_invalid() -> None:
    priv, _ = generate_keypair()
    c1 = compute_commitment({"v": 1}, generate_salt())
    c2 = compute_commitment({"v": 2}, generate_salt())
    c3 = compute_commitment({"v": 3}, generate_salt())

    e1 = build_entry(
        commitment=c1, dept="rti", key_id="k1", ref="r-1",
        version=1, claimed_date="2026-12-17", kind="issue", prev_version=None, private_key=priv,
    )
    e2 = build_entry(
        commitment=c2, dept="rti", key_id="k1", ref="r-1",
        version=2, claimed_date="2026-12-17", kind="correct", prev_version=1, private_key=priv,
    )
    e3 = build_entry(
        commitment=c3, dept="rti", key_id="k1", ref="r-1",
        version=3, claimed_date="2026-12-17", kind="revoke", prev_version=2, private_key=priv,
    )
    validate_correction_chain([e1, e2, e3])

    # Cannot append after revoke
    e4 = build_entry(
        commitment=c3, dept="rti", key_id="k1", ref="r-1",
        version=4, claimed_date="2026-12-17", kind="correct", prev_version=3, private_key=priv,
    )
    with pytest.raises(EntryValidationError, match="after revoke"):
        validate_correction_chain([e1, e2, e3, e4])

    # Wrong prev_version
    bad_link = build_entry(
        commitment=c2, dept="rti", key_id="k1", ref="r-1",
        version=2, claimed_date="2026-12-17", kind="correct", prev_version=None, private_key=priv,
    )
    with pytest.raises(EntryValidationError, match="prev_version"):
        validate_correction_chain([e1, bad_link])
