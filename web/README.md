# Pramansetu Web Frontend (`web/`)

Public website, log explorer, and offline citizen record verifier for **Pramansetu** (*Bharat Trust Log* — Track GW-4, Glass Wall, GDG DIT × Incursion 2027).

## Design System — "Sealed Register"

The UI blends a crisp white & deep black base with warm archival register surfaces (`#FBFAF6` light / `#0C1322` dark), saffron-vermilion accents (`#C8421B` / `#F08A5D`), Cambria/Georgia gazette serif headings, `2px` crisp corners, `4px` left accent rules, hard `6px` offset shadows, and `--verified` green (`#1B6B45`) reserved strictly for verified states. Supports both Light and Dark modes (`prefers-color-scheme` + header theme toggle).

## Quick Start

```bash
cd web

# 1. Install dependencies
npm install

# 2. Start local development server (http://localhost:3000)
npm run dev

# 3. Production typecheck, lint, unit tests, and build
npm run typecheck
npm run lint
npm test
npm run build

# 4. Run Playwright + axe-core browser E2E checks (requires server on :3000)
npm run test:e2e
```

## Routes & Mock vs. Live Data

All public register lookups go through [`src/api/client.ts`](./src/api/client.ts):

- **`/` (Landing Page):** Uses deterministic sample register entries (`SAMPLE_REGISTER_ENTRIES` via `LogCard` and `verifyHash`) on first paint so the site renders with zero backend dependency; the bottom `#live-log` section lazily queries `/api/log/overview` when scrolled into view.
- **`/how-it-works`:** Static plain-language explainer, inline-SVG Merkle inclusion proof diagram, and glossary.
- **`/log` (Log Explorer):** Queries `/api/log/overview` and `/api/log/proof/inclusion` when the local Trust Log service (`:8001`) is running, and falls back automatically to `getLogHead()`, `getEntries()`, and `getInclusionProof()` mock data in `src/api/client.ts` when offline.
- **`/verify` (Record Verifier):**
  - **Full Proof Package Verifier:** Runs 100% client-side offline Ed25519 + RFC 9162 Merkle verification (`lib/verifyPackage.ts` + `/trust.json`) for QR codes, `.proof.json` files, and `PSP1:` text.
  - **Quick Hash Lookup:** Uses `verifyHash()` in `src/api/client.ts` (sample register + optional live log fallback) with one-click `"Copy proof"`.
- **`/department`, `/monitor`, `/attack`, `/tree`:** Interactive prototype workspaces connected to the local FastAPI microservices via `app/api/*`.
