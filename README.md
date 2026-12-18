# Pramansetu

**Pramansetu** (*praman* = proof, *setu* = bridge) is a Certificate-Transparency-style public record transparency log prototype built for **Incursion 2027 — GW-4 ("Bharat Trust Log: A National Transparency Log for Government Records")**.

Insiders (a clerk, contractor, or compromised server) can silently alter, delete, or backdate government records without leaving provable evidence. Pramansetu commits every issued record as a salted SHA-256 hash into an append-only RFC 6962 / RFC 9162 Merkle log with Ed25519-signed checkpoints, monitored by an independent auditor (`monitor`) and co-signing witnesses (`w1`, `w2`). Citizens can verify any record online or **offline** from a QR proof package (`PSP1:`) or `.proof.json`.

---

## Architecture

```mermaid
flowchart LR
    Citizen["Citizen Browser<br/>Next.js Web UI (:3000)<br/>Offline TS Verifier"]
    Log["Trust Log (:8001)<br/>log_db + keys/log"]
    Dept["Departments (:8002)<br/>Revenue / Land / RTI<br/>dept_db + keys/departments"]
    Reg["One-time Registrar<br/>registrar_keys (isolated)"]
    W1["Witness w1 (:8005)<br/>w1_db + keys/witness_w1"]
    W2["Witness w2 (:8006)<br/>w2_db + keys/witness_w2"]
    Mon["Independent Monitor (:8003)<br/>monitor_db<br/>Pinned Pubkeys via Env"]
    Atk["Demo Attack Simulator (:8004)<br/>profile: demo only"]

    Reg -- "key_enroll / key_revoke" --> Log
    Dept -- "POST /log/append" --> Log
    W1 -- "GET /log/checkpoint + consistency" --> Log
    W2 -- "GET /log/checkpoint + consistency" --> Log
    Mon -- "GET /log/* (untrusted)" --> Log
    Mon -- "GET /witness/*" --> W1
    Mon -- "GET /witness/*" --> W2
    Mon -- "GET /audit/export (Bearer AUDIT_TOKEN)" --> Dept
    Citizen -- "Server-side allowlisted proxy" --> Log
    Citizen -- "Server-side allowlisted proxy" --> Dept
    Citizen -- "Server-side allowlisted proxy" --> Mon
    Atk -. "DEMO_MODE=true only" .-> Dept
    Atk -. "DEMO_MODE=true only" .-> Log
```

- **Single crypto core:** All cryptography lives once in `core/` (`pramansetu_core`) for Python services and once in `web/lib/` (`@noble/hashes`, `@noble/ed25519`) for browser/offline verification, validated against shared vectors in `shared/test_vectors/`.
- **Strict isolation:** Every service owns its own database and database user (`log_db`, `dept_db`, `monitor_db`, `w1_db`, `w2_db`). Private keys live in per-owner directories (`keys/log/`, `keys/departments/`, `keys/witness_w1/`, `keys/witness_w2/`, `registrar_keys/`). `pubkeys/` is written only during one-time setup and mounted `:ro` everywhere else. The monitor receives pinned public keys (`LOG_PUBKEY_HEX`, `REGISTRAR_PUBKEY_HEX`, `WITNESS_PUBKEYS`) via environment variables.

---

## First-Time Setup Order (Docker Compose)

1. Copy `.env.example` to `.env` and replace all `CHANGE_ME_*` tokens:
   ```bash
   cp .env.example .env
   ```
2. Generate all isolated keypairs, export public keys to `pubkeys/`, pin `LOG_PUBKEY_HEX`, `REGISTRAR_PUBKEY_HEX`, and `WITNESS_PUBKEYS` into `.env`, and lint Compose key isolation:
   ```bash
   make setup
   # Equivalent to:
   # python scripts/init_setup.py
   # python scripts/check_compose_isolation.py
   ```
3. Start the core stack (`postgres`, `log`, `registrar-init`, `departments`, `w1`, `w2`, `monitor`, `web`):
   ```bash
   docker compose up --build -d
   ```
4. Seed synthetic records and export the offline verifier trust bundle (`web/public/trust.json`):
   ```bash
   python scripts/healthcheck.py
   python scripts/seed_data.py
   python scripts/export_trust_bundle.py
   ```

---

## Running Tests

### Python & TypeScript (without Docker)

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"       # or: pip install -r requirements.lock && pip install --no-deps -e .
cd web && npm ci && cd ..

make test
```

`make test` runs:
1. `python scripts/check_compose_isolation.py` (Docker Compose key/token isolation lint)
2. `pytest -q` (99+ unit & integration tests, including RFC 6962 vectors, Hypothesis property tests, prototype differential tests, key lifecycle, witnesses, and all attack scenarios)
3. `cd web && npm test && npm run typecheck && npm run lint && npm run build` (Vitest shared-vector + 19-case Python↔TS parity suite, `tsc --noEmit`, ESLint, and Next.js production build)

---

## Running the Demo

> **WARNING:** `attacks/` (`port 8004`) is a **demo-only** insider simulator with direct access to `log_db` and `dept_db`. It refuses to start unless `DEMO_MODE=true` and requires `Authorization: Bearer DEMO_TOKEN`. Never enable `DEMO_MODE=true` or `--profile demo` outside local demos.

```bash
make demo      # init_setup + docker compose --profile demo up + healthcheck + seed + export_trust_bundle + demo_run.py
make reset     # POST /demo/reset?confirm=true + refresh trust.json + assert 0 open monitor alerts
```

See [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) for the 4-minute presenter walkthrough.

### Web UI & Offline Verification

- Camera QR scanning requires **HTTPS** or **`http://localhost`**.
- To test Service Worker offline reload on `/verify`:
  ```bash
  cd web && npm run build && npm run start
  ```
  Visit `http://localhost:3000/verify` once, then switch the browser to Offline mode and reload. Manual browser verification steps are listed in [docs/QA_CHECKLIST.md](docs/QA_CHECKLIST.md).

---

## Data Sources & Assumptions

- **100% synthetic data:** All records (Income Certificates, Land Extracts, RTI Replies), citizens, identifiers, and 100,000 benchmark entries are synthetically generated (`scripts/seed_data.py`, `scripts/benchmark_100k.py`). Zero real personal data, financial actions, or live government systems are used.
- **Privacy boundary:** The public Trust Log stores only salted SHA-256 commitments (`SHA256(16-byte salt || canonical(record))`) and minimal metadata (`dept`, `key_id`, random `ref`, `version`, `claimed_date`, `kind`, `prev_version`, `sig`, `log_time`). Raw records and salts never enter `log_db` or public log endpoints.
- **Honest observer assumption:** Detection requires at least one honest monitor or witness, authenticated audit access (`GET /audit/export`) from the monitor to department records, and a pinned registrar public key for key lifecycle events.

---

## Limitations

- **Demo witness independence:** Both demo witnesses (`w1`, `w2`) are operated by the same team in one Compose stack. They demonstrate co-signing and equivocation evidence, not organizational independence.
- **Pre-observation tampering & total collusion:** Tampering before any monitor or witness observes the log, or simultaneous collusion of the log and *all* monitors/witnesses, cannot be detected.
- **Compromised department key before revocation:** A stolen department key can issue validly signed records until a registrar-signed `key_revoke` entry is logged; setting `compromised_from_index` flags all records by that key in `[compromised_from_index, revoke_index)` as `suspect_window` for human/auditor review.
- **Translations:** Hindi and Marathi UI strings in `web/lib/i18n.ts` are machine-drafted and require native-speaker review.
- **JavaScript `0.0` nuance:** `JSON.parse("0.0")` yields `0` in JS, so the TypeScript verifier cannot distinguish `0.0` from `0` after parsing (documented in [docs/FORMATS.md](docs/FORMATS.md)).

---

## What This Does NOT Guarantee

A valid Pramansetu proof package **only** proves that a record was committed to the transparency log at checkpoint *N* and has remained unchanged since. It explicitly does **NOT** guarantee:

- **Factual truth:** A corrupt or mistaken issuer can log a factually false record with a valid signature.
- **Legal validity or admissibility:** Cryptographic inclusion is not a legal determination.
- **Current global consistency from an offline proof:** An offline check cannot detect a split-view fork or newer correction/revocation published after the proof's checkpoint (or after the local `trust.json` bundle was exported).

---

## Evaluation & Benchmark Summary

### Attack Detection ([docs/EVALUATION.md](docs/EVALUATION.md))

20 fresh runs per scenario (`scripts/evaluate_attacks.py`, in-process ASGI + SQLite):

- **Clean runs** (issue + correct + revoke with witnesses enabled): **20/20 clean, 0 false positives** (median 27.36 ms).
- **Tampering & log attacks** (`tamper`, `delete`, `rollback`, `backdate`, `log-rewrite`, `log-shrink`, `split-view` via witnesses and direct head compare, `forge-issuer` blocked & colluding-log): **20/20 detected, 0 missed, 0 false positives** (median 13.55–31.61 ms).
- **Compromised key** (`compromised-key`): 20/20 accepted before revocation (documented limitation, not counted as miss/detection), 20/20 `suspect_window` flagged, 20/20 post-revocation forgery rejected, 20/20 colluding-log forgery alerted, **0 false positives**.

### 100,000-Entry Benchmark ([docs/BENCHMARK.md](docs/BENCHMARK.md))

100,000 synthetic entries on macOS arm64 (Python 3.14.6, Node v24.19.0, SQLite):

- **Per-proof target (`< 2 s` at 100,000 entries):** Python `verify_package` **0.106 ms** (**PASS**), TypeScript `verifyPackage` **3.043 ms** (**PASS**), median inclusion proof length **17 nodes (544 bytes)**.
- **Merkle core:** 100,000 appends in **0.125 s** (801,208 entries/s); peak Python memory **19.42 MB**.
- **Trust Log service:** 100k startup integrity check in **1.281 s**; live `POST /log/append` (`CHECKPOINT_EVERY=1`, 500 appends) median **1.25 ms**, p95 **1.61 ms**.

---

## AI Tools & Libraries Used

- **AI tools:** Antigravity, Claude, Gemini, ChatGPT (see [TOOLS_USED.md](TOOLS_USED.md) for details).
- **Python libraries:** `cryptography`, `cbor2`, `jsonschema`, `fastapi`, `uvicorn`, `sqlalchemy`, `psycopg`, `httpx`, `pydantic`, `pytest`, `hypothesis` (pinned in [requirements.lock](requirements.lock)).
- **TypeScript / Web libraries:** `next`, `react`, `tailwindcss`, `@noble/hashes`, `@noble/ed25519`, `cbor-x`, `fflate`, `qrcode`, `jsqr`, `recharts`, `vitest` (pinned in [web/package-lock.json](web/package-lock.json)).

---

## Documentation & License

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — services, databases, and key volume isolation
- [docs/FORMATS.md](docs/FORMATS.md) — frozen wire formats, canonical JSON, RFC 6962/9162 proofs, PSP1 encoding
- [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md) — attacker model, trust assumptions, non-guarantees
- [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md) — 4-minute demo script
- [docs/EVALUATION.md](docs/EVALUATION.md) — attack detection evaluation (20 runs/scenario)
- [docs/BENCHMARK.md](docs/BENCHMARK.md) — 100,000-entry performance benchmark
- [LICENSE](LICENSE) — MIT License
