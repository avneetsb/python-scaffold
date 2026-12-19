"""Shared type aliases used across scaffold libraries."""

from __future__ import annotations

# Recursive JSON value type (PEP 695, Python 3.12+).
type JSONValue = str | int | float | bool | list[JSONValue] | dict[str, JSONValue] | None
