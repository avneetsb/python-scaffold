"""The request router routes every fixture row uniquely (scaffold-7xi.11.23)."""

from __future__ import annotations

import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "tests" / "fixtures" / "requests.tsv"


def _router() -> object:
    path = ROOT / "scripts" / "sync_agent_files.py"
    spec = importlib.util.spec_from_file_location("sync_agent_files", path)
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _rows() -> list[tuple[str, str]]:
    rows: list[tuple[str, str]] = []
    for line in FIXTURE.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        request, expected = line.split("\t")
        rows.append((request, expected))
    return rows


def test_fixture_routes_every_row_to_its_skill() -> None:
    router = _router()
    match_request = router.match_request  # type: ignore[attr-defined]
    rows = _rows()
    assert len(rows) >= 20, "the fixture must cover the documented request classes"
    for request, expected in rows:
        # match_request raises ValueError on an equal-score tie, so a passing
        # assertion also proves no two skills tie on this request.
        assert match_request(request) == expected, f"{request!r} misrouted"


def test_unmatched_requests_fall_through_to_intake() -> None:
    router = _router()
    match_request = router.match_request  # type: ignore[attr-defined]
    assert match_request("qqz zzz nonsense request") == "intake"
