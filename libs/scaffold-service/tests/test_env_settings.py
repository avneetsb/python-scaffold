"""Declarative settings: each field is declared once; the spec is derived from it (2.14)."""

from __future__ import annotations

import dataclasses
from dataclasses import dataclass

import pytest
from scaffold_service.settings import (
    SettingsError,
    env_bool,
    env_field,
    env_int,
    env_settings,
    env_str,
    load_declared,
)


@env_settings
@dataclass(frozen=True, slots=True)
class _Demo:
    name: str = dataclasses.field(metadata=env_field(env_str("DEMO_NAME", required=True)))
    port: int = dataclasses.field(default=8000, metadata=env_field(env_int("DEMO_PORT")))
    debug: bool = dataclasses.field(default=False, metadata=env_field(env_bool("DEMO_DEBUG")))


def test_env_settings_loads_typed_values_from_environment(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("DEMO_NAME", "svc")
    monkeypatch.setenv("DEMO_PORT", "9001")
    monkeypatch.setenv("DEMO_DEBUG", "yes")
    settings = load_declared(_Demo)
    assert settings == _Demo(name="svc", port=9001, debug=True)


def test_env_settings_uses_declared_defaults(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("DEMO_NAME", "svc")
    monkeypatch.delenv("DEMO_PORT", raising=False)
    monkeypatch.delenv("DEMO_DEBUG", raising=False)
    settings = load_declared(_Demo)
    assert (settings.port, settings.debug) == (8000, False)


def test_env_settings_required_field_is_named_in_error(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("DEMO_NAME", raising=False)
    with pytest.raises(SettingsError, match="DEMO_NAME is required"):
        load_declared(_Demo)


def test_env_settings_bad_value_names_the_variable(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("DEMO_NAME", "svc")
    monkeypatch.setenv("DEMO_PORT", "not-a-number")
    with pytest.raises(SettingsError, match="DEMO_PORT"):
        load_declared(_Demo)


def test_env_settings_spec_is_derived_once_from_fields() -> None:
    spec = _Demo.__env_spec__  # type: ignore[attr-defined]
    assert set(spec) == {"name", "port", "debug"}
    assert spec["port"].key == "DEMO_PORT"


def test_env_settings_requires_the_decorator() -> None:
    @dataclass(frozen=True, slots=True)
    class _Undecorated:
        name: str = "x"

    with pytest.raises(SettingsError, match="not decorated"):
        load_declared(_Undecorated)
