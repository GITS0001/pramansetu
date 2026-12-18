"""Log entry construction, validation, versioning, and correction chains."""

from __future__ import annotations

import re
from datetime import datetime, timezone
from typing import Any, Callable, Sequence

from pramansetu_core.canonical import canonical_dumps
from pramansetu_core.crypto import is_lowercase_hex, parse_lowercase_hex, sign_ed25519, verify_ed25519
from pramansetu_core.merkle import hash_leaf

VALID_KINDS = ("issue", "correct", "revoke", "key_enroll", "key_revoke")
RECORD_CHAIN_KINDS = ("issue", "correct", "revoke")

_ISO_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
_UTC_TIMESTAMP_RE = re.compile(r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$")


class EntryValidationError(ValueError):
    """Raised when a log entry or correction chain violates format or linking rules."""


def utc_now_iso(clock: Callable[[], datetime] | None = None) -> str:
    """Return current UTC timestamp formatted as YYYY-MM-DDTHH:MM:SSZ."""
    now = clock() if clock is not None else datetime.now(timezone.utc)
    if now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)
    else:
        now = now.astimezone(timezone.utc)
    return now.strftime("%Y-%m-%dT%H:%M:%SZ")


def is_valid_iso_date(value: str) -> bool:
    """Validate YYYY-MM-DD calendar date."""
    if not isinstance(value, str) or not _ISO_DATE_RE.match(value):
        return False
    try:
        datetime.strptime(value, "%Y-%m-%d")
        return True
    except ValueError:
        return False


def is_valid_utc_timestamp(value: str) -> bool:
    """Validate YYYY-MM-DDTHH:MM:SSZ UTC timestamp."""
    if not isinstance(value, str) or not _UTC_TIMESTAMP_RE.match(value):
        return False
    try:
        datetime.strptime(value, "%Y-%m-%dT%H:%M:%SZ")
        return True
    except ValueError:
        return False


def entry_signing_payload(entry: dict[str, Any]) -> bytes:
    """Return canonical JSON bytes of all entry fields except sig and log_time."""
    payload = {k: v for k, v in entry.items() if k not in ("sig", "log_time")}
    return canonical_dumps(payload)


def validate_entry_structure(entry: dict[str, Any], *, require_log_time: bool = False) -> None:
    """Validate required fields, types, and formats of a log entry.

    TODO(stretch): Implement key_enroll and key_revoke semantics for key rotation.
    """
    required = ("commitment", "dept", "key_id", "ref", "version", "claimed_date", "kind", "prev_version", "sig")
    for field in required:
        if field not in entry:
            raise EntryValidationError(f"Missing required field: {field}")

    if not is_lowercase_hex(entry["commitment"], expected_bytes=32):
        raise EntryValidationError("commitment must be 64-char lowercase hex")
    for str_field in ("dept", "key_id", "ref"):
        val = entry[str_field]
        if not isinstance(val, str) or not val:
            raise EntryValidationError(f"{str_field} must be a non-empty string")

    version = entry["version"]
    if isinstance(version, bool) or not isinstance(version, int) or version < 1:
        raise EntryValidationError("version must be an integer >= 1")

    if not is_valid_iso_date(entry["claimed_date"]):
        raise EntryValidationError("claimed_date must be YYYY-MM-DD")

    if entry["kind"] not in VALID_KINDS:
        raise EntryValidationError(f"Invalid kind: {entry['kind']!r}")

    prev_version = entry["prev_version"]
    if prev_version is not None:
        if isinstance(prev_version, bool) or not isinstance(prev_version, int) or prev_version < 1:
            raise EntryValidationError("prev_version must be null or an integer >= 1")

    if not is_lowercase_hex(entry["sig"], expected_bytes=64):
        raise EntryValidationError("sig must be 128-char lowercase hex")

    # Optional field, present ONLY on key_revoke. Absent otherwise, so existing entries hash unchanged.
    if "compromised_from_index" in entry:
        cfi = entry["compromised_from_index"]
        if entry["kind"] != "key_revoke":
            raise EntryValidationError("compromised_from_index is only allowed on kind 'key_revoke'")
        if isinstance(cfi, bool) or not isinstance(cfi, int) or cfi < 0:
            raise EntryValidationError("compromised_from_index must be an integer >= 0")

    if "log_time" in entry:
        if not is_valid_utc_timestamp(entry["log_time"]):
            raise EntryValidationError("log_time must be YYYY-MM-DDTHH:MM:SSZ")
    elif require_log_time:
        raise EntryValidationError("Missing required field: log_time")


def build_entry(
    *,
    commitment: str,
    dept: str,
    key_id: str,
    ref: str,
    version: int,
    claimed_date: str,
    kind: str,
    prev_version: int | None,
    private_key: bytes,
    compromised_from_index: int | None = None,
) -> dict[str, Any]:
    """Construct and Ed25519-sign a log entry (without log_time).

    compromised_from_index is only for kind 'key_revoke'. When None the field is OMITTED
    entirely (never serialized as null), so entries without it are byte-identical to before.
    """
    entry: dict[str, Any] = {
        "commitment": commitment,
        "dept": dept,
        "key_id": key_id,
        "ref": ref,
        "version": version,
        "claimed_date": claimed_date,
        "kind": kind,
        "prev_version": prev_version,
    }
    if compromised_from_index is not None:
        entry["compromised_from_index"] = compromised_from_index
    sig = sign_ed25519(private_key, entry_signing_payload(entry))
    entry["sig"] = sig.hex()
    validate_entry_structure(entry, require_log_time=False)
    return entry


def append_log_time(
    entry: dict[str, Any],
    log_time: str | None = None,
    *,
    clock: Callable[[], datetime] | None = None,
) -> dict[str, Any]:
    """Return a copy of entry with log_time set to a UTC YYYY-MM-DDTHH:MM:SSZ timestamp."""
    ts = log_time if log_time is not None else utc_now_iso(clock=clock)
    if not is_valid_utc_timestamp(ts):
        raise EntryValidationError(f"Invalid log_time: {ts!r}")
    updated = dict(entry)
    updated["log_time"] = ts
    return updated


def verify_entry_signature(entry: dict[str, Any], issuer_pub: bytes) -> bool:
    """Verify the issuer Ed25519 signature over entry_signing_payload(entry)."""
    try:
        sig_bytes = parse_lowercase_hex(entry.get("sig", ""), expected_bytes=64, name="sig")
    except ValueError:
        return False
    return verify_ed25519(issuer_pub, entry_signing_payload(entry), sig_bytes)


def hash_log_entry(entry: dict[str, Any]) -> bytes:
    """Compute RFC 6962 leaf hash over canonical(full entry) including sig and log_time."""
    return hash_leaf(canonical_dumps(entry))


def validate_correction_chain(entries: Sequence[dict[str, Any]]) -> None:
    """Validate version and prev_version linking for a single ref's issue/correct/revoke chain.

    Applies per ref to kinds ('issue', 'correct', 'revoke') only.
    TODO(stretch): Handle key_enroll / key_revoke chains separately.
    """
    chain = [e for e in entries if e.get("kind") in RECORD_CHAIN_KINDS]
    if not chain:
        raise EntryValidationError("Chain contains no issue/correct/revoke entries")

    refs = {e.get("ref") for e in chain}
    if len(refs) != 1:
        raise EntryValidationError("All entries in a correction chain must share the same ref")

    revoked = False
    for idx, entry in enumerate(chain):
        validate_entry_structure(entry, require_log_time=False)
        kind = entry["kind"]
        version = entry["version"]
        prev_version = entry["prev_version"]

        if revoked:
            raise EntryValidationError("No entries allowed after revoke")

        if idx == 0:
            if kind != "issue":
                raise EntryValidationError("First entry in chain must be 'issue'")
            if version != 1 or prev_version is not None:
                raise EntryValidationError("Initial 'issue' entry must have version=1 and prev_version=None")
        else:
            expected_version = chain[idx - 1]["version"] + 1
            if kind == "issue":
                raise EntryValidationError("Duplicate 'issue' in correction chain")
            if version != expected_version:
                raise EntryValidationError(f"Expected version {expected_version}, got {version}")
            if prev_version != chain[idx - 1]["version"]:
                raise EntryValidationError(
                    f"Expected prev_version {chain[idx - 1]['version']}, got {prev_version}"
                )
            if kind == "revoke":
                revoked = True
