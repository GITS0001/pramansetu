"""Check relative links, image paths, exact filename case, and heading anchors across Markdown files.

No network calls are performed. Designed for macOS/Windows developers targeting
case-sensitive GitHub Linux runners.
"""

from __future__ import annotations

import os
import re
import subprocess
import sys
from pathlib import Path

LINK_RE = re.compile(r"!?\[[^\]]*\]\(([^)]+)\)")
HEADING_RE = re.compile(r"^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$")
IGNORED_DIRS = {".git", ".venv", "venv", "node_modules", ".next", "dist", "build"}


def _slugify_github(heading: str) -> str:
    text = heading.strip().lower()
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"[^\w\s-]", "", text)
    text = re.sub(r"\s+", "-", text)
    return text.strip("-")


def _extract_anchors(md_path: Path) -> set[str]:
    anchors: set[str] = set()
    counts: dict[str, int] = {}
    in_fence = False
    for line in md_path.read_text(encoding="utf-8", errors="ignore").splitlines():
        if line.strip().startswith("```"):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        m = HEADING_RE.match(line)
        if not m:
            continue
        base = _slugify_github(m.group(1))
        if not base:
            continue
        idx = counts.get(base, 0)
        counts[base] = idx + 1
        anchors.add(base if idx == 0 else f"{base}-{idx}")
    return anchors


def _exact_case_exists_on_disk(root: Path, rel_posix: str) -> bool:
    cur = root
    for part in Path(rel_posix).parts:
        if part in ("", "."):
            continue
        if not cur.is_dir():
            return False
        entries = set(os.listdir(cur))
        if part not in entries:
            return False
        cur = cur / part
    return cur.exists()


def _tracked_files(root: Path) -> set[str]:
    try:
        out = subprocess.check_output(
            ["git", "ls-files"], cwd=root, text=True, stderr=subprocess.DEVNULL
        )
        return {line.strip() for line in out.splitlines() if line.strip()}
    except Exception:
        return set()


def check_docs_links(root: Path) -> list[str]:
    tracked = _tracked_files(root)
    md_files: list[Path] = []
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in IGNORED_DIRS]
        for fname in filenames:
            if fname.lower().endswith(".md"):
                md_files.append(Path(dirpath) / fname)

    anchor_cache: dict[Path, set[str]] = {}
    errors: list[str] = []

    for md in sorted(md_files):
        rel_md = md.relative_to(root).as_posix()
        text = md.read_text(encoding="utf-8", errors="ignore")
        in_fence = False
        for lineno, line in enumerate(text.splitlines(), start=1):
            if line.strip().startswith("```"):
                in_fence = not in_fence
                continue
            if in_fence:
                continue
            for m in LINK_RE.finditer(line):
                raw = m.group(1).strip().split()[0]
                if (
                    not raw
                    or raw.startswith(("http://", "https://", "mailto:", "file://", "tel:", "data:"))
                ):
                    continue
                target_part, _, anchor = raw.partition("#")
                if not target_part:
                    target_path = md
                else:
                    target_path = (md.parent / target_part).resolve()
                    try:
                        rel_target = target_path.relative_to(root.resolve()).as_posix()
                    except ValueError:
                        errors.append(f"{rel_md}:{lineno}: link escapes repo root: {raw}")
                        continue

                    in_tracked = rel_target in tracked
                    on_disk_exact = _exact_case_exists_on_disk(root, rel_target)
                    if not (in_tracked or on_disk_exact):
                        errors.append(
                            f"{rel_md}:{lineno}: missing or wrong-case target '{raw}' (resolved '{rel_target}')"
                        )
                        continue
                    if tracked and not in_tracked and on_disk_exact:
                        # Helpful reminder if file exists on disk with exact case but isn't tracked yet
                        pass

                if anchor and target_path.is_file() and target_path.suffix.lower() == ".md":
                    if target_path not in anchor_cache:
                        anchor_cache[target_path] = _extract_anchors(target_path)
                    if anchor.lower() not in anchor_cache[target_path]:
                        errors.append(
                            f"{rel_md}:{lineno}: missing heading anchor '#{anchor}' in {target_path.relative_to(root).as_posix()}"
                        )

    return errors


def main() -> int:
    root = Path(__file__).resolve().parent.parent
    errors = check_docs_links(root)
    if errors:
        print("DOCS LINK CHECK FAILED:")
        for err in errors:
            print(f"  - {err}")
        return 1
    print("DOCS LINK CHECK PASSED: all relative links, images, exact filename cases, and anchors are valid.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
