# Changelog

## v1.0-submission — First Public Release

Prototype built for **Incursion 2027 (Glass Wall track, GW-4: "Bharat Trust Log: A National Transparency Log for Government Records")** by Team Xcaliber, Pimpri Chinchwad College of Engineering, Pune.

### Included in This Release
- **Shared cryptographic & Merkle core (`core/`):** RFC 8785-style canonical JSON (rejects floats, non-ASCII dict keys, out-of-range integers, lone surrogates), 16-byte salted SHA-256 commitments, RFC 6962 / RFC 9162 Merkle inclusion and consistency proofs, Ed25519 entry/checkpoint signing, `key_enroll` / `key_revoke` (`compromised_from_index`) lifecycle, `PSP1:` compact CBOR+deflate+base64url packaging, and `verify_package`.
- **Independent services (`services/`):**
  - `services/log`: append-only Trust Log API with startup Merkle integrity verification and single-writer lock.
  - `services/departments`: synthetic Revenue, Land, and RTI issuer service with linked corrections, revocations, QR payloads, and authenticated `/audit/export`.
  - `services/monitor`: independent auditor with its own database, pinned public keys, and 10 alert kinds (`RECORD_TAMPERED`, `RECORD_DELETED`, `BACKDATED`, `CONSISTENCY_FAIL`, `ROOT_MISMATCH`, `LOG_ENTRY_CHANGED`, `LOG_SHRANK`, `SPLIT_VIEW`, `BAD_CHECKPOINT_SIG`, `BAD_ISSUER_SIGNATURE`).
  - `services/witness`: two co-signing witness instances (`w1`, `w2`) with separate databases and equivocation evidence storage.
- **Demo attack simulator (`attacks/`):** gated behind `DEMO_MODE=true` + `DEMO_TOKEN` (`tamper`, `delete`, `rollback`, `backdate`, `log-rewrite`, `log-shrink`, `split-view`, `forge-issuer`, `compromised-key`, and `/demo/compare`).
- **Web app & offline TypeScript verifier (`web/`):** framework-free `@noble/hashes` + `@noble/ed25519` verifier passing all shared vectors and 19 Python↔TS parity cases, Service Worker offline `/verify`, print stylesheet, QR scanning/decoding, English/Hindi/Marathi UI (draft translations), Public Explorer (`/`), Department Portal (`/department`), Monitor Dashboard (`/monitor`), Attack Mode (`/attack`), and Merkle Visualizer (`/tree`).

### Known Limitations
- **Synthetic data only:** All records, identities, and 100,000-entry benchmark entries are synthetic.
- **Demo witness independence:** Demo witnesses `w1` and `w2` are operated by the same team in one Compose stack; production deployment requires independent operators.
- **Pre-revocation key compromise & pre-observation tampering:** A stolen department key can issue validly signed records until a `key_revoke` entry is logged; tampering before any monitor/witness observes the log cannot be detected.
- **Translations:** Hindi and Marathi UI strings are drafts requiring native-speaker review.
- **Docker Compose end-to-end:** Not yet verified end-to-end by the authors on Docker (all Python/FastAPI integration tests and Next.js + Playwright/axe tests were verified locally on macOS).
