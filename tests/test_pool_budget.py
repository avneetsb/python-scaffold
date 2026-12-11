"""Connection budget checker: replicas x pool size fits Postgres max_connections (5.3.4)."""

from __future__ import annotations

import pytest

from tests.pool_budget import (
    DEFAULT_RESERVED_CONNECTIONS,
    POSTGRES_DEFAULT_MAX_CONNECTIONS,
    check_budget,
    max_replicas,
    total_connections,
)


def test_pool_budget_default_postgres_limit_is_stated() -> None:
    assert POSTGRES_DEFAULT_MAX_CONNECTIONS == 100


def test_pool_budget_two_replicas_of_the_example_service_fit() -> None:
    violations = check_budget({"example-service": 2}, {"example-service": 10})
    assert violations == []


def test_pool_budget_scaling_a_service_multiplies_its_pool() -> None:
    assert total_connections({"example-service": 3}, {"example-service": 10}) == 30


def test_pool_budget_over_the_limit_is_a_violation() -> None:
    violations = check_budget({"example-service": 12}, {"example-service": 10})
    assert len(violations) == 1
    assert "120" in violations[0]


def test_pool_budget_sums_services_before_comparing() -> None:
    fits = {"example-service": 4, "workflow-worker": 4}
    over = {"example-service": 6, "workflow-worker": 6}
    pools = {"example-service": 10, "workflow-worker": 10}
    assert check_budget(fits, pools) == []  # 80 of 97 usable
    assert check_budget(over, pools) != []  # 120 of 97 usable: each service fits alone


def test_pool_budget_every_replicated_service_needs_a_declared_pool() -> None:
    violations = check_budget({"workflow-worker": 2}, {})
    assert violations == ["no pool size declared for workflow-worker"]


def test_pool_budget_reserve_is_kept_free() -> None:
    usable = POSTGRES_DEFAULT_MAX_CONNECTIONS - DEFAULT_RESERVED_CONNECTIONS
    assert check_budget({"svc": usable}, {"svc": 1}) == []
    assert check_budget({"svc": usable + 1}, {"svc": 1}) != []


def test_pool_budget_max_replicas_respects_the_reserve() -> None:
    assert max_replicas(10) == (100 - DEFAULT_RESERVED_CONNECTIONS) // 10
    with pytest.raises(ValueError):
        max_replicas(0)
