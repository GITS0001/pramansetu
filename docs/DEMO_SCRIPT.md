# Pramansetu 4-Minute Live Demo Script

## 0:00 – 0:45 | Public Explorer (`/`)
- Open `/` to show the live Trust Log tree size, latest signed Ed25519 checkpoint, entries per department, and zero open alerts.
- Point out that the public log table shows **commitment prefixes and metadata only** — never citizen names, income figures, or salts.

## 0:45 – 1:45 | Department Issuance & QR (`/department`)
- Open `/department`, select **Revenue**, click **Sample fill**, and click **Issue & log record**.
- Show the generated compact `PSP1:` QR code (error correction M, `<= 1800` bytes) and **Download proof file** (`.proof.json`).

## 1:45 – 2:30 | Offline Citizen Verification (`/verify`)
- Open `/verify`, paste the `PSP1:` string (or upload `.proof.json`), and click **Check record**.
- Highlight:
  - **"Checked on this device, no network used"** badge.
  - All 6 cryptographic checks + **"Issuer and log keys matched the local trusted list"** (`public/trust.json`).
  - Switch language between English, हिन्दी, and मराठी; point out the always-visible **Honesty Panel** explaining what a valid proof does and does *not* guarantee.

## 2:30 – 3:30 | Insider Attack, Key Compromise & Detection (`/attack` & `/monitor`)
- Open `/attack` (running with `DEMO_MODE=true`), paste the record `ref`, and click **tamper** (which edits `dept_db` directly).
- Show the side-by-side **NAIVE SYSTEM ("VALID")** vs **PRAMANSETU ("TAMPER_DETECTED")** panel.
- Click **compromised-key** to demonstrate stealing a department key: pre-revocation forgery is accepted (honest limitation), registrar revokes with `compromised_from_index` (earlier legitimate records stay `active_at_log_index`, window records are flagged `suspect_window`), post-revocation forgery is rejected by the log, and forcing it into a colluding log triggers `BAD_ISSUER_SIGNATURE` (`"signed after revocation"`).
- Open `/monitor` to inspect the alerts, expected vs observed values, and recommended next step.

## 3:30 – 4:00 | Merkle Inclusion & Reset (`/tree` & `/attack`)
- Open `/tree` and enter the record's log index to show its RFC 6962 inclusion proof path to the signed root.
- Return to `/attack` and click **Reset demo** to restore a clean 15-record baseline with zero alerts.
