# Pramansetu — Judging Guide (Incursion 2027 · GW-4)

This guide maps each Round 2 evaluation criterion directly to concrete files, tests, and measured numbers (all on **synthetic data**). For setup and the Docker status line, see [README.md](../README.md#quick-start). For the latest audit and honest completion statement, see [PROTOTYPE_STATUS.md](PROTOTYPE_STATUS.md).

## Evaluation Criteria Map

| Criterion | Where to Look | Evidence & Measured Numbers (with Caveats) |
| --- | --- | --- |
| **Functionality** | `services/log/`, `services/departments/`, `services/monitor/`, `services/witness/`, `web/app/verify/`, `web/app/department/`, `web/app/monitor/`, `web/app/attack/` | Full `issue → correct → revoke` lifecycle, 10 monitor alert kinds, `PSP1:` QR + `.proof.json` verification offline in the browser. Evaluation (`docs/EVALUATION.md`, 15 data rows, 20 fresh runs each, in-process ASGI + SQLite): `1` clean run (`20/20`, `0` FP), `10` attack/detection rows (`20/20` detected across tamper, delete, rollback, backdate, log-rewrite, log-shrink, witness & direct split-view, colluding `forge-issuer`; `forge-issuer (blocked)` rejected at the log before append), and `4` `compromised-key` sub-rows (including `20/20` accepted before revocation as a documented limitation). |
| **Innovation** | `core/`, `shared/schemas/`, `web/lib/verifyPackage.ts`, `services/witness/` | Replaces blockchain overhead with Certificate-Transparency-style salted commitments (zero PII on the public log), RFC 6962 / RFC 9162 Merkle inclusion & consistency proofs, dual-witness equivocation detection, and a framework-free offline TypeScript verifier sharing cross-language test vectors with Python. |
| **Technical Implementation** | `core/`, `web/lib/`, `shared/test_vectors/`, `tests/`, `scripts/check_compose_isolation.py` | RFC 8785-style canonical JSON, 16-byte salted SHA-256 commitments, Ed25519 signatures, registrar-signed `key_enroll` / `key_revoke` with `compromised_from_index` suspect windows, and strict per-service key/DB isolation in `docker-compose.yml`. Tested locally via `make test` (`pytest`, `vitest`, `tsc`, `eslint`, `next build`, compose isolation & docs link checks). |
| **Scalability** | `docs/BENCHMARK.md`, `scripts/benchmark.py` | Measured at `100,000` synthetic entries on macOS arm64 / SQLite (`Darwin 27.2.0`, Python `3.14.6`, Node `v24.19.0`): `0.125 s` for 100k Merkle appends (`801,208` entries/s), median inclusion proof `17` nodes (`544` bytes), Python `verify_package` `0.1062 ms`, TypeScript `verifyPackage` `3.0427 ms` (target `< 2 s`). Live `POST /log/append` (`CHECKPOINT_EVERY=1`, 500 appends): median `1.25 ms`, p95 `1.61 ms`. *Caveat:* bulk 100k DB load (`0.211 s`) bypassed API signature checks. |
| **Feasibility** | `docker-compose.yml`, `web/public/sw.js`, `docs/ARCHITECTURE.md` | Standard Python/FastAPI + SQLAlchemy (PostgreSQL 16 or SQLite) + Next.js 15 stack with zero blockchain infrastructure, zero specialized hardware, and offline Service Worker (`pramansetu-verify-v21`) verification on commodity browsers/phones. |
| **Impact** | `README.md`, `docs/THREAT_MODEL.md`, `web/app/how-it-works/`, `web/app/verify/` | Addresses record integrity disputes without exposing private documents: Satark Nagrik Sangathan recorded `4.13 lakh` pending RTI appeals/complaints on 30 June 2025 ([PDF](https://www.snsindia.org/wp-content/uploads/2025/10/Report-Card-Key-findings-2025.pdf)) and about `3.85 lakh` on 30 June 2026 ([ThePrint](https://theprint.in/india/rti-at-21-3-85-lakh-cases-pending-procedural-hurdles-flagged-in-returned-appeals/3070554/)). Includes plain-language `/how-it-works` flowchart and draft English/Hindi/Marathi UI. |

## 5-Minute Tour

1. **Cold check (no server required):** Run `make test` to execute compose isolation, docs links, `pytest`, `vitest` (including honesty copy-lint), `tsc --noEmit`, `eslint`, and `next build`.
2. **Landing & architecture (`/`):** Review the hero Trust Flow, Proof Console, benchmark strip, comparison table, non-overlapping architecture diagram, and interactive `4 × 2` feature cards.
3. **Interactive flowchart (`/how-it-works`):** Toggle between **Normal flow** and **If someone tampers**, then inspect the SVG Merkle inclusion proof diagram.
4. **Log explorer (`/log`):** Filter entries by department (`Revenue`, `Land`, `RTI`) and inspect inclusion proof hashes in the drawer.
5. **Issue & verify (`/department` → `/verify`):** Issue or open a synthetic record, inspect the `PSP1:` QR code, and verify the proof package offline in `/verify`.
6. **Tamper demo (`/attack` → `/monitor`):** Trigger `tamper`, `delete`, `backdate`, or `split-view` (requires `DEMO_MODE=true`), then observe the alert raised inside the independent monitor's own database.

## What to Check in the Code

- **Crypto & proofs:** `core/` (canonical JSON, commitments, RFC 6962 / RFC 9162 Merkle proofs, Ed25519 signing, `verify_package`) and its TypeScript counterpart in `web/lib/verifyPackage.ts`.
- **Cross-language parity:** `shared/schemas/` and `shared/test_vectors/` checked by both `tests/` and `web/lib/__tests__/verify.test.ts`.
- **Independent monitor & alerts:** `services/monitor/` (own database, pinned public keys, `/audit/export` comparison, 10 alert kinds).
- **Key & DB isolation:** `docker-compose.yml` checked automatically by `scripts/check_compose_isolation.py`.
- **Honesty enforcement:** `web/lib/__tests__/honestyAndMetrics.test.ts` (blocks overclaim wording across EN/HI/MR and checks cited figures).

## Known Limitations and Honest Caveats

- **Hackathon prototype on synthetic data:** No real citizen data, real government keys, or live government integration.
- **What a valid proof means:** Confirms inclusion in the log snapshot and unchanged bytes since — **not** that the record's content is factually true or legally admissible.
- **In-process evaluation harness:** Figures in `docs/EVALUATION.md` come from an in-process ASGI + SQLite harness (20 runs/scenario), not a multi-host production network.
- **Witness independence:** Demo witnesses `w1` and `w2` are operated by the same team inside one Compose stack; real deployment requires separate independent operators.
- **Stolen key window:** Before a `key_revoke` entry is logged, a stolen department key can sign valid entries (`20/20` accepted before revocation in `docs/EVALUATION.md`).
- **Pre-observation tampering:** Tampering that happens before any monitor or witness observes the log cannot be detected retrospectively.
- **Docker status:** Tracked in one place in [README.md](../README.md#path-a-docker-compose-postgresql).
- **Translations:** Hindi and Marathi UI strings are drafts requiring native-speaker review.

## How to Reproduce the Numbers

```bash
# Attack detection evaluation (writes/updates docs/EVALUATION.md)
python3 scripts/evaluate_attacks.py

# 100,000-entry Merkle, Python/TS verification, and live append benchmark
python3 scripts/benchmark.py

# Full repository test & hygiene checks
make test
make submit-check
```
