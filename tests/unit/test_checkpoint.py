"""Unit tests for signed checkpoints."""

from datetime import datetime, timezone

from pramansetu_core.checkpoint import create_checkpoint, verify_checkpoint
from pramansetu_core.crypto import generate_keypair, sha256_hex


def _fixed_clock() -> datetime:
    return datetime(2026, 12, 17, 10, 0, 0, tzinfo=timezone.utc)


def test_create_and_verify_checkpoint() -> None:
    priv, pub = generate_keypair()
    root_hex = sha256_hex(b"sample-root")
    cp = create_checkpoint(
        log="bharat-trust-log-1",
        size=42,
        root=root_hex,
        private_key=priv,
        clock=_fixed_clock,
    )
    assert cp["time"] == "2026-12-17T10:00:00Z"
    assert verify_checkpoint(cp, pub)

    # Tampered size, root, time, or signature
    for field, bad_val in [
        ("size", 43),
        ("root", "00" * 32),
        ("root", root_hex.upper()),
        ("time", "2026-12-17T10:00:01Z"),
        ("sig", "ff" * 64),
    ]:
        tampered = dict(cp)
        tampered[field] = bad_val
        assert not verify_checkpoint(tampered, pub)

    # Wrong log public key
    _, other_pub = generate_keypair()
    assert not verify_checkpoint(cp, other_pub)
