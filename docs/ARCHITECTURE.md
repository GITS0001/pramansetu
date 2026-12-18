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
    PubKeys[("pubkeys/ (public keys only)")]

    Citizen <-- "HTTPS / localhost" --> Web
    Web -- "Public Log & Dept APIs" --> Log
    Web -- "Public Dept APIs" --> Dept
    Web -- "Bearer MONITOR_TOKEN" --> Monitor
    Dept <--> DeptDB
    Log <--> LogDB
    Monitor <--> MonitorDB
    RegInit -. "reads registrar_keys/" .-> RegKeys
    RegInit -- "POST /log/append (key_enroll)" --> Log
    Monitor -. "reads pubkeys/ (ro)" .-> PubKeys
    Witnesses -. "reads pubkeys/" .-> PubKeys
    Dept -- "HTTP POST /log/append" --> Log
    Monitor -- "HTTP GET /log/*" --> Log
    Monitor -- "HTTP GET /witness/*" --> Witnesses
    Monitor -- "HTTP GET /audit/export (Bearer AUDIT_TOKEN)" --> Dept
```

## Private Key Volume Isolation

| Container | Private Key Mounts | Public Key Mounts |
| --- | --- | --- |
| `log` | `./keys/log:/app/keys` | `./pubkeys:/app/pubkeys:ro` |
| `departments` | `./keys/departments:/app/keys` | `./pubkeys:/app/pubkeys:ro` |
| `w1` | `./keys/witness_w1:/app/keys` | `./pubkeys:/app/pubkeys:ro` |
| `w2` | `./keys/witness_w2:/app/keys` | `./pubkeys:/app/pubkeys:ro` |
| `registrar-init` (one-time) | `./registrar_keys:/app/registrar_keys:ro`, `./keys/departments:/app/keys` | `./pubkeys:/app/pubkeys` |
| `monitor` | *(none)* | *(none — pinned via `LOG_PUBKEY_HEX`, `REGISTRAR_PUBKEY_HEX`, `WITNESS_PUBKEYS`)* |
| `web` | *(none)* | `./web/public:/app/public` |
| `attacks` (`demo` profile only) | `./keys/log:ro`, `./keys/departments:ro`, `./registrar_keys:ro` | `./pubkeys:/app/pubkeys:ro` |
