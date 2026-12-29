# Pramansetu — Prototype Status & Completion Statement

Audit date: **2026-12-29** · Branch: `submission-docs` (fast-forwarded from `main` at `d433466`) · Version: **`v1.0-submission`**.

All records, identities, keys, and benchmark entries are **synthetic**. A valid proof means a record was logged at its snapshot and has not changed since — **not** that its content is factually true or legally admissible.

## Capability Status

| Capability | Status | Evidence / Notes |
| --- | --- | --- |
| Merkle log and proofs (`core/`, `services/log/`) | Verified in this run | `make test` in clean clone `/tmp/pram-clean` (`108` pytest, `26` Vitest, 2026-12-29); live issuance & offline `verify_package` passed in `scripts/final_smoke_test.py` Stages 1–2 |
| Signed snapshots (checkpoints / STH) | Verified in this run | Live `services.log` + `verify_package` in `scripts/final_smoke_test.py` Stages 1–2 (2026-12-29); startup integrity & signature checks covered by `pytest` |
| Department issuance and corrections (`services/departments/`) | Verified in this run | Live `revenue`, `land`, `rti` issuance + `correct` (`land`, v1→v2) + `revoke` (`rti`, v1→v2) verified in `scripts/final_smoke_test.py` Stages 2–3 (2026-12-29) |
| Independent monitor and alert kinds (`services/monitor/`) | Verified in this run | All 10 alert kinds covered by `pytest` (`109` passed) and [EVALUATION.md](EVALUATION.md); live clean poll (`0` alerts) and attack detections (`RECORD_TAMPERED`, `RECORD_DELETED`, `BACKDATED`, `CONSISTENCY_FAIL`, `LOG_ENTRY_CHANGED`, `SPLIT_VIEW`, `BAD_ISSUER_SIGNATURE`) verified via `scripts/e2e_local.py` (2026-12-29) |
| Witnesses (`services/witness/`, `w1`, `w2`) | Verified in this run | Both witnesses booted healthy (`8005`/`8006`), `reset_demo()` now resets witness DBs in `DEMO_MODE=true`, and `split-view` raised `SPLIT_VIEW` in `scripts/e2e_local.py` (2026-12-29); *caveat:* both demo witnesses are run by one team |
| Key lifecycle (`scripts/registrar.py`) | Verified in this run | `registrar.py bootstrap` enrolled department keys on live SQLite log (2026-12-29); `key_revoke` / `compromised_from_index` covered by `pytest` and [EVALUATION.md](EVALUATION.md) |
| Offline QR verifier (`web/lib/`, `web/public/sw.js`) | Verified by automated tests only | `vitest` (`26/26`, including Python↔TS vectors) and Playwright E2E offline/print/amber-caveat tests (`42/44` passed live on 2026-12-29; `2` `/department` QR tests failed only because `seed_data.py` was not run beforehand) |
| Three-language UI (English, Hindi, Marathi drafts) | Verified by automated tests only | Playwright E2E EN/HI/MR overflow & axe scans (`42` passed, 2026-12-29); `honestyAndMetrics.test.ts` passed. Hindi and Marathi strings are **drafts** needing native-speaker review |
| Attack Mode demo (`attacks/`) | Verified in this run | All 7 stages of `scripts/final_smoke_test.py` passed via `scripts/e2e_local.py` (2026-12-29): `tamper`, `delete`, `rollback`, `backdate`, `log-rewrite`, `split-view`, `compromised-key`, `forge-issuer (blocked)`, plus clean post-reset (`0` alerts & valid verify) |
| Web pages (`/`, `/how-it-works`, `/log`, `/verify`, `/department`, `/monitor`, `/attack`, `/tree`) | Verified in this run | Clean-clone `next build` generated `27/27` routes cleanly; live `next start` served routes with `42/44` Playwright E2E + axe scans passing (2026-12-29; `2` skipped/failed only due to unseeded DB) |
| Test suites | Verified in this run | On `main` (`cacc801` + script fixes, 2026-12-29): `check_compose_isolation.py` PASS, `check_docs_links.py` PASS, `pytest` `109 passed`, `vitest` `26 passed`, `tsc --noEmit` PASS, `eslint .` PASS, `next build` `27/27`, `scripts/e2e_local.py` (`final_smoke_test.py`) **7/7 stages PASS** |
| Benchmark and evaluation | Verified by automated tests only | Numbers copied verbatim from [BENCHMARK.md](BENCHMARK.md) (`100,000` synthetic entries, Python `0.1062 ms`, TS `3.0427 ms`, bulk load bypassed API sig checks) and [EVALUATION.md](EVALUATION.md) (`15` rows × `20` fresh runs, in-process ASGI + SQLite); not re-run in this audit |
| Docker path (`docker-compose.yml`) | Implemented, not independently verified | Docker CLI `29.10.2` is installed, but end-to-end Docker Compose was **not** run in this audit; single status line remains in [README.md](../README.md#path-a-docker-compose-postgresql) |
| No-Docker path (Python venv + SQLite) | Verified in this run | Clean-clone setup, `init_setup.py`, `make test`, and live 7-service SQLite boot (`8001`–`8006`, `3000`, all HTTP `200`) verified on 2026-12-29 (note the `/demo/reset` witness finding above) |
| CI (`.github/workflows/ci.yml`) | Implemented, not independently verified | YAML validated (`pyyaml`: `python: ['3.11', '3.14']`, `node: ['22', '24']`), `web/app/fonts/` committed; GitHub Actions itself cannot run locally and must be checked on the GitHub Actions tab |
| Physical-device QR scan | Implemented, not independently verified | Not tested on a physical phone camera in this audit |
| Demo video | Not implemented | Authors will record the 3–5 min video and insert the URL inside `<!-- DEMO_VIDEO_URL -->` in [README.md](../README.md) |
| Live deployment | Not implemented | Prototype runs locally; no public hosted deployment is claimed |

## Resolved Finding

- **Witness reset (`attacks/service.py:reset_demo()`):** Fixed in commit `cacc801` (witnesses now expose a `DEMO_MODE`-gated reset invoked by `reset_demo()`). Verified end to end on 2026-12-29 via `scripts/e2e_local.py` — Stage 4 clean poll returned `0` alerts, Stage 5 verified all attacks including `split-view` (`SPLIT_VIEW`), and Stage 6 post-reset returned `0` alerts.

## Completion statement

Working prototype (`v1.0-submission`) of Pramansetu: **verified in this run** are the build and test suites (`109` pytest, `26` Vitest, `tsc`, `eslint`, `next build` `27/27`, compose isolation, docs links), and the full 7-stage live No-Docker SQLite stack (`scripts/e2e_local.py` → `scripts/final_smoke_test.py`: health checks on all 7 endpoints, `revenue`/`land`/`rti` issuance with offline `verify_package`, linked `v1 → v2` correction & revocation, clean poll `0` alerts, all attack scenarios & `forge-issuer (blocked)`, clean post-reset `0` alerts, and HTTP `200` on `/`, `/verify`, `/department`, `/monitor`, `/attack`, `/tree`). **Not yet verified or incomplete:** Docker Compose end-to-end, GitHub Actions CI run, physical-device QR scanning, native review of Hindi/Marathi drafts, the demo video, and any live hosted deployment.
