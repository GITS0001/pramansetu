"""Helper script to pin the Trust Log's public key into .env (TOFU)."""

from __future__ import annotations

import os
import sys
from pathlib import Path


def pin_log_key(keys_dir: Path, env_path: Path) -> str:
    pub_file = keys_dir / "log_ed25519.pub"
    if not pub_file.exists():
        raise FileNotFoundError(f"Log public key not found at {pub_file}; start the log service first.")
    pub_hex = pub_file.read_text(encoding="utf-8").strip()

    lines: list[str] = []
    if env_path.exists():
        lines = env_path.read_text(encoding="utf-8").splitlines()

    updated = False
    new_lines: list[str] = []
    for line in lines:
        if line.startswith("LOG_PUBKEY_HEX="):
            new_lines.append(f"LOG_PUBKEY_HEX={pub_hex}")
            updated = True
        else:
            new_lines.append(line)
    if not updated:
        new_lines.append(f"LOG_PUBKEY_HEX={pub_hex}")

    env_path.write_text("\n".join(new_lines) + "\n", encoding="utf-8")
    return pub_hex


def main() -> int:
    keys_dir = Path(os.environ.get("PUBKEYS_DIR", os.environ.get("KEYS_DIR", "pubkeys")))
    env_path = Path(os.environ.get("ENV_FILE", ".env"))
    pub_hex = pin_log_key(keys_dir, env_path)
    print(f"Pinned LOG_PUBKEY_HEX={pub_hex} into {env_path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
