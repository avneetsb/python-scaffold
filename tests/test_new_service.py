"""Service generator: the template and rendering contract (scaffold-ogp.3.3)."""

from pathlib import Path
from types import ModuleType

import pytest

TEMPLATE = Path(__file__).resolve().parents[1] / "templates" / "service"

REQUIRED = [
    "pyproject.toml.tmpl",
    "README.md.tmpl",
    "compose.yml.tmpl",
    "migrations/env.py.tmpl",
    "src/__pkg__/__init__.py.tmpl",
    "src/__pkg__/main.py.tmpl",
    "src/__pkg__/config.py.tmpl",
    "src/__pkg__/api.py.tmpl",
    "tests/test_api.py.tmpl",
    "tests/test_errors.py.tmpl",
    "tests/test_list.py.tmpl",
    "tests/test_loop_lag.py.tmpl",
    "tests/test_openapi_snapshot.py.tmpl",
]


def test_template_complete() -> None:
    missing = [name for name in REQUIRED if not (TEMPLATE / name).is_file()]
    assert missing == [], f"template files missing: {missing}"


def _load_generator() -> ModuleType:
    import importlib.util

    spec = importlib.util.spec_from_file_location(
        "new_service", Path(__file__).resolve().parents[1] / "scripts" / "new_service.py"
    )
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_new_service_renders_and_registers(tmp_path: Path) -> None:
    gen = _load_generator()
    root = tmp_path / "repo"
    (root / "services").mkdir(parents=True)
    (root / "pyproject.toml").write_text(
        '[dependency-groups]\ndev = [\n    "scaffold-core",\n]\n\n'
        "[tool.uv.sources]\nscaffold-core = { workspace = true }\n"
    )

    out = gen.generate("widget-api", root=root, lock=False)

    assert out == root / "services" / "widget-api"
    assert (out / "src" / "widget_api" / "main.py").is_file()
    assert (out / "pyproject.toml").is_file()
    assert not list(out.rglob("*.tmpl"))
    rendered = (out / "pyproject.toml").read_text()
    assert 'name = "widget-api"' in rendered
    assert "{{" not in rendered
    root_py = (root / "pyproject.toml").read_text()
    assert '"widget-api",' in root_py
    assert "widget-api = { workspace = true }" in root_py


def test_new_service_rejects_bad_name(tmp_path: Path) -> None:
    import pytest

    gen = _load_generator()
    with pytest.raises(ValueError, match="service name must match"):
        gen.generate("Bad Name!", root=tmp_path, lock=False)


def test_new_service_compose_valid(tmp_path: Path) -> None:
    """Generated compose: included from the root file, Traefik-routed, healthchecked."""
    import yaml

    gen = _load_generator()
    root = tmp_path / "repo"
    (root / "services").mkdir(parents=True)
    (root / "pyproject.toml").write_text(
        '[dependency-groups]\ndev = [\n    "scaffold-core",\n]\n\n'
        "[tool.uv.sources]\nscaffold-core = { workspace = true }\n"
    )
    (root / "docker-compose.yml").write_text("name: scaffold\nservices: {}\n")

    out = gen.generate("widget-api", root=root, lock=False)

    root_compose = yaml.safe_load((root / "docker-compose.yml").read_text())
    includes = root_compose.get("include", [])
    assert "services/widget-api/compose.yml" in includes

    svc = yaml.safe_load((out / "compose.yml").read_text())
    service = svc["services"]["widget-api"]
    labels = service["labels"]
    assert "traefik.enable=true" in labels
    assert any("PathPrefix(`/widget-api`)" in label for label in labels)
    assert "/health/live" in " ".join(service["healthcheck"]["test"])
    # Measured envelope from docs/perf/memory-baseline.md (scaffold-7xi.6.1).
    assert service["deploy"]["resources"]["limits"]["memory"] == "192M"


def test_new_service_generated_passes(tmp_path: Path) -> None:
    """A generated service is green out of the box: ruff, mypy, and its own tests."""
    import os
    import shutil
    import subprocess

    gen = _load_generator()
    root = tmp_path / "repo"
    (root / "services").mkdir(parents=True)
    (root / "pyproject.toml").write_text(
        '[dependency-groups]\ndev = [\n    "scaffold-core",\n]\n\n'
        "[tool.uv.sources]\nscaffold-core = { workspace = true }\n"
    )
    (root / "docker-compose.yml").write_text("name: scaffold\nservices: {}\n")
    out = gen.generate("widget-api", root=root, lock=False)

    repo = Path(__file__).resolve().parents[1]
    env = {**os.environ, "PYTHONPATH": str(out / "src")}

    uv = shutil.which("uv")
    assert uv is not None, "uv must be on PATH to run the generated-service checks"

    def run(*args: str) -> subprocess.CompletedProcess[str]:
        # S603/S607: fixed argv with the resolved uv path; the args are literals in this test.
        return subprocess.run(  # noqa: S603
            [uv, "run", *args], cwd=repo, env=env, capture_output=True, text=True, check=False
        )

    lint = run("ruff", "check", str(out))
    assert lint.returncode == 0, lint.stdout + lint.stderr
    types = run("mypy", str(out / "src" / "widget_api"))
    assert types.returncode == 0, types.stdout + types.stderr
    tests = run("pytest", str(out / "tests"), "-q", "-p", "no:cacheprovider")
    assert tests.returncode == 0, tests.stdout + tests.stderr


FEATURE_MARKERS = {
    "db": ["src/{pkg}/db.py", "tests/test_db_wiring.py"],
    "cache": ["src/{pkg}/cache.py", "tests/test_cache_wiring.py"],
    "queue": ["src/{pkg}/events.py", "tests/test_queue_wiring.py"],
    "worker": ["src/{pkg}/worker.py", "tests/test_worker_loop.py"],
    "agent": [
        "src/{pkg}/agent_runtime.py",
        "src/{pkg}/agent_http.py",
        "tests/test_agent_runtime.py",
        "migrations/versions/0001_runs_steps_events.py",
    ],
}


def _render_with_features(tmp_path: Path, name: str, flags: tuple[str, ...]) -> Path:
    gen = _load_generator()
    root = tmp_path / "repo"
    (root / "services").mkdir(parents=True)
    (root / "pyproject.toml").write_text(
        '[dependency-groups]\ndev = [\n    "scaffold-core",\n]\n\n'
        "[tool.uv.sources]\nscaffold-core = { workspace = true }\n"
    )
    (root / "docker-compose.yml").write_text("name: scaffold\nservices: {}\n")
    generated: Path = gen.generate(name, root=root, lock=False, features=flags)
    return generated


def _missing(out: Path, flag: str, pkg: str) -> list[str]:
    return [rel for rel in FEATURE_MARKERS[flag] if not (out / rel.format(pkg=pkg)).is_file()]


def _leaked(out: Path, flags: tuple[str, ...], flag: str, pkg: str) -> list[str]:
    return [
        f"{other}:{rel}"
        for other in flags
        if other != flag
        for rel in FEATURE_MARKERS[other]
        if (out / rel.format(pkg=pkg)).exists()
    ]


@pytest.mark.parametrize("flag", sorted(FEATURE_MARKERS))
def test_features_flag_renders_alone(tmp_path: Path, flag: str) -> None:
    pkg = "widget_api"
    out = _render_with_features(tmp_path, "widget-api", (flag,))
    assert _missing(out, flag, pkg) == []
    assert _leaked(out, (flag,), flag, pkg) == []


def test_features_minimal_render_has_no_fragments(tmp_path: Path) -> None:
    pkg = "widget_api"
    out = _render_with_features(tmp_path, "widget-api", ())
    for markers in FEATURE_MARKERS.values():
        for rel in markers:
            assert not (out / rel.format(pkg=pkg)).exists(), f"minimal render leaked {rel}"


def test_features_all_together_add_worker_compose_service(tmp_path: Path) -> None:
    import yaml

    pkg = "widget_api"
    flags = tuple(sorted(FEATURE_MARKERS))
    out = _render_with_features(tmp_path, "widget-api", flags)
    for flag in flags:
        assert _missing(out, flag, pkg) == [], f"{flag} fragments missing"
    compose = yaml.safe_load((out / "compose.yml").read_text(encoding="utf-8"))
    worker = compose["services"]["widget-api-worker"]
    assert worker["command"] == ["python", "-m", "widget_api.worker"]
    assert worker["deploy"]["resources"]["limits"]["memory"] == "192M"
    import os
    import shutil
    import subprocess

    repo = Path(__file__).resolve().parents[1]
    uv = shutil.which("uv")
    assert uv is not None, "uv must be on PATH to check the all-features render"
    env = {**os.environ, "PYTHONPATH": str(out / "src")}
    lint = subprocess.run(  # noqa: S603
        [uv, "run", "ruff", "check", str(out)],
        cwd=repo,
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert lint.returncode == 0, lint.stdout + lint.stderr
    types = subprocess.run(  # noqa: S603
        [uv, "run", "mypy", str(out / "src" / "widget_api")],
        cwd=repo,
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert types.returncode == 0, types.stdout + types.stderr


def test_features_unknown_flag_is_refused(tmp_path: Path) -> None:
    with pytest.raises(ValueError, match="unknown feature flags"):
        _render_with_features(tmp_path, "widget-api", ("teleport",))
