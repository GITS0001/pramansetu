#!/usr/bin/env bash
set -euo pipefail

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

ATTACKS_URL="${ATTACKS_URL:-http://localhost:8004}"
MONITOR_URL="${MONITOR_URL:-http://localhost:8003}"
LOG_URL="${LOG_URL:-http://localhost:8001}"
DEMO_TOKEN="${DEMO_TOKEN:-}"
PYTHON_BIN="${PYTHON:-.venv/bin/python}"
if [ ! -x "$PYTHON_BIN" ]; then
  PYTHON_BIN="python3"
fi

if [ -z "$DEMO_TOKEN" ]; then
  echo "ERROR: DEMO_TOKEN must be set (in .env or environment) to reset the demo." >&2
  exit 1
fi

echo "Resetting Pramansetu demo state via ${ATTACKS_URL}/demo/reset?confirm=true ..."
curl -fsS -X POST "${ATTACKS_URL}/demo/reset?confirm=true" \
  -H "Authorization: Bearer ${DEMO_TOKEN}" | "$PYTHON_BIN" -m json.tool

echo "Regenerating web/public/trust.json from ${LOG_URL} ..."
LOG_URL="$LOG_URL" "$PYTHON_BIN" scripts/export_trust_bundle.py

echo "Verifying monitor has 0 open alerts ..."
OPEN_COUNT="$(curl -fsS "${MONITOR_URL}/monitor/alerts?status=open" | "$PYTHON_BIN" -c 'import json,sys; d=json.load(sys.stdin); print(len(d.get("alerts", d) if isinstance(d, dict) else d))')"
if [ "$OPEN_COUNT" != "0" ]; then
  echo "ERROR: Expected 0 open alerts after reset, got ${OPEN_COUNT}" >&2
  exit 1
fi

echo "Demo reset complete: 0 open alerts, trust.json refreshed."
