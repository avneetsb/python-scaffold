"""API-key bearer auth (scaffold-ogp.9.2.1).

Only SHA-256 digests of keys are configured (env ``API_KEY_HASHES``, comma separated), so a leaked
config never reveals a usable key. A presented key is hashed and compared to every configured
digest with ``hmac.compare_digest``. Several digests may be configured at once to rotate keys.
"""

from __future__ import annotations

import hashlib
import hmac
import os
from collections.abc import Callable

from fastapi import HTTPException, Request, status

__all__ = ["hash_key", "load_key_hashes", "require_api_key", "verify_api_key"]

ENV_VAR = "API_KEY_HASHES"


def hash_key(key: str) -> str:
    """The SHA-256 hex digest of an API key; this is the only form that is ever configured."""
    return hashlib.sha256(key.encode("utf-8")).hexdigest()


def verify_api_key(presented: str, hashes: set[str]) -> bool:
    """True when the presented key matches one configured digest. Every digest is compared."""
    digest = hash_key(presented)
    matched = False
    for configured in hashes:
        matched = hmac.compare_digest(digest, configured) or matched
    return matched


def load_key_hashes() -> set[str]:
    """Digests from the ``API_KEY_HASHES`` env var; unset or empty means no key is accepted."""
    raw = os.environ.get(ENV_VAR, "")
    return {part.strip() for part in raw.split(",") if part.strip()}


def require_api_key(get_hashes: Callable[[], set[str]]) -> Callable[[Request], None]:
    """A FastAPI dependency that requires ``Authorization: Bearer <key>``.

    ``get_hashes`` is called per request, so rotated digests take effect without a restart.
    """

    def dependency(request: Request) -> None:
        header = request.headers.get("authorization", "")
        scheme, _, token = header.partition(" ")
        if scheme != "Bearer" or not token or not verify_api_key(token, get_hashes()):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="invalid or missing API key",
                headers={"WWW-Authenticate": "Bearer"},
            )

    return dependency
