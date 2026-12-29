# Pramansetu — Prototype Status & Completion Statement

Audit date: **2026-12-29** · Branch: `submission-docs` (fast-forwarded from `main` at `d433466`) · Version: **`v1.0-submission`**.

All records, identities, keys, and benchmark entries are **synthetic**. A valid proof means a record was logged at its snapshot and has not changed since — **not** that its content is factually true or legally admissible.

## Capability Status

| Capability | Status | Evidence / Notes |
| --- | --- | --- |
| Merkle log and proofs (`core/`, `services/log/`) | Verified in this run | `make test` in clean clone `/tmp/pram-clean` (`108` pytest, `26` Vitest, 2026-12-29); live issuance & offline `verify_package` passed in `scripts/final_smoke_test.py` Stages 1–2 |
| Signed snapshots (checkpoints / STH) | Verified in this run | Live `services.log` + `verify_package` in `scripts/final_smoke_test.py` Stages 1–2 (2026-12-29); startup integrity & signature checks covered by `pytest` |
| Department issuance and corrections (`services/departments/`) | Verified in this run | Live `revenue`, `land`, `rti` issuance + `correct` (`land`, v1→v2) + `revoke` (`rti`, v1→v2) verified in `scripts/final_smoke_test.py` Stages 2–3 (2026-12-29) |
| Independent monitor and alert kinds (`services/monitor/`) | Verified by automated tests only | All 10 alert kinds covered by `pytest` (`108` passed, 2026-12-29) and [EVALUATION.md](EVALUATION.md) (`20` runs/scenario, in-process ASGI + SQLite); live clean poll in `final_smoke_test.py` caught a real `SPLIT_VIEW` after `/demo/reset` (see note below) |
| Witnesses (`services/witness/`, `w1`, `w2`) | Verified in this run | Both witnesses booted healthy (HTTP `200` on `8005`/`8006`) and `w1` legitimately flagged a `SPLIT_VIEW` when `/demo/reset` wiped `log.db` without clearing `w1.db` (2026-12-29); *caveat:* both demo witnesses are run by one team |
| Key lifecycle (`scripts/registrar.py`) | Verified in this run | `registrar.py bootstrap` enrolled department keys on live SQLite log (2026-12-29); `key_revoke` / `compromised_from_index` covered by `pytest` and [EVALUATION.md](EVALUATION.md) |
| Offline QR verifier (`web/lib/`, `web/public/sw.js`) | Verified by automated tests only | `vitest` (`26/26`, including Python↔TS vectors) and Playwright E2E offline/print/amber-caveat tests (`42/44` passed live on 2026-12-29; `2` `/department` QR tests failed only because `seed_data.py` was not run beforehand) |
| Three-language UI (English, Hindi, Marathi drafts) | Verified by automated tests only | Playwright E2E EN/HI/MR overflow & axe scans (`42` passed, 2026-12-29); `honestyAndMetrics.test.ts` passed. Hindi and Marathi strings are **drafts** needing native-speaker review |
| Attack Mode demo (`attacks/`) | Implemented, not independently verified | **App finding (2026-12-29, not fixed under feature freeze):** `attacks/service.py:reset_demo()` deletes rows from `log.db`, `dept.db`, and `monitor.db`, but does **not** reset witness DBs (`w1.db`, `w2.db`). When witnesses are running, the post-reset monitor poll raises a `SPLIT_VIEW` alert comparing pre-reset size `3` against post-reset size `18`/`23`. Stages 5–7 of `scripts/final_smoke_test.py` were therefore not completed past Stage 4 with witnesses attached |
| Web pages (`/`, `/how-it-works`, `/log`, `/verify`, `/department`, `/monitor`, `/attack`, `/tree`) | Verified in this run | Clean-clone `next build` generated `27/27` routes cleanly; live `next start` served routes with `42/44` Playwright E2E + axe scans passing (2026-12-29; `2` skipped/failed only due to unseeded DB) |
| Test suites | Verified in this run | Clean clone `/tmp/pram-clean` (2026-12-29): `check_compose_isolation.py` PASS, `check_docs_links.py` PASS, `pytest` `108 passed`, `vitest` `26 passed`, `tsc --noEmit` PASS, `eslint .` PASS, `next build` `27/27`, Playwright E2E `42 passed / 2 failed (unseeded revenue DB)` |
| Benchmark and evaluation | Verified by automated tests only | Numbers copied verbatim from [BENCHMARK.md](BENCHMARK.md) (`100,000` synthetic entries, Python `0.1062 ms`, TS `3.0427 ms`, bulk load bypassed API sig checks) and [EVALUATION.md](EVALUATION.md) (`15` rows × `20` fresh runs, in-process ASGI + SQLite); not re-run in this audit |
| Docker path (`docker-compose.yml`) | Implemented, not independently verified | Docker CLI `29.10.2` is installed, but end-to-end Docker Compose was **not** run in this audit; single status line remains in [README.md](../README.md#path-a-docker-compose-postgresql) |
| No-Docker path (Python venv + SQLite) | Verified in this run | Clean-clone setup, `init_setup.py`, `make test`, and live 7-service SQLite boot (`8001`–`8006`, `3000`, all HTTP `200`) verified on 2026-12-29 (note the `/demo/reset` witness finding above) |
| CI (`.github/workflows/ci.yml`) | Implemented, not independently verified | YAML validated (`pyyaml`: `python: ['3.11', '3.14']`, `node: ['22', '24']`), `web/app/fonts/` committed; GitHub Actions itself cannot run locally and must be checked on the GitHub Actions tab |
| Physical-device QR scan | Implemented, not independently verified | Not tested on a physical phone camera in this audit |
| Demo video | Not implemented | Authors will record the 3–5 min video and insert the URL inside `<!-- DEMO_VIDEO_URL -->` in [README.md](../README.md) |
| Live deployment | Not implemented | Prototype runs locally; no public hosted deployment is claimed |

## Application Finding Reported (Feature Freeze — Not Fixed)

- **File:** `attacks/service.py` (`reset_demo()`, lines 610–655)
- **Observation:** Calling `POST /demo/reset?confirm=true` wipes `log.db`, `dept.db`, and `monitor.db`, then re-enrols keys at indices `0`, `1`, `2`, but does **not** clear witness databases (`w1.db`, `w2.db`).
- **Reproduction:** Start the live No-Docker SQLite stack with `w1` and `w2` running and polled at least once, then call `POST /demo/reset?confirm=true` followed by `POST /monitor/poll`. Witness `w1` compares its pre-reset signed head (`size=3`) against the post-reset head (`size=18`/`23`) and raises a `SPLIT_VIEW` alert.
- **Note:** This confirms witnesses genuinely detect a reset/forked log; for demo resets, `reset_demo()` (or `scripts/reset_demo.sh`) should also clear witness state when running in `DEMO_MODE=true`.

## Completion statement

Working prototype (`v1.0-submission`) of Pramansetu: **verified in this run** are the clean-clone build and offline test suites (`108` pytest, `26` Vitest, `tsc`, `eslint`, `next build` `27/27`, compose isolation, docs links), live No-Docker service startup (all 7 endpoints HTTP `200`), department issuance with offline `verify_package` proofs across `revenue`/`land`/`rti`, linked `v1 → v2` correction and revocation, registrar key bootstrap, and `42/44` Playwright E2E/axe tests against the live web server. **Not yet verified or incomplete:** Attack Mode reset when witnesses are running (`reset_demo()` leaves `w1.db`/`w2.db` intact, so Stages 5–7 of `scripts/final_smoke_test.py` stopped at Stage 4), the 2 unseeded `/department` QR E2E tests, Docker Compose end-to-end, GitHub Actions CI run, physical-device QR scanning, native review of Hindi/Marathi drafts, the demo video, and any live hosted deployment.
