"""Correlation id: binding, restoring, generation and validation (scaffold-7xi.7.4)."""

from __future__ import annotations

import pytest
from scaffold_core.correlation import (
    bind_correlation_id,
    current_correlation_id,
    is_valid_correlation_id,
    new_correlation_id,
)


def test_correlation_is_unset_by_default() -> None:
    assert current_correlation_id() is None


def test_correlation_bind_sets_then_restores_the_previous_value() -> None:
    with bind_correlation_id("outer") as outer:
        assert outer == "outer"
        assert current_correlation_id() == "outer"
        with bind_correlation_id("inner"):
            assert current_correlation_id() == "inner"
        assert current_correlation_id() == "outer"
    assert current_correlation_id() is None


def test_correlation_bind_restores_after_an_exception() -> None:
    with pytest.raises(RuntimeError), bind_correlation_id("doomed"):
        raise RuntimeError("request failed")
    assert current_correlation_id() is None


def test_correlation_new_id_is_32_hex_and_unique() -> None:
    first, second = new_correlation_id(), new_correlation_id()
    assert len(first) == 32
    assert int(first, 16) >= 0
    assert first != second


@pytest.mark.parametrize("value", ["abc-123", "req.1_2:x", "A" * 128])
def test_correlation_accepts_safe_ids(value: str) -> None:
    assert is_valid_correlation_id(value)


@pytest.mark.parametrize("value", ["", "A" * 129, "has space", "new\nline", "semi;colon"])
def test_correlation_rejects_empty_long_or_unsafe_ids(value: str) -> None:
    assert not is_valid_correlation_id(value)
