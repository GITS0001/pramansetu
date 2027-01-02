<!-- Repository URL (update in one place if renamed/forked): https://github.com/GITS0001/pramansetu -->

# Pramansetu

**Don't just trust government records. Verify them.**

[![CI](https://github.com/GITS0001/pramansetu/actions/workflows/ci.yml/badge.svg)](https://github.com/GITS0001/pramansetu/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Python 3.11+ | CI 3.11, 3.14](https://img.shields.io/badge/Python-3.11%2B-131A2E.svg)](pyproject.toml)
[![Node 22+ | CI 22, 24](https://img.shields.io/badge/Node-22%2B-1F8A3B.svg)](web/package.json)
[![Synthetic Data Only](https://img.shields.io/badge/Data-Synthetic%20Only-C9A227.svg)](docs/THREAT_MODEL.md)

<p align="center">
  <img src="docs/assets/hero.svg" alt="Pramansetu — Don't just trust government records. Verify them." width="720" />
</p>

## What it is

**Pramansetu** (*praman* = proof, *setu* = bridge) is a **hackathon prototype** on **synthetic data** that puts government records on a Certificate-Transparency-style public log — no blockchain. Only a salted SHA-256 fingerprint is published; anyone can verify a record offline in the browser using a `PSP1:` QR code or `.proof.json`.

- **Live Frontend & Offline Verifier:** https://pramansetu-cyan.vercel.app *(hosts `/`, `/how-it-works`, `/log` sample snapshot, and `/verify` offline checker; full 6-service backend runs locally)*
- **Status:** Working prototype (`v1.0-submission`) — see [docs/PROTOTYPE_STATUS.md](docs/PROTOTYPE_STATUS.md).
- **Try in 60s:** Run `make test`, or open `/verify` to check a proof offline.
- **Judges:** [Judging Guide](docs/JUDGING_GUIDE.md) · <!-- DEMO_VIDEO_URL -->Demo video: link added at submission<!-- /DEMO_VIDEO_URL --> · [Demo Script](docs/DEMO_SCRIPT.md)

## Why it matters

Satark Nagrik Sangathan recorded **4.13 lakh pending RTI appeals and complaints on 30 June 2025** ([SNS Report Card PDF](https://www.snsindia.org/wp-content/uploads/2025/10/Report-Card-Key-findings-2025.pdf)), and **about 3.85 lakh on 30 June 2026** ([ThePrint](https://theprint.in/india/rti-at-21-3-85-lakh-cases-pending-procedural-hurdles-flagged-in-returned-appeals/3070554/)). Citizens currently have no independent way to prove what an office originally issued when records change inside a server.

## How it works

```mermaid
flowchart LR
    Dept["1. Sign<br/>Department"] -- "Salted SHA-256" --> Log["2. Log<br/>Merkle Tree"]
    Log -- "Signed Head" --> Watch["3. Watch<br/>Monitor & Witnesses"]
    Dept -- "/audit/export" --> Watch
    Log -. "QR / .proof.json" .-> Verify["4. Verify<br/>Offline Browser"]
    Watch -- "Co-signed checkpoint" --> Verify
```

1. **Sign:** Department commits a salted SHA-256 hash and signs it with Ed25519 (no private fields leave the office).
2. **Log:** Trust Log appends to an RFC 6962 / 9162 Merkle tree and signs a checkpoint.
3. **Watch:** Independent monitor and witnesses (`w1`, `w2`) check consistency and compare `/audit/export`.
4. **Verify:** Citizens verify offline in the browser against pinned public keys.

## Features

- **Core log:** Canonical JSON, salted SHA-256 commitments, Merkle inclusion & consistency proofs, linked `issue → correct → revoke` history.
- **Monitor & witnesses:** Separate DB, 10 alert kinds, and two co-signing witnesses (`w1`, `w2`) detecting forks and tampering.
- **Key lifecycle:** Registrar-signed `key_enroll` / `key_revoke` with suspect windows ordered by log index.
- **Web app & offline verifier:** Next.js 15 UI, Service Worker (`pramansetu-verify-v21`), offline TS verifier, QR scan/upload/paste, light/dark themes, EN/HI/MR *(HI/MR are drafts)*.
- **Attack simulator:** `DEMO_MODE=true` side-by-side comparison on `/attack`.

### Frontend-only vs. full stack routes

| Route | Purpose | Frontend-only (Vercel) | Full local stack |
| --- | --- | --- | --- |
| `/` | Landing page, verification preview, preset simulator | Works | Works |
| `/how-it-works` | Interactive flowchart & plain-language glossary | Works | Works |
| `/log` | Public register explorer & proof drawer | Sample snapshot (`8` of `18`, labeled `Sample`) | Live log (`Recorded`) |
| `/verify` | Offline QR / `.proof.json` verifier | Works 100% client-side | Works 100% client-side |
| `/department`, `/monitor`, `/attack`, `/tree` | Issuing, monitoring, attack demo, live Merkle tree | Banner shown; write actions disabled | Full live functionality |

## Screenshots

| Home (Light) | Home (Dark) | How It Works |
| --- | --- | --- |
| ![Home light](docs/screenshots/after/home-1280.jpg) | ![Home dark](docs/screenshots/after/home-dark-1280.jpg) | ![How it works](docs/screenshots/after/how-it-works-1280.jpg) |
| **Log Explorer** | **Offline Verifier** | **Monitor Dashboard** |
| ![Log explorer](docs/screenshots/after/log-1280.jpg) | ![Offline verifier](docs/screenshots/after/verify-1280.jpg) | ![Monitor dashboard](docs/screenshots/after/monitor-1280.jpg) |

## Quick start

**Ports:** Web `3000` · Log `8001` · Departments `8002` · Monitor `8003` · Attacks `8004` · Witnesses `8005`/`8006` · Docker Postgres `5433→5432`.  
**Tested on:** macOS arm64 (`Darwin 27.2.0`), Python `3.14.6`, Node `v24.19.0`. **CI:** Python `3.11`/`3.14`, Node `22`/`24` ([ci.yml](.github/workflows/ci.yml)).

### Path A: Docker Compose (PostgreSQL)

<!-- DOCKER_STATUS -->
Docker setup: not yet verified end to end by the authors.
<!-- /DOCKER_STATUS -->

```bash
cp .env.example .env           # set CHANGE_ME_* tokens
python3 scripts/init_setup.py  # generate isolated keys before compose up
make demo                      # start stack, seed 15 records, export trust.json
python3 scripts/healthcheck.py # verify services return UP (200)
```

Stop with `docker compose --profile demo down` · reset with `make reset`.

### Path B: Local Python + SQLite (No Docker)

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
cd web && npm ci && npm run build && cd ..
cp .env.example .env && python scripts/init_setup.py
make test                      # compose, docs, pytest, vitest, typecheck, lint, build
```

Run `make submit-check` for the offline submission readiness check. For full manual service startup and troubleshooting, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md).

## Run the demo

Follow [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) for the 4-minute walkthrough across `/`, `/department`, `/verify`, `/attack`, `/monitor`, and `/tree`.

## Results

Synthetic data only. Evaluation: in-process ASGI + SQLite (`20` runs/scenario, [EVALUATION.md](docs/EVALUATION.md)). Benchmark: `100,000` entries on macOS arm64 / SQLite ([BENCHMARK.md](docs/BENCHMARK.md)).

| Metric | Result | Note |
| --- | --- | --- |
| Clean run | `20` / `20`, `0` FP | Median `27.36 ms` |
| Attack scenarios (`tamper`, `delete`, `rollback`, `backdate`, `log-rewrite`, `log-shrink`, `split-view`, `forge-issuer`) | `20` / `20` detected / blocked | Median `13.55 ms` – `31.61 ms` |
| `compromised-key` | `20/20` pre-revocation accepted, `20/20` suspect window & post-revocation caught | Expected limitation before revoke |
| Verify at `100,000` entries (target `< 2 s`) | Python `0.1062 ms` · TS `3.0427 ms` | Proof: `17` nodes (`544` bytes) |
| 100k Merkle appends / bulk DB load | `0.125 s` / `0.211 s` | Bulk load bypassed API sig checks |
| Live `POST /log/append` (`500` appends) | Median `1.25 ms` · p95 `1.61 ms` | Single-host SQLite |

## Repository structure

```text
core/       Python crypto, canonical JSON, Merkle tree, verify_package
services/   log/, departments/, monitor/, witness/ (isolated DBs & keys)
attacks/    Demo-only insider attack simulator (DEMO_MODE=true)
web/        Next.js 15 UI, offline TS verifier, Playwright E2E
shared/     Frozen JSON Schemas and cross-language test vectors
scripts/    Setup, registrar, seed, benchmark, evaluate, hygiene checks
tests/      Python unit, differential, and integration tests
docs/       Spec, architecture, formats, threat model, results, guides
```

## Security model in brief

- **Detected:** Tampering, deletion, rollback, backdating, log rewrite/shrink, split-view forks, bad signatures, post-revocation entries.
- **Not detected:** Tampering before any monitor/witness observes the log, collusion of the log with *all* monitors/witnesses, or false content signed by an unrevoked stolen key.
- **Assumptions:** At least one honest monitor/witness, authenticated `/audit/export`, pinned registrar key (`w1`/`w2` share one operator in this demo). See [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md).

### What this does NOT guarantee

A valid proof **only** confirms a record was logged at its snapshot and has not changed since. It does **not** prove factual truth, legal admissibility, or global consistency offline.

## Tech stack

- **Backend:** Python 3.11+, FastAPI, SQLAlchemy 2.0, PostgreSQL 16 / SQLite, `cryptography`, `cbor2`, `jsonschema`, `httpx`, `pydantic`.
- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS v4, `@noble/hashes`, `@noble/ed25519`, `cbor-x`, `fflate`, `jsqr`, `qrcode`, `recharts`.
- **Testing & CI:** `pytest`, `hypothesis`, `vitest`, Playwright, `@axe-core/playwright`, GitHub Actions.

## AI tools used

See [TOOLS_USED.md](TOOLS_USED.md).

## Documentation index

| Document | Category | Summary |
| --- | --- | --- |
| [docs/SPEC.md](docs/SPEC.md) | **SRS / Spec** | Pointer to normative formats, architecture, and threat boundaries |
| [docs/PROTOTYPE_STATUS.md](docs/PROTOTYPE_STATUS.md) | **Status** | Honest capability audit, verified counts, and open items |
| [docs/JUDGING_GUIDE.md](docs/JUDGING_GUIDE.md) | **Judging** | Criteria mapped to files, numbers, 5-minute tour, and caveats |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | **Architecture** | Services, ports, DBs, key custody, and flowcharts |
| [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md) | **Security** | Attacker model, assumptions, limits, and non-guarantees |
| [docs/EVALUATION.md](docs/EVALUATION.md) | **Evaluation** | `15` scenario rows × `20` runs (in-process ASGI + SQLite) |
| [docs/BENCHMARK.md](docs/BENCHMARK.md) | **Scalability** | `100,000`-entry Merkle, Python/TS verify, and live append latency |
| [docs/README.md](docs/README.md) | **Full Index** | Formats, demo script, QA, UI guide, release checklist, and more |

## Team and event

**Bharat Trust Log: A National Transparency Log for Government Records** (Incursion 2027 · Glass Wall · **GW-4**) — **Team Xcaliber**, PCCOE Pune.

## License

[MIT License](LICENSE) — `Copyright (c) 2026 Team Xcaliber`.

## Acknowledgements and references

[RFC 6962](https://datatracker.ietf.org/doc/html/rfc6962) · [RFC 9162](https://datatracker.ietf.org/doc/html/rfc9162) · [RFC 8785](https://datatracker.ietf.org/doc/html/rfc8785) · [RFC 8032](https://datatracker.ietf.org/doc/html/rfc8032) · [Certificate Transparency](https://certificate.transparency.dev/) · [SNS RTI Report Card PDF](https://www.snsindia.org/wp-content/uploads/2025/10/Report-Card-Key-findings-2025.pdf) · [ThePrint (2026)](https://theprint.in/india/rti-at-21-3-85-lakh-cases-pending-procedural-hurdles-flagged-in-returned-appeals/3070554/)
