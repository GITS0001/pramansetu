# Pramansetu Web Frontend (`web/`)

Public website, interactive flowchart guide, log explorer, and offline citizen record verifier for **Pramansetu** (*Bharat Trust Log* — Track GW-4, Glass Wall, GDG DIT × Incursion 2027).

## Design & Brand System

- **Logo & Favicon:** Civic navy seal (`#0B1628`) with a white **Setu** bridge arch, soft blue ledger baseline (`#60A5FA`), and a rising saffron transparency arch + keystone (`#F97316` / `#FB923C`). Defined in [`components/ui/Icons.tsx`](./components/ui/Icons.tsx) (`BridgeMarkIcon`) and [`app/icon.svg`](./app/icon.svg).
- **Light & Dark Themes:** Civic precision Light theme and Obsidian/Slate Dark theme (`--page: #090d16`, `--panel: #111827`, `--soft: #1a2234`, `--line: #263248`) controlled via CSS custom properties in [`app/globals.css`](./app/globals.css) and `ThemeProvider`.
- **Offline-Safe Typography:** Uses explicit CSS fallback stacks (`Plus Jakarta Sans`, `Inter`, `JetBrains Mono`, `Noto Sans Devanagari`) with zero build-time `next/font/google` network dependency so Docker/Alpine builds succeed deterministically.
- **Languages:** English (`en`), Hindi (`hi`), and Marathi (`mr`) via `LanguageProvider` and `lib/i18n.ts` *(Hindi & Marathi are drafts needing native review)*.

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

## Routes

- **`/` (Landing Page):** Hero + 4-stage Trust Flow, interactive `ProofConsole`, measured benchmark strip, `ComparisonTable`, symmetric `4 × 2` `InteractiveFeaturesGrid`, `SecuritySimulator`, non-overlapping `SystemArchitectureDiagram`, `MobileAppPreview`, FAQ, and `FinalCta`.
- **`/how-it-works`:** Interactive end-to-end flowchart ([`components/PramansetuFlowchart.tsx`](./components/PramansetuFlowchart.tsx)) with **Normal flow / If someone tampers** toggle, inline-SVG Merkle inclusion proof diagram, and plain-language glossary.
- **`/log` (Log Explorer):** Queries `/api/log/overview` and `/api/log/proof/inclusion` when the Trust Log service (`:8001`) is running, falling back to `getLogHead()`, `getEntries()`, and `getInclusionProof()` in [`src/api/client.ts`](./src/api/client.ts) when offline.
- **`/verify` (Offline Record Verifier):** Runs 100% client-side Ed25519 + RFC 9162 Merkle verification (`lib/verifyPackage.ts` + `/trust.json`) for `PSP1:` QR codes, `.proof.json` files, and pasted text.
- **`/department`, `/monitor`, `/attack`, `/tree`:** Interactive prototype workspaces connected to the local FastAPI microservices via `app/api/*`.

## Service Worker (`public/sw.js`)

- Cache version: **`pramansetu-verify-v21`**.
- **Network-first with cache fallback** for `/`, `/verify`, and `/trust.json` so online refreshes always load the latest UI while offline verification still works seamlessly.
- **Cache-first** for immutable content-hashed `/_next/static/*` assets.
