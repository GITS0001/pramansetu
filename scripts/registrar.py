"""Registrar CLI for key lifecycle management (enroll, revoke, rotate, bootstrap).

The registrar private key lives in REGISTRAR_KEYS_DIR (separate from KEYS_DIR) and is
NEVER mounted into the log, departments, monitor, witness, or web services.
"""

from __future__ import annotations

import argparse
import os
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import httpx

from pramansetu_core.crypto import generate_keypair, parse_lowercase_hex
from pramansetu_core.keys import build_key_enroll, build_key_revoke

DEPARTMENTS = ("revenue", "land", "rti")


def load_or_create_registrar_keypair(registrar_keys_dir: Path, pub_out_dir: Path | None = None) -> tuple[bytes, bytes]:
    """Load or create registrar_ed25519.key in registrar_keys_dir, optionally copying .pub to pub_out_dir."""
    registrar_keys_dir.mkdir(parents=True, exist_ok=True)
    priv_path = registrar_keys_dir / "registrar_ed25519.key"
    pub_path = registrar_keys_dir / "registrar_ed25519.pub"

    if priv_path.exists() and pub_path.exists():
        priv = parse_lowercase_hex(priv_path.read_text(encoding="utf-8").strip(), expected_bytes=32, name="reg_priv")
        pub = parse_lowercase_hex(pub_path.read_text(encoding="utf-8").strip(), expected_bytes=32, name="reg_pub")
    else:
        priv, pub = generate_keypair()
        priv_path.write_text(priv.hex() + "\n", encoding="utf-8")
        os.chmod(priv_path, 0o600)
        pub_path.write_text(pub.hex() + "\n", encoding="utf-8")

    if pub_out_dir is not None:
        pub_out_dir.mkdir(parents=True, exist_ok=True)
        (pub_out_dir / "registrar_ed25519.pub").write_text(pub.hex() + "\n", encoding="utf-8")
    return priv, pub


def enroll_key(
    client: httpx.Client,
    *,
    registrar_key_id: str,
    registrar_priv: bytes,
    dept: str,
    target_key_id: str,
    target_pub: bytes,
    claimed_date: str | None = None,
) -> dict[str, Any]:
    """Idempotently enroll target_key_id via a registrar-signed key_enroll log entry."""
    keys_resp = client.get("/log/keys")
    keys_resp.raise_for_status()
    for existing in keys_resp.json().get("keys", []):
        if existing["key_id"] == target_key_id:
            if existing["public_key_hex"] == target_pub.hex() and existing["dept"] == dept:
                return {"already_enrolled": True, "key": existing}
            raise RuntimeError(f"key_id {target_key_id!r} already enrolled with different dept/key")

    date_str = claimed_date or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    entry = build_key_enroll(
        registrar_key_id=registrar_key_id,
        registrar_private_key=registrar_priv,
        dept=dept,
        target_key_id=target_key_id,
        target_public_key=target_pub,
        claimed_date=date_str,
    )
    body = {**entry, "public_key_hex": target_pub.hex()}
    resp = client.post("/log/append", json=body)
    resp.raise_for_status()
    return {"already_enrolled": False, "append": resp.json()}


def revoke_key(
    client: httpx.Client,
    *,
    registrar_key_id: str,
    registrar_priv: bytes,
    dept: str,
    target_key_id: str,
    target_pub: bytes,
    compromised_from_index: int | None = None,
    claimed_date: str | None = None,
) -> dict[str, Any]:
    """Revoke target_key_id via a registrar-signed key_revoke log entry."""
    date_str = claimed_date or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    entry = build_key_revoke(
        registrar_key_id=registrar_key_id,
        registrar_private_key=registrar_priv,
        dept=dept,
        target_key_id=target_key_id,
        target_public_key=target_pub,
        claimed_date=date_str,
        compromised_from_index=compromised_from_index,
    )
    body = {**entry, "public_key_hex": target_pub.hex()}
    resp = client.post("/log/append", json=body)
    resp.raise_for_status()
    return resp.json()


def rotate_key(
    client: httpx.Client,
    *,
    registrar_key_id: str,
    registrar_priv: bytes,
    dept: str,
    new_key_id: str,
    new_pub: bytes,
    old_key_id: str,
    old_pub: bytes,
    compromised_from_index: int | None = None,
) -> dict[str, Any]:
    """Rotate a department key: enroll new_key_id first, then revoke old_key_id."""
    enrolled = enroll_key(
        client,
        registrar_key_id=registrar_key_id,
        registrar_priv=registrar_priv,
        dept=dept,
        target_key_id=new_key_id,
        target_pub=new_pub,
    )
    revoked = revoke_key(
        client,
        registrar_key_id=registrar_key_id,
        registrar_priv=registrar_priv,
        dept=dept,
        target_key_id=old_key_id,
        target_pub=old_pub,
        compromised_from_index=compromised_from_index,
    )
    return {"enrolled": enrolled, "revoked": revoked}


def _wait_for_log(client: httpx.Client, timeout_s: float = 30.0) -> None:
    deadline = time.monotonic() + timeout_s
    while time.monotonic() < deadline:
        try:
            if client.get("/health").status_code == 200:
                return
        except Exception:
            pass
        time.sleep(0.5)
    raise RuntimeError("Timed out waiting for Trust Log /health")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Pramansetu Registrar CLI")
    parser.add_argument("--log-url", default=os.environ.get("LOG_URL", "http://localhost:8001"))
    parser.add_argument("--registrar-keys-dir", default=os.environ.get("REGISTRAR_KEYS_DIR", "registrar_keys"))
    parser.add_argument("--keys-dir", default=os.environ.get("KEYS_DIR", "keys/departments"))
    parser.add_argument("--pubkeys-dir", default=os.environ.get("PUBKEYS_DIR", "pubkeys"))
    parser.add_argument("--registrar-key-id", default=os.environ.get("REGISTRAR_KEY_ID", "registrar-1"))
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("init-key", help="Generate registrar keypair (pub copied to KEYS_DIR)")
    sub.add_parser("bootstrap", help="Wait for log and idempotently enroll revenue/land/rti initial keys")

    p_en = sub.add_parser("enroll", help="Enroll a department key")
    p_en.add_argument("--dept", required=True)
    p_en.add_argument("--key-id", required=True)
    p_en.add_argument("--pub-file", required=True)

    p_rev = sub.add_parser("revoke", help="Revoke a department key")
    p_rev.add_argument("--dept", required=True)
    p_rev.add_argument("--key-id", required=True)
    p_rev.add_argument("--pub-file", required=True)
    p_rev.add_argument("--compromised-from-index", type=int, default=None)

    p_rot = sub.add_parser("rotate", help="Enroll new key then revoke old key")
    p_rot.add_argument("--dept", required=True)
    p_rot.add_argument("--new-key-id", required=True)
    p_rot.add_argument("--new-pub-file", required=True)
    p_rot.add_argument("--old-key-id", required=True)
    p_rot.add_argument("--old-pub-file", required=True)
    p_rot.add_argument("--compromised-from-index", type=int, default=None)

    args = parser.parse_args(argv)
    reg_dir = Path(args.registrar_keys_dir)
    keys_dir = Path(args.keys_dir)
    pubkeys_dir = Path(args.pubkeys_dir)

    if args.cmd == "init-key":
        _, pub = load_or_create_registrar_keypair(reg_dir, pub_out_dir=pubkeys_dir)
        print(f"Registrar pubkey written to {pubkeys_dir / 'registrar_ed25519.pub'}: {pub.hex()}")
        return 0

    reg_priv, _ = load_or_create_registrar_keypair(reg_dir, pub_out_dir=pubkeys_dir)
    with httpx.Client(base_url=args.log_url.rstrip("/"), timeout=10.0) as client:
        if args.cmd == "bootstrap":
            _wait_for_log(client)
            keys_dir.mkdir(parents=True, exist_ok=True)
            pubkeys_dir.mkdir(parents=True, exist_ok=True)
            for dept in DEPARTMENTS:
                priv_p = keys_dir / f"{dept}.key"
                pub_p = keys_dir / f"{dept}.pub"
                if not (priv_p.exists() and pub_p.exists()):
                    priv, pub = generate_keypair()
                    priv_p.write_text(priv.hex() + "\n", encoding="utf-8")
                    os.chmod(priv_p, 0o600)
                    pub_p.write_text(pub.hex() + "\n", encoding="utf-8")
                pub_hex = pub_p.read_text(encoding="utf-8").strip()
                (pubkeys_dir / f"{dept}.pub").write_text(pub_hex + "\n", encoding="utf-8")
                pub_bytes = parse_lowercase_hex(pub_hex, expected_bytes=32)
                res = enroll_key(
                    client,
                    registrar_key_id=args.registrar_key_id,
                    registrar_priv=reg_priv,
                    dept=dept,
                    target_key_id=f"{dept}-key-1",
                    target_pub=pub_bytes,
                )
                status = "already enrolled" if res["already_enrolled"] else f"enrolled at index {res['append']['index']}"
                print(f"{dept}-key-1: {status}")
            return 0

        if args.cmd == "enroll":
            pub = parse_lowercase_hex(Path(args.pub_file).read_text(encoding="utf-8").strip(), expected_bytes=32)
            print(
                enroll_key(
                    client,
                    registrar_key_id=args.registrar_key_id,
                    registrar_priv=reg_priv,
                    dept=args.dept,
                    target_key_id=args.key_id,
                    target_pub=pub,
                )
            )
            return 0

        if args.cmd == "revoke":
            pub = parse_lowercase_hex(Path(args.pub_file).read_text(encoding="utf-8").strip(), expected_bytes=32)
            print(
                revoke_key(
                    client,
                    registrar_key_id=args.registrar_key_id,
                    registrar_priv=reg_priv,
                    dept=args.dept,
                    target_key_id=args.key_id,
                    target_pub=pub,
                    compromised_from_index=args.compromised_from_index,
                )
            )
            return 0

        if args.cmd == "rotate":
            new_pub = parse_lowercase_hex(Path(args.new_pub_file).read_text(encoding="utf-8").strip(), expected_bytes=32)
            old_pub = parse_lowercase_hex(Path(args.old_pub_file).read_text(encoding="utf-8").strip(), expected_bytes=32)
            print(
                rotate_key(
                    client,
                    registrar_key_id=args.registrar_key_id,
                    registrar_priv=reg_priv,
                    dept=args.dept,
                    new_key_id=args.new_key_id,
                    new_pub=new_pub,
                    old_key_id=args.old_key_id,
                    old_pub=old_pub,
                    compromised_from_index=args.compromised_from_index,
                )
            )
            return 0
    return 1


if __name__ == "__main__":
    sys.exit(main())
