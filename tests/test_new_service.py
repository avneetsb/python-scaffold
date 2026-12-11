"""Service generator: the template and rendering contract (scaffold-ogp.3.3)."""

from pathlib import Path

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
    "tests/test_loop_lag.py.tmpl",
    "tests/test_openapi_snapshot.py.tmpl",
]


def test_template_complete() -> None:
    missing = [name for name in REQUIRED if not (TEMPLATE / name).is_file()]
    assert missing == [], f"template files missing: {missing}"


def _load_generator():
    import importlib.util

    spec = importlib.util.spec_from_file_location(
        "new_service", Path(__file__).resolve().parents[1] / "scripts" / "new_service.py"
    )
    assert spec is not None and spec.loader is not None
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
    with pytest.raises(ValueError):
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
