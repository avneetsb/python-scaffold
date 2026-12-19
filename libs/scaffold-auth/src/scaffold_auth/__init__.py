"""Single-user API-key auth as one reusable FastAPI dependency."""

from scaffold_auth.api_key import hash_key, load_key_hashes, require_api_key, verify_api_key

__all__ = ["hash_key", "load_key_hashes", "require_api_key", "verify_api_key"]
