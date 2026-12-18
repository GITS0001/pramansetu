"""Key lifecycle: registrar-signed key events, key history derivation, and key status.

Source of truth is the LOG ENTRIES. Everything here decides by LOG ORDER (entry index) only,
never by ``claimed_date``, ``log_time`` or any issuer-supplied timestamp.

Key events are ordinary log entries of kind ``key_enroll`` / ``key_revoke`` that are signed by a
separate pinned REGISTRAR key (never by a department key):

    key_id      the REGISTRAR key id (the signer)
    dept        the target department
    ref         "key:<target_key_id>"
    commitment  SHA-256 of the target public key bytes (lowercase hex)
    version     1 for key_enroll;  2 (prev_version 1) for key_revoke
    compromised_from_index   optional, key_revoke only

Trust rule for a department entry at log index ``i`` signed by key ``K``:

    valid  iff  K has an enroll index e with e < i   AND   K has no revoke index r with r <= i.

Key ids are never reused: enrolling an existing or revoked key id is rejected, and nothing may
follow a key_revoke for that ref.
"""

from __future__ import annotations

from typing import Any, Mapping, MutableMapping, Sequence

from pramansetu_core.crypto import sha256_hex
from pramansetu_core.entries import (
    EntryValidationError,
    build_entry,
    validate_entry_structure,
    verify_entry_signature,
)

KEY_EVENT_KINDS = ("key_enroll", "key_revoke")
KEY_REF_PREFIX = "key:"

# ---- Violation reasons (exact strings; the monitor reports these in BAD_ISSUER_SIGNATURE) ----
REASON_NOT_REGISTRAR = "key event not signed by registrar"
REASON_REENROLLED = "re-enrolled key id"
REASON_AFTER_KEY_REVOKE = "entry after key_revoke"
REASON_SIGNED_AFTER_REVOCATION = "signed after revocation"
REASON_SIGNED_BEFORE_ENROLMENT = "signed before enrolment"
REASON_UNKNOWN_KEY = "signed by unknown key"
REASON_MALFORMED = "malformed key event"  # may be followed by ": <detail>"
REASON_PUBLISHED_NOT_ENROLLED = "published key not enrolled in log history"
REASON_PUBLISHED_MISMATCH = "published key does not match logged commitment"

# ---- Key status values ----
STATUS_ACTIVE = "active_at_log_index"
STATUS_SUSPECT_WINDOW = "suspect_window"
STATUS_REVOKED_BEFORE_ENTRY = "revoked_before_entry"
STATUS_NOT_YET_ENROLLED = "not_yet_enrolled"
STATUS_UNKNOWN = "unknown"
KEY_STATUSES = (
    STATUS_ACTIVE,
    STATUS_SUSPECT_WINDOW,
    STATUS_REVOKED_BEFORE_ENTRY,
    STATUS_NOT_YET_ENROLLED,
    STATUS_UNKNOWN,
)

KeyRecord = dict[str, Any]
KeyTable = dict[str, KeyRecord]


def key_ref(target_key_id: str) -> str:
    """Return the log ref used for a target key's events: ``key:<target_key_id>``."""
    if not isinstance(target_key_id, str) or not target_key_id:
        raise ValueError("target_key_id must be a non-empty string")
    return f"{KEY_REF_PREFIX}{target_key_id}"


def target_key_id_from_ref(ref: Any) -> str | None:
    """Extract the target key id from a ``key:<id>`` ref, or None if malformed."""
    if isinstance(ref, str) and ref.startswith(KEY_REF_PREFIX) and len(ref) > len(KEY_REF_PREFIX):
        return ref[len(KEY_REF_PREFIX) :]
    return None


def public_key_commitment(public_key: bytes) -> str:
    """Return SHA-256 of the raw 32-byte public key as lowercase hex."""
    if not isinstance(public_key, (bytes, bytearray)) or len(public_key) != 32:
        raise ValueError("public_key must be exactly 32 bytes")
    return sha256_hex(bytes(public_key))


def build_key_enroll(
    *,
    registrar_key_id: str,
    registrar_private_key: bytes,
    dept: str,
    target_key_id: str,
    target_public_key: bytes,
    claimed_date: str,
) -> dict[str, Any]:
    """Build and registrar-sign a key_enroll entry (without log_time)."""
    return build_entry(
        commitment=public_key_commitment(target_public_key),
        dept=dept,
        key_id=registrar_key_id,
        ref=key_ref(target_key_id),
        version=1,
        claimed_date=claimed_date,
        kind="key_enroll",
        prev_version=None,
        private_key=registrar_private_key,
    )


def build_key_revoke(
    *,
    registrar_key_id: str,
    registrar_private_key: bytes,
    dept: str,
    target_key_id: str,
    target_public_key: bytes,
    claimed_date: str,
    compromised_from_index: int | None = None,
) -> dict[str, Any]:
    """Build and registrar-sign a key_revoke entry (without log_time)."""
    return build_entry(
        commitment=public_key_commitment(target_public_key),
        dept=dept,
        key_id=registrar_key_id,
        ref=key_ref(target_key_id),
        version=2,
        claimed_date=claimed_date,
        kind="key_revoke",
        prev_version=1,
        private_key=registrar_private_key,
        compromised_from_index=compromised_from_index,
    )


def _malformed(detail: str) -> str:
    return f"{REASON_MALFORMED}: {detail}"


def apply_key_event(
    keys: MutableMapping[str, KeyRecord],
    entry: Mapping[str, Any],
    index: int,
    *,
    registrar_key_id: str,
    registrar_pub: bytes,
) -> str | None:
    """Validate ``entry`` (at log ``index``) as a key event and, if valid, apply it to ``keys``.

    Returns None on success or the violation reason (an exact REASON_* string; malformed events
    return ``"malformed key event: <detail>"``). An invalid event is never applied.
    """
    try:
        validate_entry_structure(dict(entry))
    except EntryValidationError as exc:
        return _malformed(str(exc))
    kind = entry["kind"]
    if kind not in KEY_EVENT_KINDS:
        return _malformed(f"kind {kind!r} is not a key event")

    if entry["key_id"] != registrar_key_id or not verify_entry_signature(dict(entry), registrar_pub):
        return REASON_NOT_REGISTRAR

    target = target_key_id_from_ref(entry["ref"])
    if target is None:
        return _malformed("ref must be 'key:<target_key_id>'")
    rec = keys.get(target)

    if kind == "key_enroll":
        if entry["version"] != 1 or entry["prev_version"] is not None:
            return _malformed("key_enroll must have version 1 and prev_version null")
        if rec is not None:
            return REASON_REENROLLED  # existing OR revoked key id: ids are never reused
        keys[target] = {
            "key_id": target,
            "dept": entry["dept"],
            "commitment": entry["commitment"],
            "enrolled_index": index,
            "revoked_index": None,
            "compromised_from_index": None,
        }
        return None

    # key_revoke
    if entry["version"] != 2 or entry["prev_version"] != 1:
        return _malformed("key_revoke must have version 2 and prev_version 1")
    if rec is None:
        return _malformed("key_revoke for a key that was never enrolled")
    if rec["revoked_index"] is not None:
        return REASON_AFTER_KEY_REVOKE  # nothing may follow a key_revoke for that ref
    if entry["dept"] != rec["dept"]:
        return _malformed("key_revoke dept differs from key_enroll dept")
    if entry["commitment"] != rec["commitment"]:
        return _malformed("key_revoke commitment differs from key_enroll commitment")
    cfi = entry.get("compromised_from_index")
    if cfi is not None and not (rec["enrolled_index"] < cfi <= index):
        return _malformed("compromised_from_index must satisfy enrolled_index < value <= revoke index")
    rec["revoked_index"] = index
    rec["compromised_from_index"] = cfi
    return None


def derive_key_history(
    entries: Sequence[Mapping[str, Any]],
    *,
    registrar_key_id: str,
    registrar_pub: bytes,
) -> dict[str, Any]:
    """Derive key history from log entries (in log order).

    Returns ``{"keys": {key_id: record}, "violations": [{"index", "ref", "kind", "reason"}]}``.
    Non-key entries are ignored here (use check_department_entry for those). Invalid key events
    are reported as violations and NOT applied.
    """
    keys: KeyTable = {}
    violations: list[dict[str, Any]] = []
    for index, entry in enumerate(entries):
        if entry.get("kind") not in KEY_EVENT_KINDS:
            continue
        reason = apply_key_event(
            keys, entry, index, registrar_key_id=registrar_key_id, registrar_pub=registrar_pub
        )
        if reason is not None:
            violations.append(
                {"index": index, "ref": entry.get("ref"), "kind": entry.get("kind"), "reason": reason}
            )
    return {"keys": keys, "violations": violations}


def key_status(keys: Mapping[str, Mapping[str, Any]], key_id: str, entry_index: int) -> str:
    """Return the status of ``key_id`` for an entry at log index ``entry_index`` (LOG ORDER only).

    - not in history / unusable record      -> unknown
    - enrolled_index >= entry_index         -> not_yet_enrolled
    - revoked_index <= entry_index          -> revoked_before_entry
    - compromised_from_index <= entry_index -> suspect_window  (still cryptographically valid)
    - otherwise                             -> active_at_log_index
    """
    rec = keys.get(key_id) if isinstance(key_id, str) else None
    if rec is None:
        return STATUS_UNKNOWN
    enrolled = rec.get("enrolled_index")
    if isinstance(enrolled, bool) or not isinstance(enrolled, int):
        return STATUS_UNKNOWN
    if isinstance(entry_index, bool) or not isinstance(entry_index, int):
        return STATUS_UNKNOWN
    if enrolled >= entry_index:
        return STATUS_NOT_YET_ENROLLED
    revoked = rec.get("revoked_index")
    if isinstance(revoked, int) and not isinstance(revoked, bool) and revoked <= entry_index:
        return STATUS_REVOKED_BEFORE_ENTRY
    cfi = rec.get("compromised_from_index")
    if isinstance(cfi, int) and not isinstance(cfi, bool) and cfi <= entry_index:
        return STATUS_SUSPECT_WINDOW
    return STATUS_ACTIVE


def is_status_acceptable(status: str) -> bool:
    """True for statuses whose signature is cryptographically acceptable (suspect still needs review)."""
    return status in (STATUS_ACTIVE, STATUS_SUSPECT_WINDOW)


def check_department_entry(
    keys: Mapping[str, Mapping[str, Any]], entry: Mapping[str, Any], index: int
) -> str | None:
    """Return the violation reason for a department entry at ``index``, or None if acceptable.

    suspect_window is NOT a violation (it is flagged separately by key_status).
    """
    status = key_status(keys, entry.get("key_id", ""), index)
    if status == STATUS_UNKNOWN:
        return REASON_UNKNOWN_KEY
    if status == STATUS_NOT_YET_ENROLLED:
        return REASON_SIGNED_BEFORE_ENROLMENT
    if status == STATUS_REVOKED_BEFORE_ENTRY:
        return REASON_SIGNED_AFTER_REVOCATION
    return None


def verify_published_keys(
    keys: Mapping[str, Mapping[str, Any]], published: Mapping[str, str]
) -> list[dict[str, Any]]:
    """Check public keys published by a log service against the logged commitments.

    ``published`` maps key_id -> public key hex. Each must be enrolled in the derived history and
    must hash (SHA-256 of the raw bytes) to the commitment logged at its enrolled index.
    """
    problems: list[dict[str, Any]] = []
    for key_id, pub_hex in published.items():
        rec = keys.get(key_id)
        if rec is None:
            problems.append({"key_id": key_id, "reason": REASON_PUBLISHED_NOT_ENROLLED})
            continue
        try:
            ok = sha256_hex(bytes.fromhex(pub_hex)) == rec["commitment"] and len(pub_hex) == 64
        except (ValueError, TypeError):
            ok = False
        if not ok or pub_hex != pub_hex.lower():
            problems.append({"key_id": key_id, "reason": REASON_PUBLISHED_MISMATCH})
    return problems


def build_issuer_keys(
    keys: Mapping[str, Mapping[str, Any]], published: Mapping[str, str]
) -> dict[str, dict[str, Any]]:
    """Build the trust-bundle ``issuer_keys`` table from derived history and published keys.

    Only keys whose published public key matches the logged commitment are included.
    """
    bad = {p["key_id"] for p in verify_published_keys(keys, published)}
    out: dict[str, dict[str, Any]] = {}
    for key_id, pub_hex in published.items():
        rec = keys.get(key_id)
        if rec is None or key_id in bad:
            continue
        out[key_id] = {
            "public_key_hex": pub_hex,
            "enrolled_index": rec["enrolled_index"],
            "revoked_index": rec["revoked_index"],
            "compromised_from_index": rec["compromised_from_index"],
        }
    return out
