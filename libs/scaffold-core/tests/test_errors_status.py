"""Every scaffold error declares the HTTP status its problem response uses (API conventions)."""

from __future__ import annotations

import pytest
from scaffold_core import ConfigError, PoolConfigError, ScaffoldError, ServiceUnavailableError


@pytest.mark.parametrize(
    ("error_type", "expected"),
    [
        (ScaffoldError, 500),
        (ConfigError, 500),
        (PoolConfigError, 500),
        (ServiceUnavailableError, 503),
    ],
)
def test_each_error_class_declares_its_status(
    error_type: type[ScaffoldError], expected: int
) -> None:
    assert error_type.http_status == expected


def test_status_is_available_on_instances_without_changing_the_message() -> None:
    error = ServiceUnavailableError("cache unreachable", component="cache")
    assert error.http_status == 503
    assert str(error) == "[cache] cache unreachable"


def test_subclasses_inherit_the_base_status_unless_they_override_it() -> None:
    class DomainError(ScaffoldError):
        pass

    assert DomainError.http_status == 500
