"""sync_services derives every service registration from services/ (scaffold-7xi.10.2).

Covers the four derived artifacts: the import-linter block in pyproject.toml, the
.coverage-baseline.json entry set, the Prometheus file_sd targets under
infra/prometheus/targets/, and the typed-client list (services with a committed
openapi.json). The matrix runs empty, one and two services plus hand-added drift.
"""

from __future__ import annotations

import json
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
        pkg_dir = tmp_path / "services" / name / "src" / package
        pkg_dir.mkdir(parents=True)
        (pkg_dir / "__init__.py").write_text("")
    (tmp_path / "pyproject.toml").write_text(MARKERS)
    return tmp_path


def test_sync_services_empty_services_keep_a_valid_vacuous_forbidden_contract(
    tmp_path: Path,
) -> None:
    root = _repo(tmp_path, [])
    assert sync_services.derive_services(root) == []
    sync_services.write(root)
    block = sync_services.committed_block((root / "pyproject.toml").read_text())
    assert block is not None
    assert "forbidden_modules" in block
    assert '"__no_services__"' in block
    assert "include_external_packages = true" in block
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
    (root / "services" / "gamma-service" / "src" / "gamma_service" / "__init__.py").write_text("")
    problems = sync_services.check(root)
    assert problems
    assert "stale" in problems[0]


def test_sync_services_rejects_a_service_without_one_package(tmp_path: Path) -> None:
    root = _repo(tmp_path, [])
    (root / "services" / "broken" / "src").mkdir(parents=True)
    with pytest.raises(ValueError, match="expected one package"):
        sync_services.derive_services(root)


def test_sync_services_committed_repo_is_current() -> None:
    assert sync_services.check(ROOT) == []


def test_sync_services_baseline_stubs_prunes_and_preserves(tmp_path: Path) -> None:
    root = _repo(tmp_path, ["alpha-service"])
    baseline = root / ".coverage-baseline.json"
    baseline.write_text(
        json.dumps(
            {
                "gone_service": {"missing": 1, "percent": 50.0, "statements": 2},
                "alpha_service": {"missing": 5, "percent": 90.0, "statements": 100},
            },
            indent=2,
            sort_keys=True,
        )
        + "\n"
    )
    problems = sync_services.baseline_drift(root)
    assert any("gone_service" in problem for problem in problems), problems
    sync_services.write_baseline(root)
    data = json.loads(baseline.read_text())
    assert "gone_service" not in data
    assert data["alpha_service"] == {"missing": 5, "percent": 90.0, "statements": 100}
    assert sync_services.baseline_drift(root) == []


def test_sync_services_baseline_stubs_missing_packages(tmp_path: Path) -> None:
    root = _repo(tmp_path, ["alpha-service"])
    (root / ".coverage-baseline.json").write_text("{}\n")
    assert any("alpha_service" in problem for problem in sync_services.baseline_drift(root))
    sync_services.write_baseline(root)
    data = json.loads((root / ".coverage-baseline.json").read_text())
    assert data["alpha_service"] == {"missing": 0, "percent": 0.0, "statements": 0}
    assert sync_services.baseline_drift(root) == []


def test_sync_services_writes_file_sd_targets_and_drops_orphans(tmp_path: Path) -> None:
    root = _repo(tmp_path, ["alpha-service", "beta-service"])
    sync_services.write_targets(root)
    targets = root / "infra" / "prometheus" / "targets"
    alpha = json.loads((targets / "alpha-service.json").read_text())
    assert alpha == [
        {
            "labels": {"package": "alpha_service", "service": "alpha-service"},
            "targets": ["alpha-service:8000"],
        }
    ]
    assert sync_services.targets_drift(root) == []
    orphan = targets / "ghost-service.json"
    orphan.write_text("[]\n")
    assert any("orphan" in problem for problem in sync_services.targets_drift(root))
    sync_services.write_targets(root)
    assert not orphan.exists()
    assert sync_services.targets_drift(root) == []


def test_sync_services_target_content_drift_is_reported(tmp_path: Path) -> None:
    root = _repo(tmp_path, ["alpha-service"])
    sync_services.write_targets(root)
    path = root / "infra" / "prometheus" / "targets" / "alpha-service.json"
    path.write_text("[]\n")
    problems = sync_services.targets_drift(root)
    assert problems
    assert "stale" in problems[0] or "missing" in problems[0]


def test_sync_services_typed_clients_need_a_committed_snapshot(tmp_path: Path) -> None:
    root = _repo(tmp_path, ["alpha-service", "beta-service"])
    assert sync_services.derive_clients(root) == []
    (root / "services" / "beta-service" / "openapi.json").write_text("{}\n")
    assert sync_services.derive_clients(root) == ["beta-service"]
