"""Unit tests for end-to-end proof package verification."""

from datetime import datetime, timezone

from pramansetu_core.checkpoint import create_checkpoint
from pramansetu_core.crypto import compute_commitment, generate_keypair, generate_salt
from pramansetu_core.entries import append_log_time, build_entry, hash_log_entry
from pramansetu_core.merkle import MerkleTree
from pramansetu_core.verify import HONESTY_STATEMENT, UNVERIFIED_KEYS_NOTICE, verify_package


def _make_sample_package() -> tuple[dict, bytes, bytes]:
    issuer_priv, issuer_pub = generate_keypair()
    log_priv, log_pub = generate_keypair()
    clock = lambda: datetime(2026, 12, 17, 12, 0, 0, tzinfo=timezone.utc)

    record = {"cert_id": "REV-2026-001", "applicant": "Meera Nair", "income_band": "B"}
    salt = generate_salt()
    commitment = compute_commitment(record, salt)
    entry = build_entry(
        commitment=commitment,
        dept="revenue",
        key_id="rev-k1",
        ref="ref-998877",
        version=1,
        claimed_date="2026-12-17",
        kind="issue",
        prev_version=None,
        private_key=issuer_priv,
    )
    logged = append_log_time(entry, clock=clock)

    tree = MerkleTree()
    index = tree.append_leaf_hash(hash_log_entry(logged))
    cp = create_checkpoint(
        log="bharat-trust-log",
        size=tree.size,
        root=tree.root().hex(),
        private_key=log_priv,
        clock=clock,
    )
    package = {
        "record": record,
        "salt": salt.hex(),
        "entry": logged,
        "index": index,
        "proof": [p.hex() for p in tree.inclusion_proof(index)],
        "checkpoint": cp,
        "issuer_pub": issuer_pub.hex(),
        "log_pub": log_pub.hex(),
    }
    return package, issuer_pub, log_pub


def test_verify_package_valid_untrusted_and_trusted() -> None:
    pkg, issuer_pub, log_pub = _make_sample_package()

    res_untrusted = verify_package(pkg)
    assert res_untrusted["valid"] is True
    assert res_untrusted["keys_verified"] is False
    assert res_untrusted["checks"]["keys_trusted"] is None
    assert HONESTY_STATEMENT in res_untrusted["honesty_statement"]
    assert UNVERIFIED_KEYS_NOTICE in res_untrusted["honesty_statement"]

    res_trusted = verify_package(
        pkg,
        trusted_log_pub=log_pub,
        trusted_issuer_pubs={"rev-k1": issuer_pub},
    )
    assert res_trusted["valid"] is True
    assert res_trusted["keys_verified"] is True
    assert res_trusted["checks"]["keys_trusted"] is True
    assert UNVERIFIED_KEYS_NOTICE not in res_trusted["honesty_statement"]


def test_verify_package_negative_cases() -> None:
    pkg, issuer_pub, log_pub = _make_sample_package()

    # Untrusted log key
    _, wrong_pub = generate_keypair()
    res_bad_log = verify_package(pkg, trusted_log_pub=wrong_pub)
    assert res_bad_log["valid"] is False
    assert res_bad_log["checks"]["keys_trusted"] is False

    # key_id mismatch in trusted_issuer_pubs
    res_bad_key_id = verify_package(pkg, trusted_issuer_pubs={"other-k": issuer_pub})
    assert res_bad_key_id["valid"] is False
    assert res_bad_key_id["checks"]["keys_trusted"] is False

    # Tampered record
    tampered_rec = dict(pkg, record={**pkg["record"], "income_band": "A"})
    res_rec = verify_package(tampered_rec)
    assert res_rec["valid"] is False
    assert res_rec["checks"]["commitment"] is False

    # Index out of bounds
    bad_idx = dict(pkg, index=1)
    res_idx = verify_package(bad_idx)
    assert res_idx["valid"] is False
    assert res_idx["checks"]["index_bounds"] is False
