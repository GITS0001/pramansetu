"""Compact QR proof package encoding/decoding (PSP1: CBOR + raw deflate + base64url)."""

from __future__ import annotations

import base64
import copy
import json
import zlib
from pathlib import Path
from typing import Any

import cbor2
import jsonschema
from referencing import Registry, Resource

from pramansetu_core.crypto import parse_lowercase_hex

PSP1_PREFIX = "PSP1:"
QR_MAX_BYTES = 1800

_SCHEMAS_DIR = Path(__file__).resolve().parents[1] / "shared" / "schemas"


class PackagingError(ValueError):
    """Raised when a compact PSP1 proof package cannot be encoded or decoded."""


def _load_validator() -> jsonschema.Draft202012Validator:
    entry_schema = json.loads((_SCHEMAS_DIR / "log_entry.schema.json").read_text(encoding="utf-8"))
    cp_schema = json.loads((_SCHEMAS_DIR / "checkpoint.schema.json").read_text(encoding="utf-8"))
    pkg_schema = json.loads((_SCHEMAS_DIR / "proof_package.schema.json").read_text(encoding="utf-8"))
    registry = Registry().with_resources(
        [
            ("log_entry.schema.json", Resource.from_contents(entry_schema)),
            ("checkpoint.schema.json", Resource.from_contents(cp_schema)),
        ]
    )
    return jsonschema.Draft202012Validator(pkg_schema, registry=registry)


_VALIDATOR = _load_validator()


def encode_package(package: dict[str, Any]) -> str:
    """Encode a proof package dict into a compact 'PSP1:<base64url>' string."""
    try:
        _VALIDATOR.validate(package)
    except jsonschema.ValidationError as exc:
        raise PackagingError(f"Invalid proof package: {exc.message}") from exc

    compact = copy.deepcopy(package)
    compact["salt"] = parse_lowercase_hex(compact["salt"], expected_bytes=16, name="salt")
    compact["issuer_pub"] = parse_lowercase_hex(compact["issuer_pub"], expected_bytes=32, name="issuer_pub")
    compact["log_pub"] = parse_lowercase_hex(compact["log_pub"], expected_bytes=32, name="log_pub")
    compact["proof"] = [
        parse_lowercase_hex(p, expected_bytes=32, name=f"proof[{i}]")
        for i, p in enumerate(compact["proof"])
    ]
    compact["entry"]["commitment"] = parse_lowercase_hex(
        compact["entry"]["commitment"], expected_bytes=32, name="entry.commitment"
    )
    compact["entry"]["sig"] = parse_lowercase_hex(
        compact["entry"]["sig"], expected_bytes=64, name="entry.sig"
    )
    compact["checkpoint"]["root"] = parse_lowercase_hex(
        compact["checkpoint"]["root"], expected_bytes=32, name="checkpoint.root"
    )
    compact["checkpoint"]["sig"] = parse_lowercase_hex(
        compact["checkpoint"]["sig"], expected_bytes=64, name="checkpoint.sig"
    )
    if "witness_cosignatures" in compact and isinstance(compact["witness_cosignatures"], list):
        for i, cosig in enumerate(compact["witness_cosignatures"]):
            cosig["sig"] = parse_lowercase_hex(cosig["sig"], expected_bytes=64, name=f"witness_cosignatures[{i}].sig")

    cbor_bytes = cbor2.dumps(compact, canonical=True)
    compressor = zlib.compressobj(level=9, wbits=-15)
    deflated = compressor.compress(cbor_bytes) + compressor.flush()
    b64 = base64.urlsafe_b64encode(deflated).rstrip(b"=").decode("ascii")
    return f"{PSP1_PREFIX}{b64}"


def _bytes_to_hex(val: Any, expected_len: int, name: str) -> str:
    if not isinstance(val, (bytes, bytearray)) or len(val) != expected_len:
        raise PackagingError(f"Expected {expected_len} bytes for {name}")
    return bytes(val).hex()


def decode_package(encoded: str) -> dict[str, Any]:
    """Decode a 'PSP1:' compact proof package string and validate against proof_package.schema.json."""
    if not isinstance(encoded, str) or not encoded.startswith(PSP1_PREFIX):
        raise PackagingError("Encoded package must start with 'PSP1:'")

    b64_part = encoded[len(PSP1_PREFIX) :]
    if not b64_part:
        raise PackagingError("Empty PSP1 payload")

    pad_len = (-len(b64_part)) % 4
    try:
        compressed = base64.urlsafe_b64decode(b64_part + ("=" * pad_len))
        cbor_bytes = zlib.decompress(compressed, wbits=-15)
        raw = cbor2.loads(cbor_bytes)
    except Exception as exc:
        raise PackagingError(f"Failed to decode PSP1 payload: {exc}") from exc

    if not isinstance(raw, dict):
        raise PackagingError("Decoded CBOR payload must be a map")

    try:
        pkg = copy.deepcopy(raw)
        pkg["salt"] = _bytes_to_hex(pkg.get("salt"), 16, "salt")
        pkg["issuer_pub"] = _bytes_to_hex(pkg.get("issuer_pub"), 32, "issuer_pub")
        pkg["log_pub"] = _bytes_to_hex(pkg.get("log_pub"), 32, "log_pub")
        proof_raw = pkg.get("proof")
        if not isinstance(proof_raw, list):
            raise PackagingError("proof must be a list")
        pkg["proof"] = [_bytes_to_hex(p, 32, f"proof[{i}]") for i, p in enumerate(proof_raw)]

        entry = pkg.get("entry")
        if not isinstance(entry, dict):
            raise PackagingError("entry must be a map")
        entry["commitment"] = _bytes_to_hex(entry.get("commitment"), 32, "entry.commitment")
        entry["sig"] = _bytes_to_hex(entry.get("sig"), 64, "entry.sig")

        cp = pkg.get("checkpoint")
        if not isinstance(cp, dict):
            raise PackagingError("checkpoint must be a map")
        cp["root"] = _bytes_to_hex(cp.get("root"), 32, "checkpoint.root")
        cp["sig"] = _bytes_to_hex(cp.get("sig"), 64, "checkpoint.sig")

        if "witness_cosignatures" in pkg and pkg["witness_cosignatures"] is not None:
            if not isinstance(pkg["witness_cosignatures"], list):
                raise PackagingError("witness_cosignatures must be a list")
            for i, cosig in enumerate(pkg["witness_cosignatures"]):
                if not isinstance(cosig, dict):
                    raise PackagingError(f"witness_cosignatures[{i}] must be a map")
                cosig["sig"] = _bytes_to_hex(cosig.get("sig"), 64, f"witness_cosignatures[{i}].sig")

        _VALIDATOR.validate(pkg)
    except PackagingError:
        raise
    except Exception as exc:
        raise PackagingError(f"Decoded package failed schema validation: {exc}") from exc

    return pkg
