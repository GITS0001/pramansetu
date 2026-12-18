# Threat Model

## Attacker Capabilities

- **Compromised department insider / contractor:** May alter or delete records in a department's local database, attempt to backdate `claimed_date`, or steal a department signing key.
- **Compromised Trust Log operator:** May attempt to rewrite history (`LOG_ENTRY_CHANGED`), truncate the log (`LOG_SHRANK`), break append-only consistency (`CONSISTENCY_FAIL`, `ROOT_MISMATCH`), or present different trees to different observers (`SPLIT_VIEW`).

## Trust Assumptions

1. **At least one honest monitor or witness:** The independent monitor maintains its own database and evidence store and never treats another service's database as ground truth.
2. **Audit access:** The monitor has authenticated audit access (`GET /audit/export` with `Authorization: Bearer AUDIT_TOKEN`) to department records and salts so it can recompute commitments and cross-check them against the public Trust Log. It stores its own independent copies of checkpoints and entries in its own database (`monitor_db`).
3. **Key compromise is possible:** Department signing keys can be stolen; therefore, transparency logging + monitoring + correction/revocation chains are required for detection.

## What Pramansetu Detects

- `RECORD_TAMPERED`: Stored department record no longer matches its logged salted commitment.
- `RECORD_DELETED`: A logged record is missing from department storage.
- `BACKDATED`: `claimed_date` is suspiciously earlier than `log_time` beyond policy.
- `CONSISTENCY_FAIL`: Log fails RFC 9162 consistency proof between two checkpoints.
- `ROOT_MISMATCH`: Recomputed Merkle root does not match signed checkpoint root.
- `LOG_ENTRY_CHANGED`: Previously observed log entry at index `i` changed.
- `LOG_SHRANK`: Log size decreased compared to a previously observed checkpoint.
- `SPLIT_VIEW`: Two conflicting signed checkpoints exist for the same tree size.
- `BAD_CHECKPOINT_SIG`: Checkpoint Ed25519 signature fails verification.
- `BAD_ISSUER_SIGNATURE`: A logged entry has an unknown/inactive `key_id` or fails Ed25519 signature verification (e.g., colluding log inserted an entry).

## Trust-on-First-Use (TOFU) Log Key Pinning

The Trust Log writes its public key to `KEYS_DIR/log_ed25519.pub` on first start, and `scripts/pin_log_key.py` pins `LOG_PUBKEY_HEX` into `.env`. The monitor requires `LOG_PUBKEY_HEX` or `LOG_PUBKEY_FILE` at startup and never trusts a log key fetched over HTTP.

## What the Monitor Cannot Detect

- **Pre-observation tampering:** An attack that occurred before the monitor ever observed the log.
- **Total collusion:** Simultaneous collusion of the Trust Log and **all** monitors/witnesses.
- **Compromised department key:** A stolen department signing key used to issue factually false records that are validly signed and logged.

Frequent polling reduces the window for pre-observation tampering, and independent witnesses prevent split-view equivocation between polls.

## Demo Witness Independence Caveat

In this prototype, both demo witnesses (`w1` and `w2`) are operated by the same team in a single deployment. They demonstrate the co-signing and equivocation-evidence mechanism, **not** true organizational independence. A production deployment requires witnesses operated by separate, mutually independent parties; detection still relies on at least one honest witness or monitor.

## Key Lifecycle, Registrar Root of Trust & Suspect Window

- **Registrar key:** The pinned registrar key is the root of trust for enrolling and revoking department keys (in production: offline, hardware-backed, and multi-party). Registrar key compromise is out of scope, though monitors can still detect unauthorized key events if they pin the registrar key.
- **Compromised department key:** A stolen department key can issue validly signed records until a `key_revoke` entry is logged; those pre-revocation records remain cryptographically signed.
- **Suspect window (`[compromised_from_index, revoke_index)`):** Setting `compromised_from_index` on `key_revoke` flags **every** record signed by that key in the window as `suspect_window` — including legitimate records issued during that period — so department and auditor review is required to separate legitimate records from forged ones.
- **Offline key status freshness:** An offline verifier evaluates key status strictly as of `bundle_checkpoint_size` in its local `trust.json`; revocations logged after `bundle_checkpoint_size` are not visible offline until the trust bundle is refreshed (and packages from newer checkpoints display `"key history may be outdated"`).

## Explicit Non-Guarantees

A valid proof package **only** proves that the record was logged and has remained unchanged since its checkpoint. Pramansetu explicitly does **NOT** guarantee:
- **Factual truth:** A corrupt issuer can log a factually false record with a valid signature.
- **Legal validity:** Cryptographic inclusion does not confer legal authority or admissibility.
- **Current global consistency from an offline proof:** An offline verifier without network access to a monitor/witness cannot detect a split-view attack occurring after the checkpoint was issued, and if no trusted keys are pinned, keys come from the package itself.
