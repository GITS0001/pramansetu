"""End-to-end proof package verification for PramanSetu."""

from __future__ import annotations

import hmac
from typing import Any, Mapping

from pramansetu_core.checkpoint import verify_checkpoint, verify_cosignature
from pramansetu_core.crypto import parse_lowercase_hex, verify_commitment
from pramansetu_core.entries import (
    EntryValidationError,
    hash_log_entry,
    validate_entry_structure,
    verify_entry_signature,
)
from pramansetu_core.keys import (
    STATUS_NOT_YET_ENROLLED,
    STATUS_REVOKED_BEFORE_ENTRY,
    STATUS_SUSPECT_WINDOW,
    STATUS_UNKNOWN,
)
from pramansetu_core.keys import key_status as compute_key_status
from pramansetu_core.merkle import verify_inclusion

HONESTY_STATEMENT = (
    "A valid proof means this record was logged and has remained unchanged since "
    "its checkpoint; it does NOT prove the record is factually true, legally valid, "
    "or globally consistent with unseen log views."
)

UNVERIFIED_KEYS_NOTICE = (
    "WARNING: No trusted keys were supplied; issuer_pub and log_pub came from the "
    "proof package itself and are unverified."
)


def _normalize_pub_hex(pub: str | bytes, name: str) -> str:
    if isinstance(pub, (bytes, bytearray)):
        if len(pub) != 32:
            raise ValueError(f"{name} must be 32 bytes")
        return bytes(pub).hex()
    parse_lowercase_hex(pub, expected_bytes=32, name=name)
    return pub


def verify_package(
    package: dict[str, Any],
    *,
    trusted_log_pub: str | bytes | None = None,
    trusted_issuer_pubs: Mapping[str, str | bytes] | None = None,
    trusted_witness_pubs: Mapping[str, str | bytes] | None = None,
    witness_threshold: int | None = None,
    trusted_issuer_keys: Mapping[str, Mapping[str, Any]] | None = None,
    bundle_checkpoint_size: int | None = None,
) -> dict[str, Any]:
    """Verify a complete PramanSetu proof package offline.

    Returns a dict with:
      - valid (bool): True iff all cryptographic checks (and trusted-key/quorum checks, if supplied) pass.
      - checks (dict): Per-check booleans (and keys_trusted / witness_quorum: bool | None).
      - keys_verified (bool): True only when trusted keys were supplied and matched.
      - honesty_statement (str): Scope and limits of what a valid proof guarantees.
      - errors (list[str]): Human-readable failure reasons.
      - key_status (str): active_at_log_index | suspect_window | revoked_before_entry |
        not_yet_enrolled | unknown. Decided by LOG ORDER from ``trusted_issuer_keys``
        ({key_id: {public_key_hex, enrolled_index, revoked_index, compromised_from_index}});
        a flat ``trusted_issuer_pubs`` has no indexes, so the status is "unknown" (never "active").
      - key_history_outdated (bool): True when the package checkpoint is larger than
        ``bundle_checkpoint_size`` (or that size is missing): the key history may be outdated.
    """
    errors: list[str] = []
    checks: dict[str, bool | None] = {
        "commitment": False,
        "entry_structure": False,
        "issuer_sig": False,
        "checkpoint_sig": False,
        "index_bounds": False,
        "inclusion_proof": False,
        "keys_trusted": None,
        "witness_quorum": None,
    }

    required_top = ("record", "salt", "entry", "index", "proof", "checkpoint", "issuer_pub", "log_pub")
    missing = [k for k in required_top if k not in package]
    if missing:
        errors.append(f"Missing package fields: {', '.join(missing)}")
        return {
            "valid": False,
            "checks": checks,
            "keys_verified": False,
            "honesty_statement": HONESTY_STATEMENT,
            "errors": errors,
            "key_status": STATUS_UNKNOWN,
            "key_history_outdated": False,
            "key_status_notes": [],
        }

    record = package["record"]
    entry = package["entry"]
    index = package["index"]
    proof_hex = package["proof"]
    checkpoint = package["checkpoint"]

    # Parse binary hex fields
    salt_bytes: bytes | None = None
    issuer_pub_bytes: bytes | None = None
    log_pub_bytes: bytes | None = None
    proof_bytes: list[bytes] | None = None

    try:
        salt_bytes = parse_lowercase_hex(package["salt"], expected_bytes=16, name="salt")
    except ValueError as exc:
        errors.append(str(exc))

    try:
        issuer_pub_bytes = parse_lowercase_hex(package["issuer_pub"], expected_bytes=32, name="issuer_pub")
    except ValueError as exc:
        errors.append(str(exc))

    try:
        log_pub_bytes = parse_lowercase_hex(package["log_pub"], expected_bytes=32, name="log_pub")
    except ValueError as exc:
        errors.append(str(exc))

    if isinstance(proof_hex, list):
        try:
            proof_bytes = [
                parse_lowercase_hex(p, expected_bytes=32, name=f"proof[{i}]")
                for i, p in enumerate(proof_hex)
            ]
        except ValueError as exc:
            errors.append(str(exc))
    else:
        errors.append("proof must be a list of 64-char lowercase hex strings")

    # 1. Entry structure
    if isinstance(entry, dict):
        try:
            validate_entry_structure(entry, require_log_time=True)
            checks["entry_structure"] = True
        except EntryValidationError as exc:
            errors.append(f"entry_structure: {exc}")
    else:
        errors.append("entry must be a dict")

    # 2. Commitment
    if salt_bytes is not None and isinstance(record, dict) and isinstance(entry, dict):
        try:
            c_ok = verify_commitment(record, salt_bytes, entry.get("commitment", ""))
            checks["commitment"] = c_ok
            if not c_ok:
                errors.append("commitment mismatch")
        except Exception as exc:
            errors.append(f"commitment error: {exc}")

    # 3. Issuer signature
    if issuer_pub_bytes is not None and isinstance(entry, dict):
        sig_ok = verify_entry_signature(entry, issuer_pub_bytes)
        checks["issuer_sig"] = sig_ok
        if not sig_ok:
            errors.append("issuer_sig verification failed")

    # 4. Checkpoint signature
    if log_pub_bytes is not None and isinstance(checkpoint, dict):
        cp_ok = verify_checkpoint(checkpoint, log_pub_bytes)
        checks["checkpoint_sig"] = cp_ok
        if not cp_ok:
            errors.append("checkpoint_sig verification failed")

    # 5. Index bounds
    if (
        isinstance(index, int)
        and not isinstance(index, bool)
        and isinstance(checkpoint, dict)
        and isinstance(checkpoint.get("size"), int)
        and not isinstance(checkpoint.get("size"), bool)
        and 0 <= index < checkpoint["size"]
    ):
        checks["index_bounds"] = True
    else:
        errors.append("index_bounds check failed (must satisfy 0 <= index < checkpoint.size)")

    # 6. Merkle inclusion proof
    if (
        checks["entry_structure"]
        and checks["index_bounds"]
        and proof_bytes is not None
        and isinstance(checkpoint, dict)
    ):
        try:
            root_bytes = parse_lowercase_hex(checkpoint.get("root", ""), expected_bytes=32, name="root")
            leaf_hash = hash_log_entry(entry)
            inc_ok = verify_inclusion(
                leaf_hash,
                index,
                checkpoint["size"],
                proof_bytes,
                root_bytes,
                is_leaf_hash=True,
            )
            checks["inclusion_proof"] = inc_ok
            if not inc_ok:
                errors.append("inclusion_proof verification failed")
        except Exception as exc:
            errors.append(f"inclusion_proof error: {exc}")

    # 7. Trusted key checks (if supplied)
    honesty = HONESTY_STATEMENT
    keys_verified = False
    issuer_table: Mapping[str, str | bytes] | None = None
    if trusted_issuer_keys is not None:
        issuer_table = {kid: rec.get("public_key_hex", "") for kid, rec in trusted_issuer_keys.items()}
    elif trusted_issuer_pubs is not None:
        issuer_table = trusted_issuer_pubs
    if trusted_log_pub is not None or issuer_table is not None:
        trust_ok = True
        if trusted_log_pub is not None:
            if log_pub_bytes is None:
                trust_ok = False
            else:
                expected_log = _normalize_pub_hex(trusted_log_pub, "trusted_log_pub")
                if not hmac.compare_digest(log_pub_bytes.hex(), expected_log):
                    trust_ok = False
                    errors.append("log_pub does not match trusted_log_pub")

        if issuer_table is not None:
            key_id = entry.get("key_id") if isinstance(entry, dict) else None
            if issuer_pub_bytes is None or not isinstance(key_id, str) or key_id not in issuer_table:
                trust_ok = False
                errors.append(f"entry.key_id {key_id!r} not in trusted_issuer_pubs")
            else:
                try:
                    expected_issuer = _normalize_pub_hex(issuer_table[key_id], f"trusted_issuer_pubs[{key_id!r}]")
                except ValueError:
                    expected_issuer = ""
                if not hmac.compare_digest(issuer_pub_bytes.hex(), expected_issuer):
                    trust_ok = False
                    errors.append(f"issuer_pub does not match trusted_issuer_pubs[{key_id!r}]")

        checks["keys_trusted"] = trust_ok
        keys_verified = trust_ok
    else:
        honesty = f"{HONESTY_STATEMENT} {UNVERIFIED_KEYS_NOTICE}"

    # 7b. Key status by LOG ORDER (needs an indexed key history from the trust bundle)
    key_status_value = STATUS_UNKNOWN
    key_history_outdated = False
    key_status_notes: list[str] = []
    if trusted_issuer_keys is not None:
        status_key_id = entry.get("key_id") if isinstance(entry, dict) else None
        if isinstance(index, int) and not isinstance(index, bool) and isinstance(status_key_id, str):
            key_status_value = compute_key_status(trusted_issuer_keys, status_key_id, index)
        cp_size = checkpoint.get("size") if isinstance(checkpoint, dict) else None
        if bundle_checkpoint_size is None or (
            isinstance(cp_size, int) and not isinstance(cp_size, bool) and cp_size > bundle_checkpoint_size
        ):
            key_history_outdated = True
            key_status_notes.append("key history may be outdated")
        if key_status_value in (STATUS_REVOKED_BEFORE_ENTRY, STATUS_NOT_YET_ENROLLED):
            checks["keys_trusted"] = False
            keys_verified = False
            errors.append(f"key status: {key_status_value}")
        elif key_status_value == STATUS_SUSPECT_WINDOW:
            key_status_notes.append(
                "signed inside the key's suspect window: cryptographically valid but requires review"
            )

    # 8. Optional witness quorum check (only enforced when trusted_witness_pubs is supplied)
    quorum_detail: dict[str, int] | None = None
    if trusted_witness_pubs is not None:
        threshold = witness_threshold if witness_threshold is not None else len(trusted_witness_pubs)
        cosigs = package.get("witness_cosignatures")
        valid_witnesses: set[str] = set()
        if isinstance(cosigs, list) and isinstance(checkpoint, dict):
            for cosig in cosigs:
                if not isinstance(cosig, dict):
                    continue
                wid = cosig.get("witness")
                if not isinstance(wid, str) or wid not in trusted_witness_pubs or wid in valid_witnesses:
                    continue
                w_pub_hex = _normalize_pub_hex(trusted_witness_pubs[wid], f"trusted_witness_pubs[{wid!r}]")
                if verify_cosignature(cosig, checkpoint, bytes.fromhex(w_pub_hex)):
                    valid_witnesses.add(wid)
        quorum_ok = len(valid_witnesses) >= threshold
        checks["witness_quorum"] = quorum_ok
        quorum_detail = {"valid": len(valid_witnesses), "threshold": threshold}
        if not quorum_ok:
            errors.append(f"witness_quorum failed ({len(valid_witnesses)} < {threshold})")

    core_valid = all(
        checks[k] is True
        for k in ("commitment", "entry_structure", "issuer_sig", "checkpoint_sig", "index_bounds", "inclusion_proof")
    )
    overall_valid = core_valid and (checks["keys_trusted"] is not False) and (checks["witness_quorum"] is not False)

    result: dict[str, Any] = {
        "valid": overall_valid,
        "checks": checks,
        "keys_verified": keys_verified,
        "honesty_statement": honesty,
        "errors": errors,
        "key_status": key_status_value,
        "key_history_outdated": key_history_outdated,
        "key_status_notes": key_status_notes,
    }
    if quorum_detail is not None:
        result["witness_quorum_detail"] = quorum_detail
    if checks["keys_trusted"] is None:
        result["key_trust_note"] = UNVERIFIED_KEYS_NOTICE
    return result
