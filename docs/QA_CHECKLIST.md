# Pramansetu Browser & Accessibility QA Checklist

Manual verification steps (and automated Playwright + axe-core commands for machines with Chromium installed).

## Automated Browser + Accessibility Tests (Local Machine)

```bash
cd web
npx playwright install chromium
npm run test:e2e
```

`web/e2e/smoke.spec.ts` runs:
1. `axe-core` accessibility scans across `/`, `/verify`, `/department`, `/monitor`, `/attack`, `/tree` (asserting **0 serious/critical violations**).
2. Mobile `360px` horizontal-overflow check across `/`, `/verify`, `/department`.
3. `/verify` end-to-end check: Honesty Panel visible, keyboard `Tab` reaches Skip Link, offline reload works after first visit, valid proof verifies offline, tampered proof shows red `"We could not confirm this record"`.

---

## Manual Checklist (360 / 768 / 1280 / 1920 px)

### 1. App Shell & Responsiveness
- [ ] Test at `360px`, `768px`, `1280px`, and `1920px` widths: zero horizontal scroll on all pages.
- [ ] Press `Tab` from top of page: `"Skip to main content"` appears with visible gold focus ring and jumps to `<main>`.
- [ ] Switch language dropdown in header between **English**, **हिन्दी (Draft)**, and **मराठी (Draft)**: Devanagari renders cleanly without missing-glyph boxes, and language persists after reload.
- [ ] On `360px`, mobile navigation menu opens/closes cleanly and every interactive control is at least `44px` tall.

### 2. `/verify` (Citizen Offline Verifier)
- [ ] Honesty Panel is always visible in English, Hindi, and Marathi in all states.
- [ ] **State A (Verified — green):** paste a freshly issued proof from `/department` (matching `trust.json`) → green hero *"This record is in the log and has not changed since"*, snapshot number and time shown, *"Checked on this device, no network used"* badge shown.
- [ ] **State B (Verified with a caveat — amber):** verify a proof with an unknown key, `suspect_window`, or no `trust.json` → neutral amber hero (never green), plainly stating what could not be checked.
- [ ] **State C (Could not confirm — red):** change one character in the record JSON → red hero *"We could not confirm this record"* with plain-language reason and next step.
- [ ] Upload a file > 20 KB → friendly error message, no stack trace.
- [ ] Open **"Show technical details"** disclosure → shows record fingerprint, snapshot root, proof node count, key status code.
- [ ] **Offline reload:** visit `http://localhost:3000/verify` in a production build (`npm run build && npm run start`), switch DevTools Network to **Offline**, reload `/verify`, and verify a proof package with zero network calls.
- [ ] **Camera QR tab:** permission explanation is shown before prompting; denying camera shows a clear fallback message; switching tabs stops the camera LED/stream.

### 3. `/department` (Department Issuer Portal)
- [ ] Issue a record in Revenue, Land, and RTI using **Sample fill** and custom values; verify inline validation rejects decimals in whole-number fields.
- [ ] QR code renders on a pure white `#FFFFFF` background with quiet zone, at least `280px` wide, displaying `size_bytes` and `Fits in QR (<= 1800 B)`.
- [ ] Click **"Make fullscreen for scanning"** → pure white fullscreen QR overlay opens and closes cleanly.
- [ ] Click **Correct** and **Revoke** → confirmation modal explains *"This creates a new linked entry; the old version stays in the history"*; confirming updates the table with `Current` / `Superseded` / `Revoked` pills and **History** modal shows all versions.

### 4. `/` (Public Transparency Log)
- [ ] Summary cards show entries logged, latest log snapshot, locally verified snapshot signature pill, and open auditor alerts count.
- [ ] Recent entries table shows record fingerprint prefixes only (no raw record contents or salts) and collapses to stacked cards at `360px`.
- [ ] Chart displays an accessible plain-language summary caption underneath.

### 5. `/monitor` (Auditor Monitor Dashboard)
- [ ] Summary strip displays open alerts by severity, mirrored entries, last audit poll, and witness status pills (`ok` / `lagging` / `unreachable`, never alerts).
- [ ] Auto-refresh (3 s) updates `"Last updated"` without stealing focus or resetting scroll, and pauses while an alert detail modal is open or the browser tab is hidden.
- [ ] Clicking **Inspect** opens the detail modal with **What happened**, **What to do next**, and redacted technical evidence inside a disclosure (no raw record contents or salts).
- [ ] Clicking **Acknowledge** shows a confirmation toast (no fake undo) and updates the alert status to `Acknowledged`.

### 6. `/attack` (Live Attack & Detection Demo)
- [ ] Visible **Demo mode** badge at the top; **Presenter mode** toggle enlarges type and hides secondary panels while keeping the 5-step stepper, current outcome, comparison panels, and **Reset demo** button visible.
- [ ] `forge-issuer-blocked` shows **Prevented at the log** (not "detected by the monitor").
- [ ] `compromised-key` shows all 4 outcomes separately, with **accepted before revocation** clearly labelled as a documented limitation (amber, never green/success).
- [ ] Every scenario lists both **Expected alerts** and **Alerts actually raised**; `tamper` / `delete` / `rollback` show real **Naive System** vs **Pramansetu** side-by-side panels with icons and colours.
- [ ] **Reset demo** opens a confirmation modal explaining the consequence and restores 0 open alerts.

### 7. `/tree` (Proof Path Visualizer)
- [ ] Visible **Demo mode** badge and legend (**Your record**, **Proof nodes**, **Signed root**).
- [ ] On `360px`, the SVG scrolls horizontally inside its own container with zero page-level horizontal scroll.
- [ ] Step-by-step text alternative lists the record position, each proof node hash prefix, and the signed root.

### 8. Service Worker Caching (`web/public/sw.js`)
- [ ] When online, `/trust.json` is fetched **network-first** (fresh bundle always returned, cached for offline fallback).
- [ ] After one online visit to `/verify`, switching to Offline mode and reloading `/verify` serves `/verify`, `/_next/static/*`, and cached `/trust.json` cleanly.
- [ ] Old cache versions are deleted on Service Worker `activate`.

### 9. External Links
- [ ] Click every external link in `README.md` and `docs/` to verify each URL resolves without 404 or redirect errors.
