"""Compose isolation linter for Pramansetu.

Fails (exit code 1) if any container in docker-compose.yml violates key/token isolation:
  1. Broad ./keys mount is forbidden everywhere.
  2. Each private-key directory (keys/log, keys/departments, keys/witness_w1,
     keys/witness_w2, registrar_keys) may only be mounted by its designated owner
     (plus one-shot registrar-init for registrar_keys:ro + keys/departments, and
     demo-profile attacks read-only).
  3. pubkeys/ must be mounted READ-ONLY (:ro) in every container except one-shot
     registrar-init. No long-running service (including log, w1, w2, monitor, web)
     may mount pubkeys/ read-write.
  4. monitor must receive pinned public keys via environment variables
     (LOG_PUBKEY_HEX, REGISTRAR_PUBKEY_HEX, WITNESS_PUBKEYS) and mount no key dirs.
  5. web must never mount any key directory or receive ADMIN_TOKEN / AUDIT_TOKEN.
  6. attacks must remain gated under profiles: ["demo"] and mount all keys :ro.
"""

from __future__ import annotations

import sys
from pathlib import Path

import yaml

# Private-key host path prefix -> allowed (service_name, must_be_ro)
ALLOWED_PRIVATE_MOUNTS: dict[str, dict[str, bool]] = {
    "./keys/log": {"log": False, "attacks": True},
    "./keys/departments": {"departments": False, "registrar-init": False, "attacks": True},
    "./keys/witness_w1": {"w1": False, "attacks": True},
    "./keys/witness_w2": {"w2": False, "attacks": True},
    "./registrar_keys": {"registrar-init": True, "attacks": True},
}

PUBKEYS_RW_ALLOWED = {"registrar-init"}


def _parse_volume(spec: str) -> tuple[str, str, str]:
    parts = spec.split(":")
    host = parts[0]
    container = parts[1] if len(parts) > 1 else ""
    mode = parts[2] if len(parts) > 2 else "rw"
    return host, container, mode


def check_compose_isolation(compose_path: Path) -> list[str]:
    """Return a list of isolation violations (empty list means PASS)."""
    data = yaml.safe_load(compose_path.read_text(encoding="utf-8"))
    services: dict = data.get("services", {})
    errors: list[str] = []

    for svc_name, svc in services.items():
        volumes = svc.get("volumes") or []
        env = svc.get("environment") or {}
        if isinstance(env, list):
            env_keys = {item.split("=", 1)[0] for item in env}
        else:
            env_keys = set(env.keys())

        for raw_vol in volumes:
            if not isinstance(raw_vol, str):
                continue
            host, _container, mode = _parse_volume(raw_vol)
            is_ro = mode == "ro"

            if host in ("./keys", "keys"):
                errors.append(f"{svc_name}: mounts broad shared keys directory ({raw_vol})")
                continue

            if host in ("./pubkeys", "pubkeys"):
                if svc_name not in PUBKEYS_RW_ALLOWED and not is_ro:
                    errors.append(
                        f"{svc_name}: mounts pubkeys read-write ({raw_vol}); must be :ro"
                    )
                continue

            for priv_prefix, owners in ALLOWED_PRIVATE_MOUNTS.items():
                if host == priv_prefix or host.startswith(priv_prefix + "/"):
                    if svc_name not in owners:
                        errors.append(
                            f"{svc_name}: non-owner container mounts private key dir ({raw_vol})"
                        )
                    elif owners[svc_name] and not is_ro:
                        errors.append(
                            f"{svc_name}: must mount {priv_prefix} read-only (:ro), got {raw_vol}"
                        )

        if svc_name == "monitor":
            for required_env in ("LOG_PUBKEY_HEX", "REGISTRAR_PUBKEY_HEX", "WITNESS_PUBKEYS"):
                if required_env not in env_keys:
                    errors.append(
                        f"monitor: missing pinned public-key env var {required_env}"
                    )

        if svc_name == "web":
            for forbidden in ("ADMIN_TOKEN", "AUDIT_TOKEN"):
                if forbidden in env_keys:
                    errors.append(f"web: forbidden secret env var {forbidden}")

        if svc_name == "attacks":
            profiles = svc.get("profiles") or []
            if "demo" not in profiles:
                errors.append("attacks: must be gated under profiles: ['demo']")

    return errors


def main() -> int:
    compose_path = Path(__file__).resolve().parent.parent / "docker-compose.yml"
    errors = check_compose_isolation(compose_path)
    if errors:
        print("COMPOSE ISOLATION CHECK FAILED:")
        for err in errors:
            print(f"  - {err}")
        return 1
    print(f"COMPOSE ISOLATION CHECK PASSED ({compose_path.name}): all private keys isolated, pubkeys :ro everywhere except registrar-init.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
