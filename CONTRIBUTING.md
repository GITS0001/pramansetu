# Contributing to Pramansetu

## Setup

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
cd web && npm ci && cd ..
```

## Running Tests & Linters

```bash
make test
```

`make test` runs:
1. `python scripts/check_compose_isolation.py`
2. `python scripts/check_docs_links.py`
3. `pytest -q`
4. `cd web && npm test && npm run typecheck && npm run lint && npm run build`

To run Playwright + `axe-core` browser tests locally:

```bash
cd web
npx playwright install chromium
npm run test:e2e
```

## Guidelines
- **Synthetic data only:** Never add real personal data, real credentials, or private keys.
- **Single crypto source:** Keep all Python cryptography in `core/` and all TypeScript cryptography in `web/lib/`, verified against `shared/test_vectors/`.
- **Style:** Python 3.11+ with type hints and docstrings; TypeScript strict mode; follow [docs/UI_GUIDE.md](docs/UI_GUIDE.md) for UI copy and accessibility.
- **Commits:** Use short imperative commit messages (`feat:`, `fix:`, `docs:`, `chore:`, `test:`).
