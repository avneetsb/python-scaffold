"""The Definition of Done catalog names only commands that exist (scaffold-ogp.6.1.4)."""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "docs/guides/DEFINITION_OF_DONE.md"
MAKE_TARGET = re.compile(r"make ([a-z][a-z0-9_-]*)")
REPO_PATH = re.compile(r"((?:scripts|tests|infra)/[A-Za-z0-9_./-]+)")
TARGET_LINE = re.compile(r"^([A-Za-z0-9_-]+):", re.MULTILINE)
CHANGE_TYPES = (
    "Library code",
    "Service code",
    "Agent behaviour",
    "Generated service output",
    "Database schema",
    "Dashboards and alerts",
    "Load budgets",
    "Connection budget",
    "Compose and infrastructure",
    "Documentation",
    "Skills",
    "Process and SDLC",
)


def _text() -> str:
    return CATALOG.read_text()


def test_dod_catalog_covers_every_change_type() -> None:
    text = _text()
    for change_type in CHANGE_TYPES:
        assert f"| {change_type}" in text, f"no row for {change_type!r}"


def test_dod_catalog_every_make_target_exists() -> None:
    targets = set(TARGET_LINE.findall((ROOT / "Makefile").read_text()))
    for target in set(MAKE_TARGET.findall(_text())):
        assert target in targets, f"catalog names make {target}, not a Makefile target"


def test_dod_catalog_every_named_repo_path_exists() -> None:
    for path in set(REPO_PATH.findall(_text())):
        if "*" in path or "<" in path:
            continue
        assert (ROOT / path).exists(), f"catalog names {path}, which does not exist"
