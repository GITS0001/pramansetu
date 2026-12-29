<!-- Repository URL (update in one place if renamed/forked): https://github.com/GITS0001/pramansetu -->

# Pramansetu

**Don't just trust government records. Verify them.**

[![CI](https://github.com/GITS0001/pramansetu/actions/workflows/ci.yml/badge.svg)](https://github.com/GITS0001/pramansetu/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Python 3.11+ | CI 3.11, 3.14 | Tested 3.14.6](https://img.shields.io/badge/Python-3.11%2B%20%7C%20CI%203.11%2C%203.14%20%7C%20Tested%203.14.6-131A2E.svg)](pyproject.toml)
[![Node CI 22, 24 | Tested 24.19.0](https://img.shields.io/badge/Node-CI%2022%2C%2024%20%7C%20Tested%2024.19.0-1F8A3B.svg)](web/package.json)
[![Synthetic Data Only](https://img.shields.io/badge/Data-Synthetic%20Only-C9A227.svg)](docs/THREAT_MODEL.md)

## What it is

**Pramansetu** (*praman* = proof, *setu* = bridge; official submission title: *Bharat Trust Log: A National Transparency Log for Government Records*, Incursion 2027 GW-4) is a Certificate-Transparency-style **hackathon prototype** on **synthetic data** with no blockchain. When a department issues, corrects, or revokes a record, only its salted SHA-256 fingerprint is appended to a public Merkle log while an independent monitor and co-signing witnesses watch for alteration, deletion, rollback, backdating, or split-view forks. Anyone can check a record's proof package (`PSP1:` QR code or `.proof.json`) online or offline right inside the browser.

**What you can try in 60 seconds:** Run `make test` to execute all checks and tests, or open `/verify` to validate a synthetic proof package offline with zero network calls.

**Status:** Working prototype (`v1.0-submission`) on synthetic data — see [docs/PROTOTYPE_STATUS.md](docs/PROTOTYPE_STATUS.md) for the exact capability-by-capability audit, verified counts, and open items.

> **Judges: start here**
> - [Judging Guide (`docs/JUDGING_GUIDE.md`)](docs/JUDGING_GUIDE.md) — evaluation criteria mapped to exact files and numbers
> - <!-- DEMO_VIDEO_URL -->Demo video: link added at submission<!-- /DEMO_VIDEO_URL -->
> - [Screenshots](#screenshots) · [Results & Caveats](#results) · [4-minute Demo Script](docs/DEMO_SCRIPT.md)

<p align="center">
  <img src="docs/assets/hero.svg" alt="Pramansetu — Don't just trust government records. Verify them." width="760" />
</p>

## Why it matters

Public record systems and appeals face heavy administrative strain—Satark Nagrik Sangathan's RTI Report Card recorded **4.13 lakh pending appeals and complaints on 30 June 2025** ([SNS Report Card 2024–25 Key Findings PDF](https://www.snsindia.org/wp-content/uploads/2025/10/Report-Card-Key-findings-2025.pdf)), and **about 3.85 lakh on 30 June 2026** ([ThePrint](https://theprint.in/india/rti-at-21-3-85-lakh-cases-pending-procedural-hurdles-flagged-in-returned-appeals/3070554/)). When records are altered, deleted, or backdated inside a server, citizens currently have no independent way to prove what was originally issued.

## How it works

```mermaid
flowchart LR
    Dept["1. Sign<br/>Department (Revenue / Land / RTI)"] -- "Signed salted SHA-256" --> Log["2. Log<br/>Append-only Merkle Tree"]
    Log -- "Signed log head (STH)" --> Watch["3. Watch<br/>Monitor + Witnesses (w1, w2)"]
    Dept -- "Authenticated /audit/export" --> Watch
    Watch -- "Co-signed checkpoint" --> Verify["4. Verify<br/>Citizen Browser (Offline TS)"]
    Log -. "QR / .proof.json" .-> Verify
    Verify --> Check{"Hashes & Ed25519<br/>match?"}
    Check -- "Yes" --> OK["Verified unchanged<br/>at snapshot"]
    Check -- "No" --> Alert["Mismatch flagged"]
```

1. **Sign:** The issuing department computes a 16-byte salted SHA-256 commitment and signs it with its enrolled Ed25519 key (no private record fields leave the office).
2. **Log:** The Trust Log appends the entry to an RFC 6962 / RFC 9162 Merkle tree and signs a checkpoint (`log snapshot` / STH).
3. **Watch:** An independent monitor and witnesses (`w1`, `w2`) verify append-only consistency and compare `/audit/export` data against the public log.
4. **Verify:** Citizens check a `PSP1:` QR code or `.proof.json` file locally in the browser with zero network calls, backed by a pinned trust bundle (`web/public/trust.json`).

## Features

- **Log and proofs (`core/`, `services/log/`):** RFC 8785-style canonical JSON, 16-byte salted SHA-256 commitments, RFC 6962 / RFC 9162 Merkle inclusion and consistency proofs, linked `issue → correct → revoke` chains, and startup integrity verification.
- **Independent monitor & witnesses (`services/monitor/`, `services/witness/`):** Own database, pinned public keys, 10 alert kinds (`RECORD_TAMPERED`, `RECORD_DELETED`, `BACKDATED`, `CONSISTENCY_FAIL`, `ROOT_MISMATCH`, `LOG_ENTRY_CHANGED`, `LOG_SHRANK`, `SPLIT_VIEW`, `BAD_CHECKPOINT_SIG`, `BAD_ISSUER_SIGNATURE`), and two co-signing witnesses (`w1`, `w2`) storing equivocation evidence.
- **Key lifecycle (`scripts/registrar.py`):** Registrar-signed `key_enroll` and `key_revoke` entries (including optional `compromised_from_index` suspect windows) ordered strictly by log index.
- **Citizen web app & offline verifier (`web/`):** Offline Service Worker (`pramansetu-verify-v21`, network-first HTML with offline fallback), framework-free TypeScript verifier (`@noble/hashes`, `@noble/ed25519`), QR camera/upload/paste, print stylesheet, `/how-it-works` interactive flowchart, `/log` explorer with filters, light & dark themes, and English / Hindi / Marathi UI *(Hindi and Marathi are drafts needing native review)*.
- **Demo attack simulator (`attacks/`):** Gated behind `DEMO_MODE=true` + `DEMO_TOKEN`, comparing a naive database side by side with Pramansetu on `/attack`.

## Screenshots

> Fresh screenshots captured directly from the latest build (`main`, light & obsidian dark themes, `1280×800`).

| Home — Light Theme (`/`) | Home — Dark Theme (`/`) | Interactive Flowchart (`/how-it-works`) |
| --- | --- | --- |
| ![Home page light theme](docs/screenshots/after/home-1280.jpg) | ![Home page dark theme](docs/screenshots/after/home-dark-1280.jpg) | ![Interactive flowchart](docs/screenshots/after/how-it-works-1280.jpg) |
| **Log Explorer (`/log`)** | **Offline Verifier (`/verify`)** | **Monitor Dashboard (`/monitor`)** |
| ![Log explorer](docs/screenshots/after/log-1280.jpg) | ![Offline verifier](docs/screenshots/after/verify-1280.jpg) | ![Monitor dashboard](docs/screenshots/after/monitor-1280.jpg) |

## Quick start

**Ports:** Web `3000` · Log `8001` · Departments `8002` · Monitor `8003` · Demo Attacks `8004` · Witnesses `8005`, `8006` · Docker Postgres host port `5433` → container `5432`.

**Tested on:** macOS (`Darwin 27.2.0`, arm64) with **Python `3.14.6`** and **Node.js `v24.19.0`**.  
**CI:** `.github/workflows/ci.yml` runs a matrix of **Python `3.11` & `3.14`** (`check_compose_isolation.py`, `check_docs_links.py`, `check_submission_ready.py`, `pytest`) and **Node.js `22` & `24`** (`npm ci`, `vitest`, `typecheck`, `lint`, `next build`). Playwright E2E is run locally rather than in CI because `/department` QR tests require a live backend. *(CI run itself has not been executed from this session.)*

### Path A: Docker Compose (PostgreSQL)

<!-- DOCKER_STATUS -->
Docker setup: not yet verified end to end by the authors.
<!-- /DOCKER_STATUS -->

**Prerequisites:** Docker Engine + Docker Compose v2, Python 3.11+.

```bash
cp .env.example .env           # replace CHANGE_ME_* tokens
python3 scripts/init_setup.py  # MUST run before compose up (generates isolated keys & pubkeys/)
make demo                      # builds & starts postgres, log, registrar-init, depts, w1, w2, monitor, attacks, web
python3 scripts/healthcheck.py # expects UP (200) on 8001, 8002, 8003, 8005, 8006, 3000
```

Stop or reset:

```bash
docker compose --profile demo down   # stop containers (keeps DB volumes)
make reset                           # wipe demo DB state and re-verify 0 open alerts
```

### Path B: No-Docker (Local Python venv + SQLite)

**Prerequisites:** Python 3.11+ (tested on `3.14.6`), Node.js 22+ (tested on `v24.19.0`).

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
cd web && npm ci && npm run build && cd ..
cp .env.example .env           # replace CHANGE_ME_* tokens
python scripts/init_setup.py   # writes keys/, pubkeys/, registrar_keys/, pins keys in .env
make test                      # compose lint, docs links, pytest, vitest, typecheck, lint, build
```

To run services locally on SQLite (run each service with its own isolated `KEYS_DIR`, e.g., `keys/log`, `keys/departments`, `keys/witness_w1`, `keys/witness_w2`), start `services.log.app` (`8001`), run `scripts/registrar.py bootstrap`, start `departments` (`8002`), `w1` (`8005`), `w2` (`8006`), `monitor` (`8003`), optionally `attacks` (`8004`), and `cd web && npm run start` (`3000`), then run `scripts/seed_data.py` and `scripts/export_trust_bundle.py`. Browser E2E tests: `cd web && npx playwright install chromium && npm run test:e2e`.

### Make targets

| Target | Purpose |
| --- | --- |
| `make setup` | Run `scripts/init_setup.py` and `scripts/check_compose_isolation.py` |
| `make test` | Run compose lint, docs links, `pytest`, `vitest`, `typecheck`, `lint`, and `next build` |
| `make demo` | Initialize keys, launch Docker Compose (`demo` profile), seed 15 records, export `trust.json`, run `demo_run.py` |
| `make reset` | Reset demo database state via `scripts/reset_demo.sh` |
| `make submit-check` | Run `scripts/check_submission_ready.py` offline submission hygiene checklist |

### Troubleshooting

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| Port `5432` or `3000` already in use | Local Postgres or dev server bound to port | `docker-compose.yml` maps Postgres to `5433:5432`; stop conflicting process on `3000`–`8006` |
| Missing keys / signature mismatch | Skipped `init_setup.py` or passed parent `keys/` dir | Run `scripts/init_setup.py`; mount/point each service to its own `keys/<service>` subfolder |
| `Cannot connect to the Docker daemon` | Docker Desktop is stopped | Start Docker Desktop (`open -a Docker` on macOS) or use Path B |
| Wrong Node/Python version | Older system runtime | Use Python `3.11+` and Node `22+` (`22` & `24` match CI) |
| Trust bundle missing on `/verify` | `web/public/trust.json` not exported | Run `python scripts/export_trust_bundle.py` with the log running |

## Run the demo

Follow [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) for a 4-minute walkthrough across `/`, `/department`, `/verify`, `/attack`, `/monitor`, and `/tree`.

## Results

Evaluation used an **in-process ASGI + SQLite harness** (20 fresh runs/scenario, [docs/EVALUATION.md](docs/EVALUATION.md)). Benchmarks used **100,000 synthetic entries** on macOS arm64 / SQLite ([docs/BENCHMARK.md](docs/BENCHMARK.md)).

| Metric | Measured Result | Caveat / Source |
| --- | --- | --- |
| Clean run (issue + correct + revoke + witnesses) | `20` / `20` clean, `0` false positives | Median `27.36 ms` ([EVALUATION.md](docs/EVALUATION.md)) |
| Tamper, delete, rollback, backdate, log-rewrite, log-shrink, split-view (witness & direct), forge-issuer (colluding) | `20` / `20` detected, `0` missed, `0` false positives | Median `13.55 ms` – `31.61 ms`, in-process harness ([EVALUATION.md](docs/EVALUATION.md)) |
| `forge-issuer (blocked)` | `20` / `20` rejected | Prevented at the log before append ([EVALUATION.md](docs/EVALUATION.md)) |
| `compromised-key` | `20/20` suspect window flagged, `20/20` post-revocation rejected, `20/20` colluding-log alerted | `20/20` accepted before revocation — **expected limitation** ([EVALUATION.md](docs/EVALUATION.md)) |
| Verification at `100,000` entries (target `< 2 s`) | Python `0.1062 ms` · TypeScript `3.0427 ms` | Median proof `17` nodes (`544` bytes) ([BENCHMARK.md](docs/BENCHMARK.md)) |
| 100k Merkle appends / bulk DB load | `0.125 s` appends · `0.211 s` bulk DB load | Bulk load bypassed API sig checks ([BENCHMARK.md](docs/BENCHMARK.md)) |
| Live `POST /log/append` (`CHECKPOINT_EVERY=1`, 500 appends) | Median `1.25 ms` · p95 `1.61 ms` | SQLite single host ([BENCHMARK.md](docs/BENCHMARK.md)) |

## Repository structure

```text
pramansetu/
├── core/                 Shared Python crypto, canonical JSON, RFC 6962/9162 Merkle, verification
├── services/             log/, departments/, monitor/, witness/ (isolated DBs & keys)
├── attacks/              Demo-only insider attack simulator (requires DEMO_MODE=true)
├── web/                  Next.js 15 App Router UI + offline TS verifier (web/lib/) + Playwright E2E
├── shared/               Frozen JSON Schemas and cross-language test vectors
├── scripts/              Setup, registrar CLI, seed, benchmark, evaluate, hygiene checkers
├── prototype/            Original standalone reference script (trustlog_prototype.py)
├── tests/                Python unit, differential, and integration tests
├── docs/                 Architecture, formats, threat model, judging guide, evaluation, benchmark
├── .github/              CI workflow, PR template, and issue templates
└── Makefile              setup, test, demo, reset, submit-check targets
```

## Security model in brief

- **Insider threat:** Surfaces silent alteration, deletion, rollback, or backdating in department DBs and equivocation/truncation by a compromised log operator.
- **Detected:** Content mismatches, missing records, backdating, log rewrites/shrinks, split-view forks, invalid signatures, and post-revocation entries.
- **Not detected:** Tampering before any monitor/witness observes the log, simultaneous collusion of the log and *all* monitors/witnesses, or factually false records signed by an unrevoked stolen key.
- **Trust assumptions:** At least one honest monitor or witness, authenticated `/audit/export`, and a pinned registrar public key (`w1` and `w2` are run by one team in this demo). Demo-only `attacks/` must never run outside local demos. See [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md).

### What this does NOT guarantee

A valid proof **only** shows that a record was logged at its checkpoint and has not changed since. It does **not** establish factual truth, legal admissibility, or current global consistency from an offline proof alone.

## Tech stack

- **Backend & Crypto:** Python 3.11+, FastAPI, SQLAlchemy 2.0, PostgreSQL 16 / SQLite, `cryptography`, `cbor2`, `jsonschema`, `httpx`, `pydantic`.
- **Frontend & Offline Verifier:** Next.js 15, React 19, TypeScript, Tailwind CSS v4, `@noble/hashes`, `@noble/ed25519`, `cbor-x`, `fflate`, `jsqr`, `qrcode`, `recharts`, locally bundled `.woff2` fonts (`next/font/local`).
- **Testing & CI:** `pytest`, `hypothesis`, `vitest`, Playwright, `@axe-core/playwright`, GitHub Actions.

## AI tools used

See [TOOLS_USED.md](TOOLS_USED.md) for the disclosure of AI assistants and libraries used.

## Documentation index

Full index: [docs/README.md](docs/README.md).

| Document | Category | Summary |
| --- | --- | --- |
| [docs/SPEC.md](docs/SPEC.md) | **SRS / Spec** | Software Requirements & System Specification pointer covering normative formats, architecture, and threat boundaries |
| [docs/JUDGING_GUIDE.md](docs/JUDGING_GUIDE.md) | **Judging** | Round 2 evaluation criteria mapped to exact files, cited numbers, 5-minute tour, and honest caveats |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | **Architecture** | Services, ports, isolated databases, key-custody table, Mermaid topology, and lifecycle flowchart |
| [docs/FORMATS.md](docs/FORMATS.md) | **Protocol** | Frozen canonical JSON, salted SHA-256 commitments, RFC 6962 / 9162 Merkle proofs, `PSP1:` QR, and alert schemas |
| [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md) | **Security** | Attacker capabilities, trust assumptions, detected anomalies, key-lifecycle limits, and non-guarantees |
| [docs/EVALUATION.md](docs/EVALUATION.md) | **Evaluation** | Attack-detection matrix (`15` rows, `20` fresh runs each, in-process ASGI + SQLite) |
| [docs/BENCHMARK.md](docs/BENCHMARK.md) | **Scalability** | Measured `100,000`-entry Merkle, Python/TS verification, and live `POST /log/append` latency |
| [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) | **Demo** | 4-minute walkthrough across `/`, `/department`, `/verify`, `/attack`, `/monitor`, and `/tree` |
| [docs/QA_CHECKLIST.md](docs/QA_CHECKLIST.md) | **QA** | Automated Playwright/`axe-core` commands plus manual offline, print, and responsive checks |
| [docs/UI_GUIDE.md](docs/UI_GUIDE.md) | **Design & UX** | Design tokens, component library, plain-language honesty copy rules, and WCAG 2.2 AA standards |
| [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md) | **Release** | Manual checklist for tagging, checking GitHub Actions, demo video link, and public submission |
| [TOOLS_USED.md](TOOLS_USED.md) | **Disclosure** | AI tools and verified Python/Web/testing libraries used across the project |
| [SECURITY.md](SECURITY.md) | **Policy** | Synthetic-data/demo-key scope and private vulnerability reporting instructions |
| [CONTRIBUTING.md](CONTRIBUTING.md) | **Process** | Setup, `make test` pipeline, coding conventions, and commit guidelines |
| [CHANGELOG.md](CHANGELOG.md) | **History** | Honest `v1.0-submission` release notes and known prototype limitations |

## Team and event

**Bharat Trust Log: A National Transparency Log for Government Records** (Incursion 2027, Glass Wall track, **GW-4**) · GDG DIT × Incursion 2027 · **Team Xcaliber**, Pimpri Chinchwad College of Engineering, Pune.

## License

[MIT License](LICENSE) — `Copyright (c) 2026 Team Xcaliber`.

## Acknowledgements and references

[RFC 6962](https://datatracker.ietf.org/doc/html/rfc6962) · [RFC 9162](https://datatracker.ietf.org/doc/html/rfc9162) · [RFC 8785](https://datatracker.ietf.org/doc/html/rfc8785) · [RFC 8032](https://datatracker.ietf.org/doc/html/rfc8032) · [W3C VC 2.0](https://www.w3.org/TR/vc-data-model-2.0/) · [Certificate Transparency](https://certificate.transparency.dev/) · [SNS RTI Report Card 2024–25 PDF](https://www.snsindia.org/wp-content/uploads/2025/10/Report-Card-Key-findings-2025.pdf) · [ThePrint RTI Pending Cases Report (2026)](https://theprint.in/india/rti-at-21-3-85-lakh-cases-pending-procedural-hurdles-flagged-in-returned-appeals/3070554/)
