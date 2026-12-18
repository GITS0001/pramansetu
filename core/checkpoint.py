"""Signed tree heads (checkpoints) for the Trust Log."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Callable

from pramansetu_core.canonical import canonical_dumps
from pramansetu_core.crypto import is_lowercase_hex, parse_lowercase_hex, sign_ed25519, verify_ed25519
from pramansetu_core.entries import is_valid_utc_timestamp, utc_now_iso


def checkpoint_signing_payload(checkpoint: dict[str, Any]) -> bytes:
    """Return canonical JSON bytes of {log, size, root, time}."""
    payload = {
        "log": checkpoint["log"],
        "size": checkpoint["size"],
        "root": checkpoint["root"],
        "time": checkpoint["time"],
    }
    return canonical_dumps(payload)


def create_checkpoint(
    *,
    log: str,
    size: int,
    root: str,
    private_key: bytes,
    time: str | None = None,
    clock: Callable[[], datetime] | None = None,
) -> dict[str, Any]:
    """Create and Ed25519-sign a checkpoint {log, size, root, time, sig}."""
    if not isinstance(log, str) or not log:
        raise ValueError("log must be a non-empty string")
    if isinstance(size, bool) or not isinstance(size, int) or size < 0:
        raise ValueError("size must be a non-negative integer")
    if not is_lowercase_hex(root, expected_bytes=32):
        raise ValueError("root must be 64-char lowercase hex")

    ts = time if time is not None else utc_now_iso(clock=clock)
    if not is_valid_utc_timestamp(ts):
        raise ValueError(f"checkpoint time must be YYYY-MM-DDTHH:MM:SSZ, got {ts!r}")

    cp: dict[str, Any] = {
        "log": log,
        "size": size,
        "root": root,
        "time": ts,
    }
    sig = sign_ed25519(private_key, checkpoint_signing_payload(cp))
    cp["sig"] = sig.hex()
    return cp


def verify_checkpoint(checkpoint: dict[str, Any], log_pub: bytes) -> bool:
    """Verify checkpoint structure and Ed25519 signature using log_pub."""
    required = ("log", "size", "root", "time", "sig")
    if any(k not in checkpoint for k in required):
        return False
    if not isinstance(checkpoint["log"], str) or not checkpoint["log"]:
        return False
    size = checkpoint["size"]
    if isinstance(size, bool) or not isinstance(size, int) or size < 0:
        return False
    if not is_lowercase_hex(checkpoint["root"], expected_bytes=32):
        return False
    if not is_valid_utc_timestamp(checkpoint["time"]):
        return False
    try:
        sig_bytes = parse_lowercase_hex(checkpoint["sig"], expected_bytes=64, name="sig")
    except ValueError:
        return False
    return verify_ed25519(log_pub, checkpoint_signing_payload(checkpoint), sig_bytes)


def cosignature_signing_payload(witness_id: str, checkpoint: dict[str, Any]) -> bytes:
    """Return canonical JSON bytes of {witness, log, size, root, time}."""
    return canonical_dumps(
        {
            "witness": witness_id,
            "log": checkpoint["log"],
            "size": checkpoint["size"],
            "root": checkpoint["root"],
            "time": checkpoint["time"],
        }
    )


def create_cosignature(
    witness_id: str,
    checkpoint: dict[str, Any],
    private_key: bytes,
) -> dict[str, str]:
    """Create an Ed25519 witness cosignature over canonical({witness, log, size, root, time})."""
    if not isinstance(witness_id, str) or not witness_id:
        raise ValueError("witness_id must be a non-empty string")
    sig = sign_ed25519(private_key, cosignature_signing_payload(witness_id, checkpoint))
    return {"witness": witness_id, "sig": sig.hex()}


def verify_cosignature(
    cosig: dict[str, Any],
    checkpoint: dict[str, Any],
    witness_pub: bytes,
) -> bool:
    """Verify a witness cosignature {witness, sig} against checkpoint and witness_pub."""
    if not isinstance(cosig, dict):
        return False
    witness_id = cosig.get("witness")
    if not isinstance(witness_id, str) or not witness_id:
        return False
    for f in ("log", "size", "root", "time"):
        if f not in checkpoint:
            return False
    try:
        sig_bytes = parse_lowercase_hex(cosig.get("sig", ""), expected_bytes=64, name="cosig.sig")
    except ValueError:
        return False
    return verify_ed25519(witness_pub, cosignature_signing_payload(witness_id, checkpoint), sig_bytes)
