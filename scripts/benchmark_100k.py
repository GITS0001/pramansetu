"""100,000-entry synthetic benchmark for Merkle core, Python & TS verifiers, and Trust Log API."""

from __future__ import annotations

import json
import os
import platform
import random
import statistics
import subprocess
import tempfile
import time
import tracemalloc
from datetime import datetime, timezone
from pathlib import Path

from fastapi.testclient import TestClient

from pramansetu_core.canonical import canonical_str
from pramansetu_core.checkpoint import create_checkpoint
from pramansetu_core.crypto import compute_commitment, generate_keypair
from pramansetu_core.entries import append_log_time, build_entry, hash_log_entry
from pramansetu_core.merkle import MerkleTree, verify_inclusion
from pramansetu_core.verify import verify_package
from services.log.app import create_log_app
from services.log.config import LogSettings
from services.log.db import create_log_engine, init_log_db
from services.log.models import CheckpointRow, EnrolledKeyRow, LogEntryRow
from services.log.service import TrustLogService

N_ENTRIES = 100_000
N_SAMPLE = 1_000
CHECKPOINT_EVERY = 1_000


def _get_system_info() -> dict[str, str]:
    cpu = platform.processor() or platform.machine()
    ram_gb = "unknown"
    try:
        if platform.system() == "Darwin":
            mem_bytes = int(subprocess.check_output(["sysctl", "-n", "hw.memsize"]).decode().strip())
            ram_gb = f"{mem_bytes / (1024**3):.1f} GB"
        elif Path("/proc/meminfo").exists():
            for line in Path("/proc/meminfo").read_text().splitlines():
                if line.startswith("MemTotal:"):
                    kb = int(line.split()[1])
                    ram_gb = f"{kb / (1024**2):.1f} GB"
                    break
    except Exception:
        pass
    node_ver = subprocess.check_output(["node", "--version"]).decode().strip()
    return {
        "os": f"{platform.system()} {platform.release()} ({platform.machine()})",
        "cpu": cpu,
        "ram": ram_gb,
        "python": platform.python_version(),
        "node": node_ver,
    }


def main() -> int:
    root_dir = Path(__file__).resolve().parents[1]
    rng = random.Random(2027)
    sys_info = _get_system_info()

    # 1. Merkle core 100k benchmark
    tracemalloc.start()
    tree = MerkleTree()
    raw_leaves = [f"synth-leaf-{i}".encode("ascii") for i in range(N_ENTRIES)]

    t0 = time.perf_counter()
    for item in raw_leaves:
        tree.append(item)
    append_s = time.perf_counter() - t0
    _, peak_bytes = tracemalloc.get_traced_memory()
    tracemalloc.stop()

    t0 = time.perf_counter()
    root_100k = tree.root()
    root_ms = (time.perf_counter() - t0) * 1000.0

    sample_indices = [rng.randrange(N_ENTRIES) for _ in range(N_SAMPLE)]
    inc_times_ms: list[float] = []
    sample_proofs: list[list[bytes]] = []
    for idx in sample_indices:
        ts = time.perf_counter()
        p = tree.inclusion_proof(idx)
        inc_times_ms.append((time.perf_counter() - ts) * 1000.0)
        sample_proofs.append(p)
    inc_sorted = sorted(inc_times_ms)
    inc_median_ms = statistics.median(inc_sorted)
    inc_p95_ms = inc_sorted[int(0.95 * len(inc_sorted)) - 1]
    median_proof_len = int(statistics.median(len(p) for p in sample_proofs))
    median_proof_bytes = median_proof_len * 32

    t0 = time.perf_counter()
    con_proof = tree.consistency_proof(50_000, N_ENTRIES)
    con_ms = (time.perf_counter() - t0) * 1000.0
    assert len(con_proof) > 0

    # 2. Verification (Python verify_inclusion + verify_package, and TS verifyPackage) on 1,000 entries
    t0 = time.perf_counter()
    for raw_idx, proof in zip(sample_indices, sample_proofs):
        assert verify_inclusion(raw_leaves[raw_idx], raw_idx, N_ENTRIES, proof, root_100k)
    py_inc_total_ms = (time.perf_counter() - t0) * 1000.0

    issuer_priv, issuer_pub = generate_keypair()
    log_priv, log_pub = generate_keypair()
    salt = bytes.fromhex("00112233445566778899aabbccddeeff")
    clock = lambda: datetime(2026, 12, 17, 12, 0, 0, tzinfo=timezone.utc)

    # Build 1,000 real signed entries & packages against a 100k-leaf tree
    entry_tree = MerkleTree([bytes([i & 0xFF]) * 32 for i in range(N_ENTRIES - N_SAMPLE)])
    packages: list[dict] = []
    for k in range(N_SAMPLE):
        rec = {"cert": f"SYNTH-BENCH-{k}", "amount": 1000 + k}
        e = append_log_time(
            build_entry(
                commitment=compute_commitment(rec, salt),
                dept="revenue",
                key_id="rev-bench-1",
                ref=f"revenue-{k:012x}",
                version=1,
                claimed_date="2026-12-17",
                kind="issue",
                prev_version=None,
                private_key=issuer_priv,
            ),
            clock=clock,
        )
        idx = entry_tree.append_leaf_hash(hash_log_entry(e))
        packages.append({"record": rec, "entry": e, "index": idx})

    cp_100k = create_checkpoint(
        log="bharat-trust-log",
        size=entry_tree.size,
        root=entry_tree.root().hex(),
        private_key=log_priv,
        clock=clock,
    )
    full_packages = [
        {
            "record": p["record"],
            "salt": salt.hex(),
            "entry": p["entry"],
            "index": p["index"],
            "proof": [n.hex() for n in entry_tree.inclusion_proof(p["index"])],
            "checkpoint": cp_100k,
            "issuer_pub": issuer_pub.hex(),
            "log_pub": log_pub.hex(),
        }
        for p in packages
    ]

    t_log_pub = log_pub.hex()
    t_iss_pubs = {"rev-bench-1": issuer_pub.hex()}

    t0 = time.perf_counter()
    for pkg in full_packages:
        res = verify_package(pkg, trusted_log_pub=t_log_pub, trusted_issuer_pubs=t_iss_pubs)
        assert res["valid"] and res["keys_verified"]
    py_pkg_total_ms = (time.perf_counter() - t0) * 1000.0

    with tempfile.TemporaryDirectory() as td:
        td_path = Path(td)
        bundle_path = td_path / "verify.bundle.mjs"
        pkgs_path = td_path / "packages.json"
        pkgs_path.write_text(
            json.dumps({"packages": full_packages, "trustedLogPub": t_log_pub, "trustedIssuerPubs": t_iss_pubs}),
            encoding="utf-8",
        )
        esbuild_bin = root_dir / "web" / "node_modules" / ".bin" / "esbuild"
        subprocess.check_call(
            [
                str(esbuild_bin),
                str(root_dir / "web" / "lib" / "verify.ts"),
                "--bundle",
                "--format=esm",
                "--platform=node",
                f"--outfile={bundle_path}",
            ],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        ts_out = subprocess.check_output(
            ["node", str(root_dir / "scripts" / "bench_ts.mjs"), str(bundle_path), str(pkgs_path)]
        ).decode()
        ts_stats = json.loads(ts_out)

        # 3. Full stack 100,000-entry SQLite DB + startup integrity + API fetch/verify
        db_file = td_path / "bench_log_100k.db"
        keys_dir = td_path / "keys"
        keys_dir.mkdir(parents=True, exist_ok=True)
        (keys_dir / "log_ed25519.key").write_text(log_priv.hex() + "\n", encoding="utf-8")
        (keys_dir / "log_ed25519.pub").write_text(log_pub.hex() + "\n", encoding="utf-8")

        db_url = f"sqlite:///{db_file}"
        engine = create_log_engine(db_url)
        sf = init_log_db(engine)

        # Bulk-insert 100k synthetic entries (with CHECKPOINT_EVERY=1000)
        from pramansetu_core.keys import build_key_enroll

        reg_priv, reg_pub = generate_keypair()
        enroll_entry = append_log_time(
            build_key_enroll(
                registrar_key_id="registrar-1",
                registrar_private_key=reg_priv,
                dept="revenue",
                target_key_id="rev-bench-1",
                target_public_key=issuer_pub,
                claimed_date="2026-12-17",
            ),
            clock=clock,
        )
        enroll_canon = canonical_str(enroll_entry)
        enroll_lh = hash_log_entry(enroll_entry).hex()

        base_entry = full_packages[0]["entry"]
        base_canon = canonical_str(base_entry)
        base_lh = hash_log_entry(base_entry).hex()
        stack_tree = MerkleTree([bytes.fromhex(enroll_lh)] + [bytes.fromhex(base_lh)] * (N_ENTRIES - 1))
        stack_cp = create_checkpoint(
            log="bharat-trust-log",
            size=N_ENTRIES,
            root=stack_tree.root().hex(),
            private_key=log_priv,
            clock=clock,
        )

        t0 = time.perf_counter()
        with sf() as session:
            session.add(
                EnrolledKeyRow(
                    key_id="rev-bench-1",
                    dept="revenue",
                    public_key_hex=issuer_pub.hex(),
                    status="active",
                    enrolled_index=0,
                    revoked_index=None,
                    compromised_from_index=None,
                    enrolled_at="2026-12-17T12:00:00Z",
                )
            )
            batch: list[dict] = [{"idx": 0, "entry_json": enroll_canon, "leaf_hash": enroll_lh}]
            for idx in range(1, N_ENTRIES):
                batch.append({"idx": idx, "entry_json": base_canon, "leaf_hash": base_lh})
                if len(batch) >= 5000:
                    session.bulk_insert_mappings(LogEntryRow, batch)
                    batch.clear()
            if batch:
                session.bulk_insert_mappings(LogEntryRow, batch)
            session.add(
                CheckpointRow(
                    size=stack_cp["size"],
                    root=stack_cp["root"],
                    time=stack_cp["time"],
                    sig_json=json.dumps(stack_cp),
                )
            )
            session.commit()
        bulk_load_s = time.perf_counter() - t0

        db_size_mb = db_file.stat().st_size / (1024 * 1024)
        log_cfg = LogSettings(
            database_url=db_url,
            keys_dir=str(keys_dir),
            registrar_pubkey_hex=reg_pub.hex(),
            checkpoint_every=CHECKPOINT_EVERY,
        )

        t0 = time.perf_counter()
        log_app = create_log_app(log_cfg, clock=clock)
        startup_s = time.perf_counter() - t0

        # Query 100 random record entries (1..N-1) through FastAPI TestClient and verify full proof packages
        api_sample_n = 100
        api_indices = [rng.randrange(1, N_ENTRIES) for _ in range(api_sample_n)]
        t0 = time.perf_counter()
        with TestClient(log_app) as client:
            cp_live = client.get("/log/checkpoint").json()
            for idx in api_indices:
                ent = client.get(f"/log/entry/{idx}").json()["entry"]
                prf = client.get("/log/proof/inclusion", params={"index": idx, "tree_size": cp_live["size"]}).json()["proof"]
                pkg = {
                    "record": full_packages[0]["record"],
                    "salt": salt.hex(),
                    "entry": ent,
                    "index": idx,
                    "proof": prf,
                    "checkpoint": cp_live,
                    "issuer_pub": issuer_pub.hex(),
                    "log_pub": log_pub.hex(),
                }
                assert verify_package(pkg, trusted_log_pub=t_log_pub, trusted_issuer_pubs=t_iss_pubs)["valid"]
        api_total_ms = (time.perf_counter() - t0) * 1000.0

        # 4. Real POST /log/append latency (with checkpoint on every append, 500 appends)
        append_db_url = f"sqlite:///{td_path / 'bench_append.db'}"
        append_cfg = LogSettings(
            database_url=append_db_url,
            keys_dir=str(keys_dir),
            registrar_pubkey_hex=reg_pub.hex(),
            checkpoint_every=1,
        )
        append_app = create_log_app(append_cfg, clock=clock)
        append_latencies_ms: list[float] = []
        with TestClient(append_app) as ac:
            from scripts.registrar import enroll_key

            enroll_key(
                ac,
                registrar_key_id="registrar-1",
                registrar_priv=reg_priv,
                dept="revenue",
                target_key_id="rev-bench-1",
                target_pub=issuer_pub,
            )
            for k in range(500):
                rec = {"cert": f"SYNTH-APPEND-{k}", "amount": 500 + k}
                ent_req = build_entry(
                    commitment=compute_commitment(rec, salt),
                    dept="revenue",
                    key_id="rev-bench-1",
                    ref=f"revenue-app-{k:08x}",
                    version=1,
                    claimed_date="2026-12-17",
                    kind="issue",
                    prev_version=None,
                    private_key=issuer_priv,
                )
                ta = time.perf_counter()
                resp = ac.post("/log/append", json=ent_req)
                append_latencies_ms.append((time.perf_counter() - ta) * 1000.0)
                assert resp.status_code == 200
        append_sorted = sorted(append_latencies_ms)
        append_median_ms = statistics.median(append_sorted)
        append_p95_ms = append_sorted[int(0.95 * len(append_sorted)) - 1]

    py_inc_per_ms = py_inc_total_ms / N_SAMPLE
    py_pkg_per_ms = py_pkg_total_ms / N_SAMPLE
    ts_pkg_per_ms = ts_stats["per_proof_ms"]

    md = f"""# Pramansetu 100,000-Entry Benchmark

All **100,000** entries used in this benchmark are **synthetic** records.
Per-proof target: **one proof against a 100,000-entry log completes in under 2 seconds** (2,000 ms).

## Environment

| Property | Value |
| --- | --- |
| OS | {sys_info['os']} |
| CPU | {sys_info['cpu']} |
| RAM | {sys_info['ram']} |
| Python | {sys_info['python']} |
| Node.js | {sys_info['node']} |
| Database (benchmark) | SQLite (file-backed; `CHECKPOINT_EVERY={CHECKPOINT_EVERY}` for 100k load, `CHECKPOINT_EVERY=1` for `POST /log/append` latency) |

## 1. Merkle Core (100,000 Synthetic Entries)

| Metric | Measured |
| --- | ---: |
| 100,000 appends total time | {append_s:.3f} s ({N_ENTRIES / append_s:,.0f} entries/s) |
| Root computation (`root()`) | {root_ms:.4f} ms |
| Inclusion proof generation (median, 1,000 random indices) | {inc_median_ms:.4f} ms |
| Inclusion proof generation (p95, 1,000 random indices) | {inc_p95_ms:.4f} ms |
| Median proof length at 100,000 entries | {median_proof_len} nodes ({median_proof_bytes} bytes) |
| Consistency proof generation (`50,000 -> 100,000`) | {con_ms:.4f} ms |
| Peak traced Python memory | {peak_bytes / (1024 * 1024):.2f} MB |

## 2. Proof Verification (1,000 Random Entries at Size 100,000)

| Verifier | Per-Proof Time | Meets `< 2 s` per proof? | 1,000-Proof Throughput |
| --- | ---: | --- | ---: |
| Python `verify_inclusion` | {py_inc_per_ms:.4f} ms | {'YES' if py_inc_per_ms < 2000 else 'NO'} | {1000.0 / (py_inc_total_ms / 1000.0):,.0f} proofs/s ({py_inc_total_ms:.2f} ms total) |
| Python `verify_package` (full) | {py_pkg_per_ms:.4f} ms | {'YES' if py_pkg_per_ms < 2000 else 'NO'} | {1000.0 / (py_pkg_total_ms / 1000.0):,.0f} proofs/s ({py_pkg_total_ms:.2f} ms total) |
| TypeScript `verifyPackage` (Node) | {ts_pkg_per_ms:.4f} ms | {'YES' if ts_pkg_per_ms < 2000 else 'NO'} | {1000.0 / (ts_stats['total_ms'] / 1000.0):,.0f} proofs/s ({ts_stats['total_ms']:.2f} ms total) |

## 3. Full Stack Trust Log (100,000 Entries + Live `POST /log/append`)

- **100,000-entry bulk load method:** Loaded via SQLAlchemy `bulk_insert_mappings` into SQLite with `CHECKPOINT_EVERY={CHECKPOINT_EVERY}` in **{bulk_load_s:.3f} s** (this bulk path intentionally bypassed per-entry API signature checks).

| Metric | Measured |
| --- | ---: |
| 100,000-entry bulk DB load time (`CHECKPOINT_EVERY={CHECKPOINT_EVERY}`) | {bulk_load_s:.3f} s |
| Startup integrity check (`verify_startup_integrity` over 100k rows) | {startup_s:.3f} s |
| SQLite DB file size (100k entries + checkpoint) | {db_size_mb:.2f} MB |
| API fetch + full `verify_package` (100 random entries) | {api_total_ms / api_sample_n:.2f} ms / entry ({api_total_ms:.2f} ms total) |
| Real `POST /log/append` (`CHECKPOINT_EVERY=1`, 500 appends) median / p95 | {append_median_ms:.2f} ms / {append_p95_ms:.2f} ms |
"""
    out_path = root_dir / "docs" / "BENCHMARK.md"
    out_path.write_text(md, encoding="utf-8")
    print(md)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
