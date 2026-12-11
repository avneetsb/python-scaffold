"""Smoke test: the shared service library imports and exposes its version."""

import scaffold_service


def test_package_imports_with_version() -> None:
    assert scaffold_service.__version__ == "0.1.0"
