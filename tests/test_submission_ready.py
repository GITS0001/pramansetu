"""Unit tests for scripts/check_submission_ready.py rules."""

from __future__ import annotations

from pathlib import Path

from scripts.check_submission_ready import (
    check_cited_numbers,
    check_demo_video_marker,
    check_forbidden_tracked_files,
    check_placeholders,
    check_readme_sections,
    check_relative_links,
    check_repo_url_consistency,
)


def test_forbidden_tracked_files() -> None:
    files = [
        "README.md",
        ".env.example",
        ".env",
        "keys/log/ed25519.key",
        "log.db",
        "web/public/trust.json",
        "web/.next/trace",
        ".DS_Store",
    ]
    bad = check_forbidden_tracked_files(files)
    assert bad == [
        ".env",
        "keys/log/ed25519.key",
        "log.db",
        "web/public/trust.json",
        "web/.next/trace",
        ".DS_Store",
    ]


def test_placeholders_detected() -> None:
    hits = check_placeholders([
        ("README.md", "All good here\nTODO: fill video\nComing soon!"),
    ])
    assert len(hits) == 2
    assert "TODO" in hits[0]
    assert "Coming soon" in hits[1]


def test_relative_links_exact_case(tmp_path: Path) -> None:
    (tmp_path / "docs").mkdir()
    (tmp_path / "docs" / "EVALUATION.md").write_text("ok", encoding="utf-8")
    readme = tmp_path / "README.md"
    readme.write_text(
        "[Good](docs/EVALUATION.md) [Bad](docs/evaluation.md) [Ext](https://example.com)",
        encoding="utf-8",
    )
    errs = check_relative_links(tmp_path, [readme])
    assert len(errs) == 1
    assert "docs/evaluation.md" in errs[0]


def test_readme_sections_check() -> None:
    missing = check_readme_sections("## What it is\n")
    assert "## Quick start" in missing
    assert "## What it is" not in missing


def test_repo_url_consistency() -> None:
    assert check_repo_url_consistency({"a": "https://github.com/org/repo", "b": "https://github.com/org/repo.git"}) == []
    assert len(check_repo_url_consistency({"a": "https://github.com/org/a", "b": "https://github.com/org/b"})) == 1


def test_demo_video_marker_warning() -> None:
    ok, msg = check_demo_video_marker("<!-- DEMO_VIDEO_URL -->Demo video: link added at submission<!-- /DEMO_VIDEO_URL -->")
    assert not ok
    assert "placeholder" in msg.lower()
    ok2, _ = check_demo_video_marker("<!-- DEMO_VIDEO_URL -->https://youtu.be/abc123<!-- /DEMO_VIDEO_URL -->")
    assert ok2


def test_cited_numbers_parity() -> None:
    corpus = "Median 27.36 ms, Python 0.1062 ms"
    assert check_cited_numbers({"README.md": "Result `27.36 ms`"}, corpus) == []
    errs = check_cited_numbers({"README.md": "Fake `99.99 ms`"}, corpus)
    assert len(errs) == 1
    assert "99.99" in errs[0]
