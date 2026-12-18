# Pramansetu 100,000-Entry Benchmark

All **100,000** entries used in this benchmark are **synthetic** records.
Per-proof target: **one proof against a 100,000-entry log completes in under 2 seconds** (2,000 ms).

## Environment

| Property | Value |
| --- | --- |
| OS | Darwin 27.2.0 (arm64) |
| CPU | arm |
| RAM | 16.0 GB |
| Python | 3.14.6 |
| Node.js | v24.19.0 |
| Database (benchmark) | SQLite (file-backed; `CHECKPOINT_EVERY=1000` for 100k load, `CHECKPOINT_EVERY=1` for `POST /log/append` latency) |

## 1. Merkle Core (100,000 Synthetic Entries)

| Metric | Measured |
| --- | ---: |
| 100,000 appends total time | 0.125 s (801,208 entries/s) |
| Root computation (`root()`) | 0.0211 ms |
| Inclusion proof generation (median, 1,000 random indices) | 0.0048 ms |
| Inclusion proof generation (p95, 1,000 random indices) | 0.0079 ms |
| Median proof length at 100,000 entries | 17 nodes (544 bytes) |
| Consistency proof generation (`50,000 -> 100,000`) | 0.0077 ms |
| Peak traced Python memory | 19.42 MB |

## 2. Proof Verification (1,000 Random Entries at Size 100,000)

| Verifier | Per-Proof Time | Meets `< 2 s` per proof? | 1,000-Proof Throughput |
| --- | ---: | --- | ---: |
| Python `verify_inclusion` | 0.0053 ms | YES | 188,719 proofs/s (5.30 ms total) |
| Python `verify_package` (full) | 0.1062 ms | YES | 9,417 proofs/s (106.19 ms total) |
| TypeScript `verifyPackage` (Node) | 3.0427 ms | YES | 329 proofs/s (3042.75 ms total) |

## 3. Full Stack Trust Log (100,000 Entries + Live `POST /log/append`)

- **100,000-entry bulk load method:** Loaded via SQLAlchemy `bulk_insert_mappings` into SQLite with `CHECKPOINT_EVERY=1000` in **0.211 s** (this bulk path intentionally bypassed per-entry API signature checks).

| Metric | Measured |
| --- | ---: |
| 100,000-entry bulk DB load time (`CHECKPOINT_EVERY=1000`) | 0.211 s |
| Startup integrity check (`verify_startup_integrity` over 100k rows) | 1.281 s |
| SQLite DB file size (100k entries + checkpoint) | 48.97 MB |
| API fetch + full `verify_package` (100 random entries) | 1.51 ms / entry (150.50 ms total) |
| Real `POST /log/append` (`CHECKPOINT_EVERY=1`, 500 appends) median / p95 | 1.25 ms / 1.61 ms |
