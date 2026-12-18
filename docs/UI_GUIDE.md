# Pramansetu UI Guide

Design system, plain-language copy rules, and accessibility standards for the Pramansetu web app (`web/`).

---

## 1. Design Tokens (`web/app/globals.css`)

| Category | Token | Value | Usage |
| --- | --- | --- | --- |
| Brand | `--color-navy` | `#131A2E` | Primary headings, header bar, primary buttons |
| Brand | `--color-green` | `#1F8A3B` | Positive verification accents |
| Brand | `--color-gold` | `#C9A227` | Focus rings, header accent border, active nav pill |
| Surface | `--color-bg` | `#FFFFFF` | Page canvas |
| Surface | `--color-surface-subtle` | `#F8FAFC` | Table headers, zebra rows, disclosures, footer |
| Border | `--color-border` | `#D5DCE6` | Card and table borders |
| Status | Success | `#ECFDF3` / `#14532D` / `#86EFAC` | Valid checks, active status |
| Status | Warning | `#FFFBEB` / `#78350F` / `#FCD34D` | Suspect window, offline notice, outdated bundle |
| Status | Danger | `#FEF2F2` / `#991B1B` / `#FCA5A5` | Failed checks, open tamper alerts |
| Status | Info | `#EFF6FF` / `#1E3A8A` / `#93C5FD` | Neutral guidance, honesty panel |
| Layout | `--content-max-width` | `1200px` | Main content container |
| Radii | `--radius-card` / `--radius-pill` | `12px` / `999px` | Cards and status pills |
| Motion | `--motion-fast` / `--motion-base` | `150ms` / `200ms` | Disabled under `prefers-reduced-motion: reduce` |

- **Typography:** Serif headings (`Cambria, Georgia, "Times New Roman", serif`), system sans-serif body (`16px` base, `1.5` line-height). No external fonts, CDNs, or scripts (CSP-compliant).
- **Icons:** Inline SVGs in `web/components/ui/Icons.tsx` only.

---

## 2. Reusable Component Library (`web/components/ui/`)

- `Button` — `primary`, `secondary`, `danger`, `ghost`; `loading` spinner state; `min-h-[44px]`.
- `Card` — `12px` radius, crisp border, subtle shadow.
- `StatusPill` — always renders **icon + text** (never colour alone).
- `Callout` — `info`, `success`, `warning`, `danger` with semantic `role` (`note`, `status`, `alert`).
- `Tabs` — ARIA `tablist` with arrow-key (`ArrowLeft`/`ArrowRight`/`Home`/`End`) navigation.
- `Stepper` — numbered progress indicator with `aria-current="step"`.
- `ResponsiveTable` — sticky header + zebra rows on `md+`, collapses to stacked key-value cards below `768px` (zero horizontal scroll at `360px`).
- `EmptyState`, `Skeleton` / `CardSkeleton`, `ToastProvider` / `useToast` (`aria-live="polite"`), `CopyButton`, `Disclosure` ("Show technical details"), `InfoPopover`, `Modal`.

---

## 3. Plain-Language Copy Rules

Use plain civic wording in primary UI; place technical terms inside a `Disclosure` or `InfoPopover`:

| Technical Term | Primary UI Copy |
| --- | --- |
| `commitment` | **record fingerprint** |
| `checkpoint` | **log snapshot** |
| `inclusion proof` | **proof this record is in the log** |
| `consistency proof` | **proof the log was only added to** |
| `witness_quorum` | **independent witnesses agree (optional)** |

- **Verification headlines (3 states):**
  - **Verified (green):** *"This record is in the log and has not changed since"* — ONLY when all cryptographic checks pass AND the issuer key is `active_at_log_index` (not outdated) against a loaded trust bundle.
  - **Verified with a caveat (neutral amber, never green):** *"This record is in the log, with a caveat"* — when cryptographic checks pass but key status is `unknown` / `suspect_window`, key history is outdated, or no trust bundle is loaded.
  - **Could not confirm (red):** *"We could not confirm this record"* — when any base check fails, with plain-language reason and next step.
- **Honest attack outcomes (`/attack`):** `forge-issuer` (blocked) is labelled *"Prevented at the log"*; `compromised-key` reports its four outcomes separately (accepted before revocation is labelled a documented limitation, never a detection); clean states say *"No alerts"*.
- **Monitor auto-refresh (`/monitor`):** pauses whenever a detail modal is open or `document.visibilityState === "hidden"`, never steals focus, and announces each new open alert ID once via `aria-live="polite"`.
- **Never** use the words *"authentic"*, *"genuine"*, or *"true"*, and never imply that a record's contents are factually accurate.
- **Errors:** Always human-readable, specific, with a clear next action — never show stack traces or raw JSON.

---

## 4. Accessibility Checklist (WCAG 2.2 AA)

- Skip-to-main-content link (`<a href="#main-content" className="skip-link">`).
- Landmarks: `<header>`, `<nav>`, `<main id="main-content">`, `<footer>`.
- Visible `3px solid #C9A227` focus rings on all interactive elements.
- `44px` minimum touch targets on buttons, nav links, tabs, and icon actions.
- Live regions (`aria-live="polite"` / `role="alert"`) for verification outcomes, toasts, and offline banners.
- No colour-only status indicators; no `dangerouslySetInnerHTML`; privacy-safe rendering (no raw record contents or salts outside the citizen's own `/verify` input).
