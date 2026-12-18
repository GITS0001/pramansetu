"""Deterministic JSON canonicalization (RFC 8785 / JCS subset).

Cross-language guarantees between Python and TypeScript:
- Allowed types: dict (ASCII string keys), list, str (no lone surrogates),
  int within [-(2^53 - 1), 2^53 - 1], bool, None.
- Rejected: float (including NaN/Inf), non-ASCII dict keys, out-of-range ints,
  lone UTF-16 surrogates, and any other Python types.
"""

from __future__ import annotations

import json
from typing import Any

MAX_SAFE_INT = (1 << 53) - 1
MIN_SAFE_INT = -MAX_SAFE_INT


class CanonicalizationError(ValueError):
    """Raised when a value cannot be canonically serialized."""


def _validate_string(value: str, *, require_ascii: bool = False) -> None:
    """Validate that a string contains no lone surrogates (and optionally is ASCII)."""
    if require_ascii and not value.isascii():
        raise CanonicalizationError(f"Non-ASCII dict key rejected: {value!r}")
    for ch in value:
        code = ord(ch)
        if 0xD800 <= code <= 0xDFFF:
            raise CanonicalizationError(f"Lone surrogate U+{code:04X} rejected")


def validate_canonical_value(obj: Any) -> None:
    """Recursively validate that obj conforms to PramanSetu's canonical JSON subset."""
    if obj is None or isinstance(obj, bool):
        return
    if isinstance(obj, int):
        if obj < MIN_SAFE_INT or obj > MAX_SAFE_INT:
            raise CanonicalizationError(
                f"Integer {obj} outside safe JS range [{MIN_SAFE_INT}, {MAX_SAFE_INT}]"
            )
        return
    if isinstance(obj, float):
        raise CanonicalizationError(f"Float values are rejected in canonical JSON: {obj!r}")
    if isinstance(obj, str):
        _validate_string(obj, require_ascii=False)
        return
    if isinstance(obj, list):
        for item in obj:
            validate_canonical_value(item)
        return
    if isinstance(obj, dict):
        for k, v in obj.items():
            if not isinstance(k, str):
                raise CanonicalizationError(f"Dict key must be str, got {type(k).__name__}")
            _validate_string(k, require_ascii=True)
            validate_canonical_value(v)
        return
    raise CanonicalizationError(f"Unsupported type in canonical JSON: {type(obj).__name__}")


def canonical_str(obj: Any) -> str:
    """Validate and serialize obj into deterministic compact JSON text."""
    validate_canonical_value(obj)
    return json.dumps(
        obj,
        sort_keys=True,
        separators=(",", ":"),
        ensure_ascii=False,
        allow_nan=False,
    )


def canonical_dumps(obj: Any) -> bytes:
    """Validate and serialize obj into deterministic UTF-8 JSON bytes (RFC 8785 style)."""
    return canonical_str(obj).encode("utf-8")
