# Tools and Libraries Used

## AI Tools
- Antigravity
- Claude
- Gemini
- ChatGPT

## Python Libraries (`pyproject.toml` / `requirements.lock`)
- `fastapi`, `uvicorn` (REST API services)
- `sqlalchemy`, `psycopg` (PostgreSQL 16 / SQLite persistence)
- `cryptography` (Ed25519 signing and verification)
- `cbor2` (compact CBOR payload encoding for `PSP1:` QR strings)
- `jsonschema` (schema validation for frozen wire formats and test vectors)
- `httpx`, `pydantic` (service-to-service HTTP client and request validation)
- `pytest`, `hypothesis` (unit, differential, property-based, and integration testing)

## Web & Offline Verifier Libraries (`web/package.json`)
- `next` (15), `react` (19), `typescript`, `tailwindcss` (v4), `recharts`
- `@noble/ed25519`, `@noble/hashes` (framework-free offline browser verifier)
- `cbor-x`, `fflate`, `jsqr`, `qrcode` (`PSP1:` QR encoding/decoding)
- `vitest`, `@playwright/test`, `@axe-core/playwright` (unit, E2E, and accessibility testing)
