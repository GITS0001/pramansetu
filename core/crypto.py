"""Cryptographic primitives: SHA-256, Ed25519, salts, and record commitments."""

from __future__ import annotations

import hashlib
import hmac
import os
import re
from typing import Any

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import (
    Ed25519PrivateKey,
    Ed25519PublicKey,
)

from pramansetu_core.canonical import canonical_dumps

SALT_BYTES = 16
_LOWERCASE_HEX_RE = re.compile(r"^[0-9a-f]+$")


def is_lowercase_hex(value: str, expected_bytes: int | None = None) -> bool:
    """Return True if value is even-length lowercase hex (optionally of expected byte length)."""
    if not isinstance(value, str) or len(value) == 0 or len(value) % 2 != 0:
        return False
    if not _LOWERCASE_HEX_RE.match(value):
        return False
    if expected_bytes is not None and len(value) != expected_bytes * 2:
        return False
    return True


def parse_lowercase_hex(value: str, *, expected_bytes: int | None = None, name: str = "hex") -> bytes:
    """Decode lowercase hex string to bytes, rejecting uppercase or malformed hex."""
    if not is_lowercase_hex(value, expected_bytes=expected_bytes):
        raise ValueError(f"Invalid lowercase hex for {name}")
    return bytes.fromhex(value)


def sha256(data: bytes) -> bytes:
    """Compute raw 32-byte SHA-256 digest."""
    return hashlib.sha256(data).digest()


def sha256_hex(data: bytes) -> str:
    """Compute lowercase hex SHA-256 digest."""
    return hashlib.sha256(data).hexdigest()


def generate_salt(length: int = SALT_BYTES) -> bytes:
    """Generate a cryptographically random salt (default 16 bytes)."""
    if length != SALT_BYTES:
        raise ValueError(f"Salt length must be {SALT_BYTES} bytes, got {length}")
    return os.urandom(length)


def _validate_salt(salt: bytes) -> None:
    if not isinstance(salt, (bytes, bytearray)) or len(salt) != SALT_BYTES:
        raise ValueError(f"Salt must be exactly {SALT_BYTES} bytes")


def compute_commitment(record: dict[str, Any], salt: bytes) -> str:
    """Compute SHA256(salt || canonical(record)) as lowercase hex.

    Rejects any salt that is not exactly 16 bytes.
    """
    _validate_salt(salt)
    payload = bytes(salt) + canonical_dumps(record)
    return sha256_hex(payload)


def verify_commitment(record: dict[str, Any], salt: bytes, expected_commitment: str) -> bool:
    """Verify a record commitment against a 16-byte salt and lowercase hex digest.

    Rejects any salt that is not exactly 16 bytes by raising ValueError.
    Returns False for uppercase or malformed expected_commitment or mismatched digest.
    """
    _validate_salt(salt)
    if not is_lowercase_hex(expected_commitment, expected_bytes=32):
        return False
    actual = compute_commitment(record, salt)
    return hmac.compare_digest(actual, expected_commitment)


def generate_keypair() -> tuple[bytes, bytes]:
    """Generate an Ed25519 keypair returning (raw_private_32B, raw_public_32B)."""
    priv = Ed25519PrivateKey.generate()
    priv_bytes = priv.private_bytes(
        encoding=serialization.Encoding.Raw,
        format=serialization.PrivateFormat.Raw,
        encryption_algorithm=serialization.NoEncryption(),
    )
    pub_bytes = priv.public_key().public_bytes(
        encoding=serialization.Encoding.Raw,
        format=serialization.PublicFormat.Raw,
    )
    return priv_bytes, pub_bytes


def sign_ed25519(private_key: bytes, message: bytes) -> bytes:
    """Sign message using a raw 32-byte Ed25519 private key."""
    if len(private_key) != 32:
        raise ValueError("Ed25519 private key must be 32 bytes")
    key = Ed25519PrivateKey.from_private_bytes(private_key)
    return key.sign(message)


def verify_ed25519(public_key: bytes, message: bytes, signature: bytes) -> bool:
    """Verify an Ed25519 signature using a raw 32-byte public key."""
    if len(public_key) != 32 or len(signature) != 64:
        return False
    try:
        key = Ed25519PublicKey.from_public_bytes(public_key)
        key.verify(signature, message)
        return True
    except (InvalidSignature, ValueError):
        return False
