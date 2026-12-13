"""sync_services derives import-linter registrations from services/ (scaffold-7xi.10.2)."""

from __future__ import annotations

from pathlib import Path

import pytest
from scripts import sync_services

ROOT = Path(__file__).resolve().parents[1]

MARKERS = (
    "[tool.importlinter]\n# BEGIN sync_services (generated; do not edit)\n# END sync_services\n"
)


def _repo(tmp_path: Path, services: list[str]) -> Path:
    (tmp_path / "services").mkdir()
    for name in services:
        package = name.replace("-", "_")
        (tmp_path / "services" / name / "src" / package).mkdir(parents=True)
    (tmp_path / "pyproject.toml").write_text(MARKERS)
    return tmp_path


def test_sync_services_empty_services_omits_forbidden_and_independence(tmp_path: Path) -> None:
    root = _repo(tmp_path, [])
    assert sync_services.derive_services(root) == []
    sync_services.write(root)
    block = sync_services.committed_block((root / "pyproject.toml").read_text())
    assert block is not None
    assert "forbidden_modules" not in block
    assert "independence" not in block
    assert sync_services.check(root) == []


def test_sync_services_one_service_has_forbidden_but_no_independence(tmp_path: Path) -> None:
    root = _repo(tmp_path, ["alpha-service"])
    sync_services.write(root)
    block = sync_services.committed_block((root / "pyproject.toml").read_text())
    assert block is not None
    assert '"alpha_service"' in block
    assert "forbidden_modules" in block
    assert "independence" not in block


def test_sync_services_two_services_add_the_independence_contract(tmp_path: Path) -> None:
    root = _repo(tmp_path, ["alpha-service", "beta-service"])
    sync_services.write(root)
    block = sync_services.committed_block((root / "pyproject.toml").read_text())
    assert block is not None
    assert 'type = "independence"' in block
    assert sync_services.check(root) == []


def test_sync_services_hand_added_drift_is_reported(tmp_path: Path) -> None:
    root = _repo(tmp_path, ["alpha-service"])
    sync_services.write(root)
    # A service created by hand, without running the generator, must be caught.
    (root / "services" / "gamma-service" / "src" / "gamma_service").mkdir(parents=True)
    problems = sync_services.check(root)
    assert problems and "stale" in problems[0]


def test_sync_services_rejects_a_service_without_one_package(tmp_path: Path) -> None:
    root = _repo(tmp_path, [])
    (root / "services" / "broken" / "src").mkdir(parents=True)
    with pytest.raises(ValueError, match="expected one package"):
        sync_services.derive_services(root)


def test_sync_services_committed_repo_is_current() -> None:
    assert sync_services.check(ROOT) == []
