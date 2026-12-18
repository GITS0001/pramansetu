"""One-time local/Docker setup script for Pramansetu.

Generates isolated Ed25519 keypairs into per-owner directories:
  - registrar_keys/registrar_ed25519.{key,pub}
  - keys/log/log_ed25519.{key,pub}
  - keys/witness_w1/witness_w1.{key,pub}
  - keys/witness_w2/witness_w2.{key,pub}
  - keys/departments/{revenue,land,rti}.{key,pub}

Exports ONLY public keys into pubkeys/ (which all long-running containers mount :ro)
and writes pinned public-key env vars (LOG_PUBKEY_HEX, REGISTRAR_PUBKEY_HEX,
WITNESS_PUBKEYS) into .env so the monitor never trusts keys read from a writable folder.
"""

from __future__ import annotations

import argparse
import os
import shutil
import sys
from pathlib import Path

from pramansetu_core.crypto import generate_keypair, parse_lowercase_hex

DEPARTMENTS = ("revenue", "land", "rti")
WITNESSES = ("w1", "w2")


def _ensure_keypair(priv_path: Path, pub_path: Path, pub_copy_path: Path) -> str:
    """Create a 32-byte Ed25519 keypair if absent and copy the public key to pub_copy_path."""
    priv_path.parent.mkdir(parents=True, exist_ok=True)
    pub_copy_path.parent.mkdir(parents=True, exist_ok=True)

    if priv_path.exists() and pub_path.exists():
        pub_hex = pub_path.read_text(encoding="utf-8").strip()
        parse_lowercase_hex(pub_hex, expected_bytes=32, name=str(pub_path))
    else:
        priv, pub = generate_keypair()
        priv_path.write_text(priv.hex() + "\n", encoding="utf-8")
        os.chmod(priv_path, 0o600)
        pub_hex = pub.hex()
        pub_path.write_text(pub_hex + "\n", encoding="utf-8")

    pub_copy_path.write_text(pub_hex + "\n", encoding="utf-8")
    return pub_hex


def _upsert_env_vars(env_path: Path, updates: dict[str, str], example_path: Path) -> None:
    if not env_path.exists():
        if example_path.exists():
            shutil.copyfile(example_path, env_path)
        else:
            env_path.write_text("", encoding="utf-8")

    lines = env_path.read_text(encoding="utf-8").splitlines()
    seen: set[str] = set()
    new_lines: list[str] = []
    for line in lines:
        replaced = False
        for k, v in updates.items():
            if line.startswith(f"{k}="):
                new_lines.append(f"{k}={v}")
                seen.add(k)
                replaced = True
                break
        if not replaced:
            new_lines.append(line)
    for k, v in updates.items():
        if k not in seen:
            new_lines.append(f"{k}={v}")
    env_path.write_text("\n".join(new_lines) + "\n", encoding="utf-8")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="One-time key and pinned-env setup for Pramansetu")
    parser.add_argument("--root", default=".", help="Repository root directory")
    parser.add_argument("--env-file", default=".env", help="Target .env file to update")
    args = parser.parse_args(argv)

    root = Path(args.root).resolve()
    pubkeys = root / "pubkeys"

    reg_pub = _ensure_keypair(
        root / "registrar_keys" / "registrar_ed25519.key",
        root / "registrar_keys" / "registrar_ed25519.pub",
        pubkeys / "registrar_ed25519.pub",
    )
    log_pub = _ensure_keypair(
        root / "keys" / "log" / "log_ed25519.key",
        root / "keys" / "log" / "log_ed25519.pub",
        pubkeys / "log_ed25519.pub",
    )
    witness_pubs: dict[str, str] = {}
    for wid in WITNESSES:
        witness_pubs[wid] = _ensure_keypair(
            root / "keys" / f"witness_{wid}" / f"witness_{wid}.key",
            root / "keys" / f"witness_{wid}" / f"witness_{wid}.pub",
            pubkeys / f"witness_{wid}.pub",
        )
    for dept in DEPARTMENTS:
        _ensure_keypair(
            root / "keys" / "departments" / f"{dept}.key",
            root / "keys" / "departments" / f"{dept}.pub",
            pubkeys / f"{dept}.pub",
        )

    witness_env = ",".join(f"{wid}={pk}" for wid, pk in witness_pubs.items())
    env_path = root / args.env_file
    _upsert_env_vars(
        env_path,
        {
            "LOG_PUBKEY_HEX": log_pub,
            "REGISTRAR_PUBKEY_HEX": reg_pub,
            "WITNESS_PUBKEYS": witness_env,
        },
        example_path=root / ".env.example",
    )
    print(f"Pinned public keys written to {env_path} and {pubkeys}/")
    print(f"  LOG_PUBKEY_HEX={log_pub[:16]}...")
    print(f"  REGISTRAR_PUBKEY_HEX={reg_pub[:16]}...")
    print(f"  WITNESS_PUBKEYS={','.join(f'{k}={v[:12]}...' for k, v in witness_pubs.items())}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
