"""Production profile: the TLS configuration is complete and well formed (scaffold-ogp.9.1.2).

Live certificate issuance needs a real domain and DNS (class X, operator-provided). These tests
check the configuration only; issuance is recorded UNVERIFIED on the bead until H1 supplies DOMAIN.
"""

from __future__ import annotations

from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]


def _yaml(rel: str) -> dict:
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


APP_SERVICES = ("example-service", "ml-service", "workflow-service", "example-worker")
# Container-side writable mount point (not a host temp file).
CONTAINER_TMPFS = "/tmp"  # noqa: S108


def test_prod_compose_harden_app_containers_are_least_privilege() -> None:
    prod = _yaml("docker-compose.prod.yml")
    for name in APP_SERVICES:
        svc = prod["services"][name]
        assert svc.get("read_only") is True, f"{name}: read_only root filesystem"
        assert svc.get("cap_drop") == ["ALL"], f"{name}: cap_drop ALL"
        assert "no-new-privileges:true" in svc.get("security_opt", []), f"{name}: no-new-privileges"


def test_prod_compose_harden_app_containers_have_writable_tmpfs() -> None:
    prod = _yaml("docker-compose.prod.yml")
    for name in APP_SERVICES:
        tmpfs = prod["services"][name].get("tmpfs", [])
        assert any(str(entry).startswith(CONTAINER_TMPFS) for entry in tmpfs), f"{name}: /tmp tmpfs"


def test_prod_compose_ratelimit_middleware_is_defined_and_attached() -> None:
    prod = _yaml("docker-compose.prod.yml")
    labels = [str(x) for x in prod["services"]["example-service"].get("labels", [])]
    assert any("middlewares.ratelimit.ratelimit.average=" in label for label in labels)
    assert any("middlewares.ratelimit.ratelimit.burst=" in label for label in labels)
    assert any("routers.example.middlewares=ratelimit" in label for label in labels)


def test_prod_compose_ratelimit_caps_are_documented_against_budget() -> None:
    doc = (ROOT / "docs" / "architecture" / "AGENTIC_ARCHITECTURE.md").read_text(encoding="utf-8")
    assert "ratelimit" in doc.lower()
    assert "average" in doc.lower() and "burst" in doc.lower()
