# Pramansetu UI Guide

Design system, plain-language copy rules, and accessibility standards for the Pramansetu web app (`web/`).

---

## 1. Design Tokens (`web/app/globals.css`)

| Category | Token | Value | Usage |
| --- | --- | --- | --- |
| Brand | `--color-navy` | `#131A2E` | Primary headings, header bar, navy section bands, footer |
| Brand | `--color-green` | `#1F8A3B` | Brand borders, rules, and decorative icons only (never normal-size text) |
| Brand | `--green-text` | `#1A7A34` | Text-safe green (`5.42:1` on white and with white button text) |
| Brand | `--color-gold` | `#C9A227` | Focus rings, header/footer accent rule, small section accents only |
| Brand | `--amber-text` | `#7A5F00` | Text-safe amber (`6.06:1` on white) |
| Surface | `--surface-white` / `--color-bg` | `#FFFFFF` | White landing bands and page canvas |
| Surface | `--surface-pale` / `--color-surface-subtle` | `#F7F9FB` | Alternating pale landing bands, subtle cards, disclosures |
| Surface | `--surface-navy` | `#131A2E` | Navy landing bands (`#hero`, `#security`, footer) with `--text-on-navy-muted: #E5E9F0` |
| Border | `--color-border` | `#D5DCE6` | Card and table borders |
| Status | Success | `#ECFDF3` / `#14532D` / `#86EFAC` | Valid checks, active status |
| Status | Warning | `#FFFBEB` / `#78350F` / `#FCD34D` | Suspect window, offline notice, outdated bundle |
| Status | Danger | `#FEF2F2` / `#991B1B` / `#FCA5A5` | Failed checks, open tamper alerts |
| Status | Info | `#EFF6FF` / `#1E3A8A` / `#93C5FD` | Neutral guidance, honesty panel |
| Layout | `--content-max-width` | `1200px` | Main content container |
| Radii | `--radius-card` / `--radius-pill` | `12px` / `999px` | Cards and status pills |
| Motion | `--motion-fast` / `--motion-base` | `150ms` / `200ms` | Disabled under `prefers-reduced-motion: reduce` |

- **Typography:** Serif headings (`Cambria, Georgia, "Times New Roman", "Noto Serif Devanagari", "Kohinoor Devanagari", "Nirmala UI", serif`), system sans-serif body (`16px` base, `1.55` line-height, `.prose-measure` `65ch`, Devanagari fallbacks). No external fonts, CDNs, or scripts (CSP-compliant).
- **Icons:** Inline `1.75px`-stroke SVGs in `web/components/ui/Icons.tsx` and `web/components/landing/` only.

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

### Landing Primitives (`web/components/landing/`)

- `Section` / `Container` / `SectionHeading` — alternating full-bleed `white` / `pale` / `navy` bands (`56px` mobile / `96px` desktop spacing) with `tabIndex={-1}` for keyboard anchor focus and an optional low-opacity Merkle SVG background motif on navy bands.
- `CardGrid`, `HeroSection`, `SystemArchitectureDiagram`, `DiagramWrapper` (keyboard-scrollable `tabIndex={0}` region + step-by-step text alternative), `Accordion` (real `<button aria-expanded>`), `Reveal` (visible by default with JS disabled, print, or `prefers-reduced-motion: reduce`), `TeamSection`, and `MainShell`.
- **Site & metrics config (`web/lib/site.ts`):** Single source of truth for `GITHUB_REPO_URL`, `DEMO_VIDEO_URL`, `TEAM_MEMBERS`, and `VERIFIED_FIGURES` (checked verbatim against `docs/EVALUATION.md`, `docs/BENCHMARK.md`, and `README.md` by `web/lib/__tests__/honestyAndMetrics.test.ts`).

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

### Frontend-only routes vs. local stack routes

- **`/`** — Public landing page, preset verification preview, and preset security simulator (`Attack lab (needs the local demo stack)`).
- **`/how-it-works`** — Plain-language guide with interactive Normal vs. Tamper flowchart and glossary.
- **`/log`** — Public register explorer; shows **`8` of `18` sample entries** labeled **`Sample`** when no backend is reachable, or live entries labeled **`Recorded`** (never `"Verified"` until a proof is checked in the browser).
- **`/verify`** — 100% client-side offline QR / `.proof.json` verifier (with 3 one-click sample buttons).
- **`/department`, `/monitor`, `/attack`, `/tree`** — Require the local Python/Docker backend. When unreachable, pages display the backend-unavailable banner and disable write/action buttons with an explanatory tooltip.

---

## 4. Accessibility Checklist (WCAG 2.2 AA)

- Skip-to-main-content link (`<a href="#main-content" className="skip-link">`).
- Landmarks: `<header>`, `<nav>`, `<main id="main-content">`, `<footer>`.
- Visible `3px solid #C9A227` focus rings on all interactive elements.
- `44px` minimum touch targets on buttons, nav links, tabs, and icon actions.
- Live regions (`aria-live="polite"` / `role="alert"`) for verification outcomes, toasts, and offline banners.
- No colour-only status indicators; no `dangerouslySetInnerHTML`; privacy-safe rendering (no raw record contents or salts outside the citizen's own `/verify` input).
