"""Typed settings loader: env first, optional fail-closed secret overlay (secrets overlay)."""

from dataclasses import dataclass

import pytest
from scaffold_service.settings import (
    EnvField,
    SettingsError,
    env_bool,
    env_float,
    env_int,
    env_str,
    load_settings,
    load_settings_with_overlay,
)


@dataclass(frozen=True, slots=True)
class _Cfg:
    name: str
    workers: int
    ratio: float
    debug: bool
    token: str


def _spec() -> dict[str, EnvField]:
    return {
        "name": env_str("APP_NAME", default="svc"),
        "workers": env_int("APP_WORKERS", default=2),
        "ratio": env_float("APP_RATIO", default=0.5),
        "debug": env_bool("APP_DEBUG", default=False),
        "token": env_str("APP_TOKEN", required=True),
    }


def test_settings_env_values_are_typed(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("APP_NAME", "api")
    monkeypatch.setenv("APP_WORKERS", "4")
    monkeypatch.setenv("APP_RATIO", "0.25")
    monkeypatch.setenv("APP_DEBUG", "true")
    monkeypatch.setenv("APP_TOKEN", "t0k")
    cfg = load_settings(_Cfg, _spec())
    assert cfg == _Cfg(name="api", workers=4, ratio=0.25, debug=True, token="t0k")


def test_settings_defaults_apply_when_unset(monkeypatch: pytest.MonkeyPatch) -> None:
    for key in ("APP_NAME", "APP_WORKERS", "APP_RATIO", "APP_DEBUG"):
        monkeypatch.delenv(key, raising=False)
    monkeypatch.setenv("APP_TOKEN", "t0k")
    cfg = load_settings(_Cfg, _spec())
    assert (cfg.name, cfg.workers, cfg.ratio, cfg.debug) == ("svc", 2, 0.5, False)


def test_settings_required_missing_raises(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("APP_TOKEN", raising=False)
    with pytest.raises(SettingsError, match="APP_TOKEN"):
        load_settings(_Cfg, _spec())


def test_settings_bad_int_names_the_key(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("APP_TOKEN", "t0k")
    monkeypatch.setenv("APP_WORKERS", "many")
    with pytest.raises(SettingsError, match="APP_WORKERS"):
        load_settings(_Cfg, _spec())


class _Overlay:
    """Secret overlay: returns values for requested keys; records calls."""

    def __init__(self, values: dict[str, str]) -> None:
        self.values = values
        self.requested: list[str] = []

    async def fetch(self, keys: list[str]) -> dict[str, str]:
        self.requested = list(keys)
        return {k: self.values[k] for k in keys if k in self.values}


class _FailingOverlay:
    async def fetch(self, keys: list[str]) -> dict[str, str]:
        raise ConnectionError("openbao unreachable")


async def test_settings_overlay_wins_over_env(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("APP_TOKEN", "from-env")
    overlay = _Overlay({"APP_TOKEN": "from-vault"})
    cfg = await load_settings_with_overlay(
        _Cfg, _spec(), overlay=overlay, overlay_keys=["APP_TOKEN"]
    )
    assert cfg.token == "from-vault"
    assert overlay.requested == ["APP_TOKEN"]


async def test_settings_overlay_failure_fails_closed(monkeypatch: pytest.MonkeyPatch) -> None:
    """An enabled overlay that cannot be reached must refuse to start, not fall back to env."""
    monkeypatch.setenv("APP_TOKEN", "from-env")
    with pytest.raises(SettingsError, match="overlay"):
        await load_settings_with_overlay(
            _Cfg, _spec(), overlay=_FailingOverlay(), overlay_keys=["APP_TOKEN"]
        )
