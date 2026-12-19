"""The package imports cleanly and exposes its version."""

import scaffold_agent


def test_package_imports_and_exposes_version() -> None:
    assert scaffold_agent.__version__ == "0.1.0"
