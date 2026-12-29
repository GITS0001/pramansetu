.PHONY: setup test demo reset lint-compose submit-check e2e-local

PYTHON ?= .venv/bin/python
PYTEST ?= .venv/bin/pytest

setup:
	$(PYTHON) scripts/init_setup.py
	$(PYTHON) scripts/check_compose_isolation.py

lint-compose:
	$(PYTHON) scripts/check_compose_isolation.py

test:
	$(PYTHON) scripts/check_compose_isolation.py
	$(PYTHON) scripts/check_docs_links.py
	$(PYTEST) -q
	cd web && npm test && npm run typecheck && npm run lint && npm run build

demo:
	$(PYTHON) scripts/init_setup.py
	DEMO_MODE=true docker compose --profile demo up --build -d
	$(PYTHON) scripts/healthcheck.py
	$(PYTHON) scripts/seed_data.py
	$(PYTHON) scripts/export_trust_bundle.py
	$(PYTHON) scripts/demo_run.py

reset:
	bash scripts/reset_demo.sh

submit-check:
	$(PYTHON) scripts/check_submission_ready.py

e2e-local:
	$(PYTHON) scripts/e2e_local.py --with-playwright
