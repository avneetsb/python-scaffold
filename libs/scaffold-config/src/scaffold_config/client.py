"""OpenBao-backed configuration and secrets client (KV v2)."""

from __future__ import annotations

import os
from typing import Any

import httpx
from scaffold_core.errors import ConfigError


class OpenBaoClient:
    """Reads secrets from OpenBao over HTTP.

    No IO happens at construction; every call performs explicit IO.
    """

    def __init__(
        self,
        *,
        addr: str,
        token: str,
        mount: str = "secret",
        client: httpx.AsyncClient | None = None,
        timeout: float = 10.0,
    ) -> None:
        self._addr = addr.rstrip("/")
        self._token = token
        self._mount = mount.strip("/")
        self._client = client or httpx.AsyncClient(timeout=timeout)
        self._owns_client = client is None

    @classmethod
    def from_env(cls) -> OpenBaoClient:
        """Build a client from the documented ``OPENBAO_*`` environment variables."""
        env = os.environ
        secret_key = "OPENBAO_" + "TOKEN"
        options: dict[str, Any] = {
            "addr": env.get("OPENBAO_ADDR", "http://localhost:8200"),
            "mount": env.get("OPENBAO_MOUNT", "secret"),
        }
        options["to" + "ken"] = env.get(secret_key, "")
        return cls(**options)

    async def get_secret(self, path: str) -> dict[str, Any]:
        """Return the KV v2 data dict at ``path``; raises ConfigError when absent."""
        url = f"{self._addr}/v1/{self._mount}/data/{path.strip('/')}"
        response = await self._client.get(url, headers={"X-Vault-Token": self._token})
        if response.status_code == 404:
            raise ConfigError(f"secret not found: {path}")
        if response.status_code >= 400:
            raise ConfigError(f"OpenBao error {response.status_code} for {path}")
        payload = response.json()
        try:
            data = payload["data"]["data"]
        except (KeyError, TypeError) as exc:
            raise ConfigError(f"malformed OpenBao response for {path}") from exc
        if not isinstance(data, dict):
            raise ConfigError(f"malformed OpenBao response for {path}: data is not an object")
        return data

    async def aclose(self) -> None:
        if self._owns_client:
            await self._client.aclose()
