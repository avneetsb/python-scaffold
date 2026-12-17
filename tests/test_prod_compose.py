"""Production profile: the TLS configuration is complete and well formed (scaffold-ogp.9.1.2).

Live certificate issuance needs a real domain and DNS (class X, operator-provided). These tests
check the configuration only; issuance is recorded UNVERIFIED on the bead until H1 supplies DOMAIN.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

import yaml

ROOT = Path(__file__).resolve().parents[1]


def _yaml(rel: str) -> dict[str, Any]:
    # Compose's !reset tag is not plain YAML; strip it (the value it resets is not asserted here).
    text = (ROOT / rel).read_text(encoding="utf-8").replace("!reset", "")
    loaded = yaml.safe_load(text)
    assert isinstance(loaded, dict)
    return loaded


def test_prod_compose_tls_static_config_has_https_and_redirect() -> None:
    static = _yaml("infra/traefik/traefik.prod.yml")
    entry = static["entryPoints"]
    assert entry["websecure"]["address"] == ":443"
    assert entry["web"]["http"]["redirections"]["entryPoint"]["to"] == "websecure"
    assert entry["web"]["http"]["redirections"]["entryPoint"]["scheme"] == "https"


def test_prod_compose_tls_acme_resolver_uses_persisted_storage() -> None:
    static = _yaml("infra/traefik/traefik.prod.yml")
    acme = static["certificatesResolvers"]["letsencrypt"]["acme"]
    assert acme["storage"] == "/acme/acme.json"
    assert "tlsChallenge" in acme or "httpChallenge" in acme


def test_prod_compose_tls_acme_volume_is_mounted_and_email_comes_from_env() -> None:
    prod = _yaml("docker-compose.prod.yml")
    traefik = prod["services"]["traefik"]
    assert any(v.startswith("acme-data:/acme") for v in traefik["volumes"])
    env = traefik["environment"]
    assert any("ACME_EMAIL" in str(v) for v in (env.values() if isinstance(env, dict) else env))
    assert "acme-data" in prod.get("volumes", {})


def test_prod_compose_ratelimit_caps_are_documented_against_budget() -> None:
    doc = (ROOT / "docs" / "architecture" / "AGENTIC_ARCHITECTURE.md").read_text(encoding="utf-8")
    assert "ratelimit" in doc.lower()
    assert "average" in doc.lower()
    assert "burst" in doc.lower()
