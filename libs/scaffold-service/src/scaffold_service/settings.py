"""Typed settings loader: environment first, optional fail-closed secret overlay.

Every service declares its settings as a spec of env fields, then builds a typed
dataclass from the environment. Parsing errors name the offending variable so a
misconfigured deploy fails at startup, not at first use.

Secrets (secrets overlay): when an overlay is supplied it is consulted for the declared
keys and its values take precedence over the environment. An overlay that cannot
be reached is a refusal to start, never a silent fallback to environment values.
"""

from __future__ import annotations

import os
from collections.abc import Mapping
from dataclasses import MISSING, dataclass, fields, replace
from typing import Any, Protocol, cast


class SettingsError(RuntimeError):
    """A setting is missing, malformed, or the secret overlay is unavailable."""


@dataclass(frozen=True, slots=True)
class EnvField:
    key: str
    kind: str  # "str" | "int" | "float" | "bool"
    default: Any = None
    required: bool = False


def env_str(key: str, *, default: str | None = None, required: bool = False) -> EnvField:
    return EnvField(key, "str", default, required)


def env_int(key: str, *, default: int | None = None, required: bool = False) -> EnvField:
    return EnvField(key, "int", default, required)


def env_float(key: str, *, default: float | None = None, required: bool = False) -> EnvField:
    return EnvField(key, "float", default, required)


def env_bool(key: str, *, default: bool | None = None, required: bool = False) -> EnvField:
    return EnvField(key, "bool", default, required)


_TRUE = frozenset({"1", "true", "yes", "on"})
_FALSE = frozenset({"0", "false", "no", "off"})


def _parse(field: EnvField, raw: str) -> Any:
    try:
        if field.kind == "str":
            return raw
        if field.kind == "int":
            return int(raw)
        if field.kind == "float":
            return float(raw)
        lowered = raw.strip().lower()
        if lowered in _TRUE:
            return True
        if lowered in _FALSE:
            return False
        raise ValueError(raw)
    except ValueError as exc:
        raise SettingsError(f"{field.key}: cannot parse {raw!r} as {field.kind}") from exc


def _resolve(cls: type[Any], spec: Mapping[str, EnvField], environ: Mapping[str, str]) -> Any:
    values: dict[str, Any] = {}
    for name, field in spec.items():
        raw = environ.get(field.key)
        if raw is None or raw == "":
            if field.required:
                raise SettingsError(f"{field.key} is required")
            values[name] = field.default
            continue
        values[name] = _parse(field, raw)
    known = {f.name for f in fields(cls)}
    unknown = set(spec) - known
    if unknown:
        raise SettingsError(f"spec names unknown fields: {sorted(unknown)}")
    return cls(**values)


def load_settings(cls: type[Any], spec: Mapping[str, EnvField]) -> Any:
    """Build ``cls`` from the process environment only."""
    return _resolve(cls, spec, os.environ)


class SecretOverlay(Protocol):
    """Source of secret values keyed by environment variable name (e.g. OpenBao KV v2)."""

    async def fetch(self, keys: list[str]) -> dict[str, str]: ...


async def load_settings_with_overlay(
    cls: type[Any],
    spec: Mapping[str, EnvField],
    *,
    overlay: SecretOverlay,
    overlay_keys: list[str],
) -> Any:
    """Build ``cls`` with overlay secrets taking precedence; fail closed if unreachable."""
    try:
        secrets = await overlay.fetch(overlay_keys)
    except Exception as exc:
        raise SettingsError(f"secret overlay unavailable: {exc}") from exc
    merged = {**os.environ, **secrets}
    return _resolve(cls, spec, merged)


def env_field(field: EnvField) -> dict[str, Any]:
    """Field metadata for a declarative settings class.

    Usage: ``port: int = dataclasses.field(default=8000, metadata=env_field(env_int("PORT")))``
    """
    return {"env": field}


def env_settings[T](cls: type[T]) -> type[T]:
    """Derive the env spec from the dataclass fields so each setting is declared exactly once."""
    spec: dict[str, EnvField] = {}
    for item in fields(cast("type[Any]", cls)):
        meta = item.metadata.get("env")
        if meta is not None:
            if meta.default is None and item.default is not MISSING:
                # The dataclass field default is the single declared default; no second copy.
                meta = replace(meta, default=item.default)
            spec[item.name] = meta
    cast(Any, cls).__env_spec__ = spec
    return cls


def load_declared(cls: type[Any]) -> Any:
    """Build an ``env_settings`` class from the process environment."""
    spec = getattr(cls, "__env_spec__", None)
    if spec is None:
        raise SettingsError(f"{cls.__name__} is not decorated with @env_settings")
    return _resolve(cls, spec, os.environ)
