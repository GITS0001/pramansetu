<!-- Repository URL (update in one place if renamed/forked): https://github.com/GITS0001/pramansetu -->

<p align="center">
  <img src="docs/assets/hero.svg" alt="Pramansetu — Don't just trust government records. Verify them." width="760" />
</p>

# Pramansetu

**Don't just trust government records. Verify them.**

[![CI](https://github.com/GITS0001/pramansetu/actions/workflows/ci.yml/badge.svg)](https://github.com/GITS0001/pramansetu/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-131A2E.svg)](pyproject.toml)
[![Node 20+](https://img.shields.io/badge/Node-20%2B-1F8A3B.svg)](web/package.json)
[![Synthetic Data Only](https://img.shields.io/badge/Data-Synthetic%20Only-C9A227.svg)](docs/THREAT_MODEL.md)

## What it is

**Pramansetu** (*praman* = proof, *setu* = bridge) is a Certificate-Transparency-style prototype for tamper-evident public records, built on synthetic data with no blockchain. When a department issues, corrects, or revokes a record, only its salted cryptographic fingerprint is appended to a public Merkle log while an independent monitor and witnesses watch for alteration, deletion, backdating, or split-view forks. Anyone can verify a record's proof package (`PSP1:` QR code or `.proof.json`) online or offline on their own device.

## Why it matters

Public record systems and appeals face heavy administrative strain—Satark Nagrik Sangathan's RTI Report Card recorded **4.13 lakh pending appeals and complaints on 30 June 2025** ([SNS Report Card 2024–25 Key Findings PDF](https://www.snsindia.org/wp-content/uploads/2025/10/Report-Card-Key-findings-2025.pdf)), and **about 3.85 lakh on 30 June 2026** ([ThePrint](https://theprint.in/india/rti-at-21-3-85-lakh-cases-pending-procedural-hurdles-flagged-in-returned-appeals/3070554/)). When records are altered, deleted, or backdated inside a server, citizens currently have no independent way to prove what was originally issued.

## How it works

```mermaid
flowchart LR
    Dept["01. Issuing Department<br/>Revenue · Land · RTI"] -- "Signed salted SHA-256" --> Log["02. Public Trust Log<br/>Append-only Merkle Tree"]
    Log -- "Signed log head (STH)" --> Watch["03. Witnesses (w1, w2)<br/>& Independent Monitor"]
    Dept -- "Authenticated /audit/export" --> Watch
    Watch -- "Co-signed checkpoint" --> Citizen["04. Citizen / Auditor<br/>Offline Browser Verifier"]
    Log -. "QR / .proof.json" .-> Citizen
    Citizen --> Check{"Hashes & Ed25519<br/>signatures match?"}
    Check -- "YES" --> OK["Verified Unchanged<br/>Exists in snapshot & intact"]
    Check -- "NO" --> Alert["Tampering Flagged<br/>TAMPER · DELETE · SPLIT_VIEW"]
```

1. **Issue & Hash (`01`):** The issuing department combines the record with a random 16-byte salt, computes its SHA-256 commitment (`record fingerprint`), and signs it with its registered Ed25519 key. Zero PII enters the public log.
2. **Append & Seal (`02`):** The Trust Log appends the entry to an RFC 6962 / RFC 9162 Merkle tree and signs a checkpoint (`log snapshot` / STH).
3. **Cross-check (`03`):** Independent witnesses (`w1`, `w2`) verify append-only consistency and co-sign checkpoints, while the monitor cross-checks department `/audit/export` data against the public log.
4. **Verify Offline (`04`):** Citizens check a `PSP1:` QR code or `.proof.json` file locally in the browser with zero network calls, backed by a pinned trust bundle (`web/public/trust.json`).

> See the interactive **Normal flow / If someone tampers** flowchart at **`/how-it-works`** in the web app.

## Features

- **Log and proofs:** RFC 8785-style canonical JSON, 16-byte salted SHA-256 commitments, RFC 6962 / RFC 9162 Merkle inclusion and consistency proofs, linked `issue -> correct -> revoke` chains.
- **Independent monitor:** Own database, pinned public keys, and 10 alert kinds (`RECORD_TAMPERED`, `RECORD_DELETED`, `BACKDATED`, `CONSISTENCY_FAIL`, `ROOT_MISMATCH`, `LOG_ENTRY_CHANGED`, `LOG_SHRANK`, `SPLIT_VIEW`, `BAD_CHECKPOINT_SIG`, `BAD_ISSUER_SIGNATURE`).
- **Witnesses:** Two co-signing witnesses (`w1`, `w2`) storing equivocation evidence to defend against split-view attacks.
- **Key lifecycle:** Registrar-signed `key_enroll` and `key_revoke` entries (with optional `compromised_from_index` suspect window) ordered strictly by log index.
- **Citizen verifier (`/verify`):** Offline Service Worker (`pramansetu-verify-v21`, network-first HTML with offline fallback) + framework-free TypeScript verifier (`@noble/hashes`, `@noble/ed25519`), QR camera scan / file upload / paste, print stylesheet, three-state result hero, and English / Hindi / Marathi UI *(Hindi and Marathi translations are drafts needing native review)*.
- **Interactive guide (`/how-it-works`) & log explorer (`/log`):** End-to-end interactive flowchart (Normal flow vs. Tamper detection), inline-SVG Merkle inclusion proof diagram, plain-language glossary, and paginated public register explorer with proof drawer.
- **Refined Light & Dark UI:** Civic precision Light theme and Obsidian/Slate Dark theme, new **PramanSetu** civic navy & saffron bridge logo (`web/app/icon.svg`), mobile app preview, and Attack Mode demo (`/attack`) gated behind `DEMO_MODE=true` + `DEMO_TOKEN`.

## Screenshots

| Home (`/`) | Offline Verifier — Verified (`/verify`) | Offline Verifier — Caveat (`/verify`) |
| --- | --- | --- |
| ![Home page](docs/screenshots/after/home-1280.jpg) | ![Verified state](docs/screenshots/after/verify-verified-1280.jpg) | ![Caveat state](docs/screenshots/after/verify-caveat-1280.jpg) |
| **Department QR (`/department`)** | **Auditor Monitor (`/monitor`)** | **Attack Mode (`/attack`)** |
| ![Department QR](docs/screenshots/after/department-1280.jpg) | ![Monitor dashboard](docs/screenshots/after/monitor-1280.jpg) | ![Attack mode](docs/screenshots/after/attack-1280.jpg) |

## Quick start

**Prerequisites:** Python 3.11+, Node.js 20+, and (optionally) Docker Compose.  
**Ports:** Web UI `3000` · Trust Log `8001` · Departments `8002` · Monitor `8003` · Demo Attacks `8004` · Witnesses `8005`, `8006` · Postgres `5432`.

### Local (SQLite) — *tested by the authors on macOS (`make test`, `npm run test:e2e`)*

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
cd web && npm ci && npm run build && cd ..

cp .env.example .env           # replace CHANGE_ME_* tokens (set DEMO_MODE=true for Attack Mode)
python scripts/init_setup.py   # generates isolated keys, pubkeys/, and pins keys into .env
make test                      # compose lint, docs links, pytest, vitest, typecheck, lint, build
```

To run the full stack locally, start `services.log.app` (`8001`), run `scripts/registrar.py bootstrap`, start `departments` (`8002`), `monitor` (`8003`), `w1` (`8005`), `w2` (`8006`), `attacks` (`8004`), and `cd web && npm run start` (`3000`), then run `python scripts/seed_data.py` and `python scripts/export_trust_bundle.py`. Run Playwright + `axe-core` browser tests with `cd web && npx playwright install chromium && npm run test:e2e`.

### Docker Compose (PostgreSQL) — *verified end to end on macOS arm64 (Docker 29.10 / Compose v5.8)*

```bash
cp .env.example .env           # replace CHANGE_ME_* tokens
python scripts/init_setup.py
DEMO_MODE=true docker compose --profile demo up --build -d
python scripts/healthcheck.py
python scripts/seed_data.py
python scripts/export_trust_bundle.py
set -a && source .env && set +a && python scripts/demo_run.py
make reset                     # resets demo DBs and verifies 0 open alerts
```

To stop all containers cleanly: `docker compose --profile demo down`.

## Try the 4-minute demo

Follow [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) for a step-by-step walkthrough across `/`, `/department`, `/verify`, `/attack`, `/monitor`, and `/tree`.

## Results

All evaluation runs used an **in-process ASGI + SQLite test harness** (20 fresh runs per scenario in [docs/EVALUATION.md](docs/EVALUATION.md)). Benchmark numbers used **100,000 synthetic entries** on macOS arm64 / SQLite ([docs/BENCHMARK.md](docs/BENCHMARK.md)).

| Evaluation / Benchmark Metric | Measured Result | Caveat / Notes |
| --- | --- | --- |
| Clean run (issue + correct + revoke + witnesses) | `20` / `20` clean, `0` false positives | Median `27.36 ms` |
| Tamper, delete, rollback, backdate, log-rewrite, log-shrink, split-view (witness & direct), forge-issuer (colluding) | `20` / `20` detected, `0` missed, `0` false positives | Median `13.55 ms` – `31.61 ms` |
| `forge-issuer (blocked)` | `20` / `20` | **Prevented at the log** (rejected at append, 0 monitor alerts) |
| `compromised-key` | `20/20` suspect window flagged, `20/20` post-revocation rejected, `20/20` colluding-log alerted | `20/20` accepted before revocation (**documented limitation**, not a detection) |
| Verification at `100,000` entries (target `< 2 s`) | Python `0.1062 ms` · TypeScript `3.0427 ms` | Inclusion proof median `17` nodes (`544` bytes) |
| Live `POST /log/append` (`CHECKPOINT_EVERY=1`, 500 appends) | Median `1.25 ms` · p95 `1.61 ms` | 100k bulk DB load took `0.211 s` (bypasses API sig checks) |

## Repository structure

```text
pramansetu/
├── core/                 Shared Python crypto, canonical JSON, RFC 6962/9162 Merkle, verification
├── services/
│   ├── log/              Append-only Trust Log API and log_db
│   ├── departments/      Synthetic Revenue, Land, and RTI issuer service and dept_db
│   ├── monitor/          Independent auditor service, monitor_db, and alert engine
│   └── witness/          Checkpoint co-signing witness service (w1, w2)
├── attacks/              Demo-only insider attack simulator (requires DEMO_MODE=true)
├── web/                  Next.js App Router UI + offline TypeScript verifier (web/lib/)
├── shared/               Frozen JSON Schemas and cross-language test vectors
├── scripts/              Setup, registrar CLI, seeding, benchmark, evaluation, link/compose linters
├── prototype/            Original standalone reference prototype (trustlog_prototype.py)
├── tests/                Python unit, differential, and integration tests (101 tests)
└── docs/                 Architecture, frozen formats, threat model, benchmark, evaluation, guides
```

## Security model in brief

- **Insider threat:** Protects against silent alteration, deletion, rollback, or backdating in department databases and equivocation/truncation by a compromised log operator.
- **What is detected:** Content mismatches, missing records, backdating, log rewrites/shrinks, split-view forks, bad signatures, and post-revocation entries.
- **What is not detected:** Tampering before any monitor/witness observes the log, simultaneous collusion of the log and *all* monitors/witnesses, or factually false records signed by an unrevoked stolen key.
- **Trust assumptions:** At least one honest monitor or witness, authenticated `/audit/export` access, and a pinned registrar public key (`w1` and `w2` are operated by the same team in this demo).
- **Demo-only components:** `attacks/` (`DEMO_MODE=true`) and `scripts/demo_run.py` must never run outside local demos. See [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md).

### What this does NOT guarantee

A valid proof **only** proves a record was logged at its checkpoint and has remained unchanged since. It does **not** guarantee factual truth, legal validity/admissibility, or current global consistency from an offline proof alone.

## Documentation, Stack & Credits

- **Documentation:** [docs/README.md](docs/README.md) (index) · [ARCHITECTURE.md](docs/ARCHITECTURE.md) · [FORMATS.md](docs/FORMATS.md) · [THREAT_MODEL.md](docs/THREAT_MODEL.md) · [EVALUATION.md](docs/EVALUATION.md) · [BENCHMARK.md](docs/BENCHMARK.md) · [QA_CHECKLIST.md](docs/QA_CHECKLIST.md) · [UI_GUIDE.md](docs/UI_GUIDE.md)
- **Tech stack:** Python 3.11+, FastAPI, SQLAlchemy 2.0, PostgreSQL 16 / SQLite, `cryptography`, `cbor2`; Next.js 15, React 19, TypeScript, Tailwind CSS, `@noble/hashes`, `@noble/ed25519`, `cbor-x`, `fflate`, `jsqr`, `qrcode`, `recharts`.
- **AI tools & libraries:** See [TOOLS_USED.md](TOOLS_USED.md).
- **Team & event:** **Bharat Trust Log: A National Transparency Log for Government Records** (Incursion 2027, Glass Wall track, **GW-4**) · GDG DIT × Incursion 2027 · **Team Xcaliber**, Pimpri Chinchwad College of Engineering, Pune.
- **License:** [MIT License](LICENSE).
- **References:** [RFC 6962](https://datatracker.ietf.org/doc/html/rfc6962) · [RFC 9162](https://datatracker.ietf.org/doc/html/rfc9162) · [RFC 8785](https://datatracker.ietf.org/doc/html/rfc8785) · [RFC 8032](https://datatracker.ietf.org/doc/html/rfc8032) · [W3C VC 2.0](https://www.w3.org/TR/vc-data-model-2.0/) · [Certificate Transparency](https://certificate.transparency.dev/) · [SNS RTI Report Card 2024–25](https://www.snsindia.org/wp-content/uploads/2025/10/Report-Card-Key-findings-2025.pdf)
