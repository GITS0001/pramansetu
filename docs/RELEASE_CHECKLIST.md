# Release & Submission Checklist

Manual steps to run before submitting **Pramansetu** (Incursion 2027 · GW-4).

- [ ] Review all commits on `submission-docs` (`git log --oneline main..HEAD`)
- [ ] Merge `submission-docs` into `main`
- [ ] Push `main` to GitHub (`git push origin main`)
- [ ] Create and push release tag (e.g., `v1.0-submission`)
- [ ] Open the GitHub **Actions** tab and confirm both matrix jobs pass:
  - Python `3.11` & `3.14` (`check_compose_isolation.py`, `check_docs_links.py`, `check_submission_ready.py`, `pytest`)
  - Node.js `22` & `24` (`npm ci`, `vitest`, `typecheck`, `lint`, `next build`)
- [ ] Confirm the repository visibility is **Public**
- [ ] Fill in the GitHub **About** box description and topics (`transparency-log`, `merkle-tree`, `ed25519`, `nextjs`, `fastapi`, `civic-tech`)
- [ ] Publish a GitHub Release with notes summarizing `CHANGELOG.md`
- [ ] Record the 3–5 minute demo video and replace the `<!-- DEMO_VIDEO_URL -->` marker in `README.md`
- [ ] Re-run `make submit-check` and confirm **`0 failure(s), 0 warning(s)`**
- [ ] Open the repo URL, `docs/JUDGING_GUIDE.md`, and demo video link in a private/incognito window to confirm cold-open accessibility
- [ ] *(Optional)* Once you run Docker Compose end-to-end yourself, update the single `<!-- DOCKER_STATUS -->` line in `README.md`
- [ ] Review [PROTOTYPE_STATUS.md](PROTOTYPE_STATUS.md) — in particular, the note about `attacks/service.py:reset_demo()` not clearing witness DBs (`w1.db`, `w2.db`) when witnesses are running
