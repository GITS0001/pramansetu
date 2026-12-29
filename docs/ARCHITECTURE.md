# Pramansetu Architecture

Each service is an independent process with its own database and its own Ed25519 keys. Services communicate only over HTTP and share only `pramansetu_core` (and the TypeScript port in `web/lib/`).

```mermaid
flowchart LR
    Citizen["Citizen Browser<br/>/verify (Offline TS + SW)"]
    Web["Next.js Web App (:3000)<br/>Allowlisted Server Proxy (/api/*)"]
    Dept["Department Service (:8002)<br/>Revenue | Land | RTI"]
    DeptDB[("dept_db (dept_user)<br/>department_records")]
    Log["Trust Log Service (:8001)"]
    LogDB[("log_db (log_user)<br/>log_entries | checkpoints | enrolled_keys")]
    Monitor["Independent Monitor (:8003)"]
    MonitorDB[("monitor_db (monitor_user)<br/>monitor_checkpoints | monitor_entries | alerts")]
    Witnesses["Witnesses w1 (:8005) & w2 (:8006)"]
    RegInit["registrar-init (one-shot)"]
    RegKeys[("registrar_keys/ (isolated, ro)")]
    PubKeys[("pubkeys/ (public keys only, :ro)")]

    Citizen <-- "HTTPS / localhost" --> Web
    Web -- "Public Log & Dept APIs" --> Log
    Web -- "Public Dept APIs" --> Dept
    Web -- "Bearer MONITOR_TOKEN" --> Monitor
    Dept <--> DeptDB
    Log <--> LogDB
    Monitor <--> MonitorDB
    RegInit -. "reads registrar_keys/" .-> RegKeys
    RegInit -- "POST /log/append (key_enroll)" --> Log
    Witnesses -. "reads pubkeys/ (:ro)" .-> PubKeys
    Dept -- "HTTP POST /log/append" --> Log
    Monitor -- "HTTP GET /log/*" --> Log
    Monitor -- "HTTP GET /witness/*" --> Witnesses
    Monitor -- "HTTP GET /audit/export (Bearer AUDIT_TOKEN)" --> Dept
```

## Services, Ports, Databases & Key Custody (`docker-compose.yml`)

| Service | Host Port | Database & User | Private Key Mount | Public Key Source |
| --- | --- | --- | --- | --- |
| `postgres` | `5433` -> `5432` | `log_db`, `dept_db`, `monitor_db`, `w1_db`, `w2_db` | *(none)* | *(none)* |
| `log` | `8001` | `log_db` (`log_user`) | `./keys/log:/app/keys` | `./pubkeys:/app/pubkeys:ro` |
| `registrar-init` | *(one-shot)* | *(none)* | `./registrar_keys:ro`, `./keys/departments` | `./pubkeys:/app/pubkeys` |
| `departments` | `8002` | `dept_db` (`dept_user`) | `./keys/departments:/app/keys` | `./pubkeys:/app/pubkeys:ro` |
| `monitor` | `8003` | `monitor_db` (`monitor_user`) | *(none)* | Env vars (`LOG_PUBKEY_HEX`, `REGISTRAR_PUBKEY_HEX`, `WITNESS_PUBKEYS`) |
| `w1` | `8005` | `w1_db` (`w1_user`) | `./keys/witness_w1:/app/keys` | `./pubkeys:/app/pubkeys:ro` |
| `w2` | `8006` -> `8005` | `w2_db` (`w2_user`) | `./keys/witness_w2:/app/keys` | `./pubkeys:/app/pubkeys:ro` |
| `web` | `3000` | *(none)* | *(none)* | `./web/public/trust.json` |
| `attacks` (`demo` profile) | `8004` | Direct access to `log_db`, `dept_db`, `monitor_db` | `./keys/log:ro`, `./keys/departments:ro`, `./registrar_keys:ro` | `./pubkeys:/app/pubkeys:ro` |

## Record Lifecycle & Tamper-Detection Flowchart

```mermaid
flowchart TD
    A["Department creates record<br/>(Revenue / Land / RTI)"] --> B["Generate 16-byte random salt<br/>Compute SHA-256 commitment"]
    B --> C["Sign entry with department<br/>Ed25519 private key"]
    C --> D["POST /log/append<br/>Trust Log validates enrolled key"]
    D --> E["Append leaf to RFC 9162 Merkle tree<br/>Sign checkpoint (STH)"]
    E --> F["Witnesses w1 & w2 verify<br/>consistency proof & co-sign"]
    E --> G["Monitor fetches log + /audit/export<br/>into independent monitor_db"]
    F --> G
    E --> H["Citizen receives record +<br/>PSP1: QR / .proof.json"]
    G --> I{"Monitor detects<br/>any mismatch?"}
    I -- "No" --> J["0 open alerts<br/>History consistent"]
    I -- "Yes" --> K["Raise public alert:<br/>TAMPER / DELETE / BACKDATED /<br/>SPLIT_VIEW / LOG_SHRANK"]
    H --> L{"Browser offline verifier:<br/>Hashes & Ed25519 valid?"}
    L -- "Yes" --> M["Verified Unchanged<br/>(against pinned trust.json)"]
    L -- "No" --> N["Could Not Confirm<br/>(tampered or untrusted key)"]
```

## Frontend Routes & Offline Strategy (`web/`)

- **`/`** — Landing page (Hero + 4-stage Trust Flow, ProofConsole, ComparisonTable, `4 × 2` InteractiveFeaturesGrid, SecuritySimulator, SystemArchitectureDiagram, MobileAppPreview, FAQ, FinalCta).
- **`/how-it-works`** — Interactive end-to-end flowchart (`PramansetuFlowchart.tsx`, Normal / Tamper toggle), Merkle inclusion proof diagram, and plain-language glossary.
- **`/log`** — Paginated public register explorer with proof drawer (live `/api/log/*` with mock fallback in `web/src/api/client.ts`).
- **`/verify`** — Client-side offline Ed25519 + Merkle verifier (`web/lib/verifyPackage.ts`) backed by `web/public/trust.json` and Service Worker `pramansetu-verify-v21` (network-first HTML, cache-first `/_next/static/*`).
- **`/department`**, **`/monitor`**, **`/attack`**, **`/tree`** — Interactive service workspaces proxied through `web/app/api/*`.
- **Docker Build Reliability:** Uses explicit CSS font fallback stacks (`web/app/globals.css`) rather than build-time `next/font/google`, and all 5 Python Dockerfiles copy `shared/` (`shared/schemas/*.json`).
