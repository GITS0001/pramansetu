"""Unit tests for cryptographic primitives."""

import pytest

from pramansetu_core.crypto import (
    compute_commitment,
    generate_keypair,
    generate_salt,
    is_lowercase_hex,
    parse_lowercase_hex,
    sha256,
    sha256_hex,
    sign_ed25519,
    verify_commitment,
    verify_ed25519,
)


def test_sha256_empty() -> None:
    expected = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    assert sha256_hex(b"") == expected
    assert sha256(b"") == bytes.fromhex(expected)


def test_lowercase_hex_validation() -> None:
    assert is_lowercase_hex("deadbeef", expected_bytes=4)
    assert not is_lowercase_hex("DEADBEEF", expected_bytes=4)
    assert not is_lowercase_hex("deadbee", expected_bytes=4)
    assert not is_lowercase_hex("deadbeef00", expected_bytes=4)
    with pytest.raises(ValueError):
        parse_lowercase_hex("DEADBEEF")


def test_commitment_valid_and_negative() -> None:
    record = {"id": "REC-1", "owner": "Asha Devi", "area_sq_m": 240}
    salt = generate_salt()
    assert len(salt) == 16
    c = compute_commitment(record, salt)
    assert verify_commitment(record, salt, c)

    # Tampered record
    assert not verify_commitment({"id": "REC-1", "owner": "Asha Devi", "area_sq_m": 241}, salt, c)

    # Tampered salt (flipped bit)
    bad_salt = bytes([salt[0] ^ 1]) + salt[1:]
    assert not verify_commitment(record, bad_salt, c)

    # Uppercase commitment rejected
    assert not verify_commitment(record, salt, c.upper())


@pytest.mark.parametrize("bad_salt", [b"", b"short", b"x" * 15, b"x" * 17, b"x" * 32])
def test_commitment_rejects_non_16_byte_salt(bad_salt: bytes) -> None:
    record = {"id": "REC-1"}
    with pytest.raises(ValueError, match="16 bytes"):
        compute_commitment(record, bad_salt)
    with pytest.raises(ValueError, match="16 bytes"):
        verify_commitment(record, bad_salt, "00" * 32)


def test_ed25519_sign_and_verify() -> None:
    priv, pub = generate_keypair()
    msg = b"pramansetu-test-message"
    sig = sign_ed25519(priv, msg)
    assert len(sig) == 64
    assert verify_ed25519(pub, msg, sig)

    # Tampered message
    assert not verify_ed25519(pub, b"pramansetu-test-messagf", sig)

    # Flipped bit in signature
    bad_sig = bytes([sig[0] ^ 0x01]) + sig[1:]
    assert not verify_ed25519(pub, msg, bad_sig)

    # Wrong public key
    _, other_pub = generate_keypair()
    assert not verify_ed25519(other_pub, msg, sig)

    # Malformed lengths
    assert not verify_ed25519(pub[:31], msg, sig)
    assert not verify_ed25519(pub, msg, sig[:63])
