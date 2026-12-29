"""One-command local SQLite E2E runner (no Docker required).

Starts log, registrar bootstrap, departments, w1, w2, monitor, attacks, and Next.js web,
seeds 15 synthetic records, exports web/public/trust.json, runs scripts/demo_run.py
(including full reset with witnesses), and optionally runs Playwright E2E tests.

Usage:
  python scripts/e2e_local.py
  python scripts/e2e_local.py --with-playwright
"""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))


def _wait_health(url: str, name: str, timeout: float = 25.0) -> None:
    deadline = time.time() + timeout
    while time.time() < deadline:
        try:
            with urllib.request.urlopen(url, timeout=2.0) as resp:
                if resp.status == 200:
                    return
        except Exception:
            time.sleep(0.35)
    raise RuntimeError(f"Timed out waiting for {name} at {url}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Run full Pramansetu local SQLite stack + E2E checks.")
    parser.add_argument("--with-playwright", action="store_true", help="Also run `npm run test:e2e` in web/")
    args = parser.parse_args()

    procs: list[subprocess.Popen] = []
    with tempfile.TemporaryDirectory(prefix="pramansetu-e2e-") as tmp:
        tmp_path = Path(tmp)
        env = os.environ.copy()
        env.update(
            {
                "LOG_DATABASE_URL": f"sqlite:///{tmp_path / 'log.db'}",
                "DEPT_DATABASE_URL": f"sqlite:///{tmp_path / 'dept.db'}",
                "MONITOR_DATABASE_URL": f"sqlite:///{tmp_path / 'monitor.db'}",
                "W1_DATABASE_URL": f"sqlite:///{tmp_path / 'w1.db'}",
                "W2_DATABASE_URL": f"sqlite:///{tmp_path / 'w2.db'}",
                "LOG_URL": "http://127.0.0.1:8001",
                "DEPT_URL": "http://127.0.0.1:8002",
                "DEPARTMENTS_URL": "http://127.0.0.1:8002",
                "MONITOR_URL": "http://127.0.0.1:8003",
                "ATTACKS_URL": "http://127.0.0.1:8004",
                "WITNESS_URLS": "w1=http://127.0.0.1:8005,w2=http://127.0.0.1:8006",
                "AUDIT_TOKEN": "e2e-audit-token",
                "MONITOR_TOKEN": "e2e-monitor-token",
                "WITNESS_TOKEN": "e2e-witness-token",
                "DEMO_MODE": "true",
                "DEMO_TOKEN": "e2e-demo-token",
                "REGISTRAR_KEY_ID": "registrar-1",
                "CHECKPOINT_EVERY": "1",
                "POLL_INTERVAL": "0",
            }
        )

        # Generate isolated keys in tmpdir
        from pramansetu_core.crypto import generate_keypair
        from scripts.registrar import load_or_create_registrar_keypair

        reg_dir = tmp_path / "registrar_keys"
        pub_dir = tmp_path / "pubkeys"
        pub_dir.mkdir(parents=True, exist_ok=True)
        _, reg_pub = load_or_create_registrar_keypair(reg_dir, pub_out_dir=pub_dir)

        def _write_key(directory: Path, name: str) -> str:
            directory.mkdir(parents=True, exist_ok=True)
            priv, pub = generate_keypair()
            (directory / f"{name}.key").write_text(priv.hex() + "\n", encoding="utf-8")
            (directory / f"{name}.pub").write_text(pub.hex() + "\n", encoding="utf-8")
            (pub_dir / f"{name}.pub").write_text(pub.hex() + "\n", encoding="utf-8")
            return pub.hex()

        log_keys = tmp_path / "keys_log"
        dept_keys = tmp_path / "keys_dept"
        w1_keys = tmp_path / "keys_w1"
        w2_keys = tmp_path / "keys_w2"
        log_pub_hex = _write_key(log_keys, "log_ed25519")
        w1_pub_hex = _write_key(w1_keys, "witness_w1")
        w2_pub_hex = _write_key(w2_keys, "witness_w2")
        for d in ("revenue", "land", "rti"):
            _write_key(dept_keys, d)

        env["LOG_PUBKEY_HEX"] = log_pub_hex
        env["REGISTRAR_PUBKEY_HEX"] = reg_pub.hex()
        env["WITNESS_PUBKEYS"] = f"w1={w1_pub_hex},w2={w2_pub_hex}"
        env["PUBKEYS_DIR"] = str(pub_dir)
        env["REGISTRAR_KEYS_DIR"] = str(reg_dir)

        def _spawn(cmd: list[str], extra_env: dict[str, str]) -> subprocess.Popen:
            e = env.copy()
            e.update(extra_env)
            p = subprocess.Popen(cmd, cwd=ROOT, env=e)
            procs.append(p)
            return p

        try:
            py = sys.executable
            _spawn(
                [py, "-m", "uvicorn", "--factory", "services.log.app:app", "--host", "127.0.0.1", "--port", "8001"],
                {"DATABASE_URL": env["LOG_DATABASE_URL"], "KEYS_DIR": str(log_keys)},
            )
            _wait_health("http://127.0.0.1:8001/health", "log")

            subprocess.run(
                [py, "scripts/registrar.py", "bootstrap"],
                cwd=ROOT,
                env={**env, "KEYS_DIR": str(dept_keys)},
                check=True,
            )

            _spawn(
                [py, "-m", "uvicorn", "--factory", "services.departments.app:app", "--host", "127.0.0.1", "--port", "8002"],
                {"DATABASE_URL": env["DEPT_DATABASE_URL"], "KEYS_DIR": str(dept_keys)},
            )
            _spawn(
                [py, "-m", "uvicorn", "--factory", "services.witness.app:app", "--host", "127.0.0.1", "--port", "8005"],
                {"WITNESS_ID": "w1", "DATABASE_URL": env["W1_DATABASE_URL"], "KEYS_DIR": str(w1_keys)},
            )
            _spawn(
                [py, "-m", "uvicorn", "--factory", "services.witness.app:app", "--host", "127.0.0.1", "--port", "8006"],
                {"WITNESS_ID": "w2", "DATABASE_URL": env["W2_DATABASE_URL"], "KEYS_DIR": str(w2_keys)},
            )
            _wait_health("http://127.0.0.1:8002/health", "departments")
            _wait_health("http://127.0.0.1:8005/health", "w1")
            _wait_health("http://127.0.0.1:8006/health", "w2")

            _spawn(
                [py, "-m", "uvicorn", "--factory", "services.monitor.app:app", "--host", "127.0.0.1", "--port", "8003"],
                {"DATABASE_URL": env["MONITOR_DATABASE_URL"]},
            )
            _wait_health("http://127.0.0.1:8003/health", "monitor")

            _spawn(
                [py, "-m", "uvicorn", "--factory", "attacks.app:app", "--host", "127.0.0.1", "--port", "8004"],
                {"KEYS_DIR": str(log_keys), "DEPT_KEYS_DIR": str(dept_keys)},
            )
            _wait_health("http://127.0.0.1:8004/health", "attacks")

            subprocess.run([py, "scripts/seed_data.py"], cwd=ROOT, env=env, check=True)
            subprocess.run([py, "scripts/export_trust_bundle.py"], cwd=ROOT, env=env, check=True)

            web_proc = subprocess.Popen(["npm", "run", "start"], cwd=ROOT / "web", env=env)
            procs.append(web_proc)
            _wait_health("http://127.0.0.1:3000", "web", timeout=30.0)

            subprocess.run([py, "scripts/final_smoke_test.py"], cwd=ROOT, env=env, check=True)

            if args.with_playwright:
                subprocess.run(["npm", "run", "test:e2e"], cwd=ROOT / "web", env=env, check=True)

            print("E2E LOCAL STACK PASSED.")
            return 0
        finally:
            for p in reversed(procs):
                if p.poll() is None:
                    p.terminate()
            for p in reversed(procs):
                try:
                    p.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    p.kill()


if __name__ == "__main__":
    raise SystemExit(main())
