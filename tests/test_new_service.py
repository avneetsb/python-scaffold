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
