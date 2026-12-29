#!/usr/bin/env python3
"""Offline Round 2 submission-readiness checklist for Pramansetu.

Exit code 0 = all mandatory checks passed (warnings may still be printed).
Exit code 1 = one or more mandatory checks failed.
No network requests are made.
"""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

REQUIRED_FILES = (
    "LICENSE",
    "README.md",
    "TOOLS_USED.md",
    "docs/JUDGING_GUIDE.md",
    "docs/EVALUATION.md",
    "docs/PROTOTYPE_STATUS.md",
)

REQUIRED_README_HEADINGS = (
    "## What it is",
    "## Why it matters",
    "## How it works",
    "## Features",
    "## Screenshots",
    "## Quick start",
    "## Run the demo",
    "## Results",
    "## Repository structure",
    "## Security model in brief",
    "### What this does NOT guarantee",
    "## Tech stack",
    "## AI tools used",
    "## Documentation index",
    "## Team and event",
    "## License",
    "## Acknowledgements and references",
)

FORBIDDEN_TRACKED_PATTERNS = (
    re.compile(r"(^|/)\.env$"),
    re.compile(r"(^|/)\.env\.(?!example$)"),
    re.compile(r"(^|/)(keys|registrar_keys|pubkeys)/"),
    re.compile(r"\.(key|pem|db|sqlite|sqlite3)$", re.IGNORECASE),
    re.compile(r"^web/public/trust\.json$"),
    re.compile(r"(^|/)(node_modules|__pycache__|\.pytest_cache|\.hypothesis|\.next|test-results|playwright-report)/"),
    re.compile(r"(^|/)\.DS_Store$"),
)

PLACEHOLDER_RE = re.compile(r"\b(TODO|FIXME|PASTE|XXX)\b|\b(lorem|coming soon)\b")
PLACEHOLDER_CI_RE = re.compile(r"\b(lorem|coming soon)\b", re.IGNORECASE)
LINK_RE = re.compile(r"!?\[[^\]]*\]\(([^)]+)\)")
REPO_URL_RE = re.compile(r"https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+")
DEMO_MARKER_RE = re.compile(r"<!--\s*DEMO_VIDEO_URL\s*-->(.*?)<!--\s*/DEMO_VIDEO_URL\s*-->", re.DOTALL)
METRIC_NUM_RE = re.compile(r"`(\d+\.\d+)\s*(?:ms|s)`|`(100,000)`|`(801,208)`|`(544)`|`(17)`")


def check_forbidden_tracked_files(tracked_files: list[str]) -> list[str]:
    bad: list[str] = []
    for rel in tracked_files:
        norm = rel.replace("\\", "/")
        if any(p.search(norm) for p in FORBIDDEN_TRACKED_PATTERNS):
            bad.append(norm)
    return bad


def check_placeholders(files: list[tuple[str, str]]) -> list[str]:
    hits: list[str] = []
    for rel, content in files:
        for idx, line in enumerate(content.splitlines(), start=1):
            m = PLACEHOLDER_RE.search(line) or PLACEHOLDER_CI_RE.search(line)
            if m:
                hits.append(f"{rel}:{idx}: found placeholder '{m.group(0)}'")
    return hits


def _exact_case_exists(root: Path, rel_path: Path) -> bool:
    cur = root
    for part in rel_path.parts:
        if part in ("", "."):
            continue
        if part == "..":
            cur = cur.parent
            continue
        if not cur.exists() or not cur.is_dir():
            return False
        entries = {entry.name for entry in cur.iterdir()}
        if part not in entries:
            return False
        cur = cur / part
    return cur.exists()


def check_relative_links(root: Path, md_files: list[Path]) -> list[str]:
    errors: list[str] = []
    for md in md_files:
        text = md.read_text(encoding="utf-8")
        for match in LINK_RE.finditer(text):
            raw = match.group(1).strip()
            if not raw or raw.startswith(("http://", "https://", "mailto:", "#")):
                continue
            target_str = raw.split("#", 1)[0].split(" ", 1)[0]
            if not target_str:
                continue
            rel = md.parent.relative_to(root) / target_str
            # Resolve .. segments without collapsing case via realpath
            parts: list[str] = []
            for p in rel.parts:
                if p in ("", "."):
                    continue
                if p == "..":
                    if parts:
                        parts.pop()
                else:
                    parts.append(p)
            normalized = Path(*parts) if parts else Path(".")
            if not _exact_case_exists(root, normalized):
                errors.append(f"{md.relative_to(root)} -> missing or wrong-case link: {raw}")
    return errors


def check_required_files(root: Path) -> list[str]:
    return [f for f in REQUIRED_FILES if not (root / f).is_file()]


def check_readme_sections(readme_text: str) -> list[str]:
    return [h for h in REQUIRED_README_HEADINGS if h not in readme_text]


def check_repo_url_consistency(urls: dict[str, str]) -> list[str]:
    unique = {k: v.rstrip("/").removesuffix(".git") for k, v in urls.items() if v}
    values = set(unique.values())
    if len(values) <= 1:
        return []
    return [f"Repo URL mismatch: {unique}"]


def check_demo_video_marker(readme_text: str) -> tuple[bool, str]:
    m = DEMO_MARKER_RE.search(readme_text)
    if not m:
        return False, "Missing <!-- DEMO_VIDEO_URL --> marker in README.md"
    inner = m.group(1).strip()
    if not inner or "link added at submission" in inner.lower():
        return False, "DEMO_VIDEO_URL marker is still a placeholder (update before final submission)"
    return True, f"DEMO_VIDEO_URL set: {inner}"


def check_cited_numbers(doc_texts: dict[str, str], source_corpus: str) -> list[str]:
    errors: list[str] = []
    for name, text in doc_texts.items():
        for m in METRIC_NUM_RE.finditer(text):
            val = next(g for g in m.groups() if g is not None)
            if val not in source_corpus:
                errors.append(f"{name}: cited number '{val}' not found in docs/EVALUATION.md or docs/BENCHMARK.md")
    return errors


def _git_ls_files(root: Path) -> list[str]:
    out = subprocess.check_output(["git", "ls-files"], cwd=root, text=True)
    return [line for line in out.splitlines() if line.strip()]


def run_checks(root: Path) -> tuple[list[str], list[str]]:
    failures: list[str] = []
    warnings: list[str] = []

    def report(label: str, issues: list[str]) -> None:
        if issues:
            print(f"[FAIL] {label}")
            for item in issues:
                print(f"       - {item}")
            failures.extend(issues)
        else:
            print(f"[PASS] {label}")

    # 1. Tracked secrets/keys/env/db/cache patterns
    tracked = _git_ls_files(root)
    report("No secrets/keys/.env/DB/cache files tracked", check_forbidden_tracked_files(tracked))

    # 2. Required files
    report("Required submission files present", check_required_files(root))

    # 3. Placeholders in README.md and docs/*.md
    md_paths = [root / "README.md"] + sorted((root / "docs").glob("*.md"))
    md_texts = [(str(p.relative_to(root)), p.read_text(encoding="utf-8")) for p in md_paths if p.is_file()]
    report("No unfilled placeholders in README/docs", check_placeholders(md_texts))

    # 4. Relative links & exact case
    report("Relative links and exact filename cases valid", check_relative_links(root, [p for p in md_paths if p.is_file()]))

    # 5. Required README sections
    readme_text = (root / "README.md").read_text(encoding="utf-8") if (root / "README.md").is_file() else ""
    report("README contains all required sections", check_readme_sections(readme_text))

    # 6. Repo URL consistency
    urls: dict[str, str] = {}
    if readme_text:
        first_line = readme_text.splitlines()[0]
        m = REPO_URL_RE.search(first_line)
        if m:
            urls["README.md:1"] = m.group(0)
        for line in readme_text.splitlines():
            if "actions/workflows/ci.yml/badge.svg" in line:
                bm = REPO_URL_RE.search(line)
                if bm:
                    urls["README.md:CI-badge"] = bm.group(0)
                break
    site_ts = root / "web/lib/site.ts"
    if site_ts.is_file():
        sm = REPO_URL_RE.search(site_ts.read_text(encoding="utf-8"))
        if sm:
            urls["web/lib/site.ts"] = sm.group(0)
    report(f"Repo URL consistent ({next(iter(urls.values()), 'none')})", check_repo_url_consistency(urls))

    # 7. Demo video marker (WARNING, not failure)
    ok_video, video_msg = check_demo_video_marker(readme_text)
    if ok_video:
        print(f"[PASS] {video_msg}")
    else:
        print(f"[WARN] {video_msg}")
        warnings.append(video_msg)

    # 8. Cited benchmark/eval numbers parity
    eval_path = root / "docs/EVALUATION.md"
    bench_path = root / "docs/BENCHMARK.md"
    source_corpus = ""
    if eval_path.is_file():
        source_corpus += eval_path.read_text(encoding="utf-8") + "\n"
    if bench_path.is_file():
        source_corpus += bench_path.read_text(encoding="utf-8")
    cited_docs: dict[str, str] = {}
    if readme_text and "## Results" in readme_text:
        results_chunk = readme_text.split("## Results", 1)[1].split("## ", 1)[0]
        cited_docs["README.md (Results)"] = results_chunk
    jg_path = root / "docs/JUDGING_GUIDE.md"
    if jg_path.is_file():
        cited_docs["docs/JUDGING_GUIDE.md"] = jg_path.read_text(encoding="utf-8")
    report("Cited numbers match EVALUATION.md / BENCHMARK.md", check_cited_numbers(cited_docs, source_corpus))

    return failures, warnings


def main() -> int:
    root = Path(__file__).resolve().parents[1]
    print("=== Pramansetu Submission Readiness Check ===")
    failures, warnings = run_checks(root)
    print(f"\nSummary: {len(failures)} failure(s), {len(warnings)} warning(s).")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
