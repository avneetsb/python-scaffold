"""Compose services carry memory limits taken from the measured baseline (scaffold-7xi.6.1).

Limits come from docs/perf/memory-baseline.md ("Proposed limits"): per-service infra values and
192 MiB for generated-service containers. Checked surfaces: the root dev stack (exact baseline
values), the CI override merged over it, the prod profile, every rendered service fragment and
the service template rendered to a canary fragment. A service without
``deploy.resources.limits.memory`` fails this test.
"""

from __future__ import annotations

import re
from pathlib import Path
from typing import Any

import yaml

ROOT = Path(__file__).resolve().parents[1]
MEMORY = re.compile(r"^\d+(M|G)$")

# docs/perf/memory-baseline.md, "Proposed limits". ui-app is the static nginx shell and takes
# the generated-service envelope until the P8 harvest measures it.
BASE_EXPECTED = {
    "traefik": "352M",
    "postgres": "256M",
    "redis": "128M",
    "nats": "64M",
    "openbao": "256M",
    "loki": "320M",
    "grafana": "1024M",
    "prometheus": "288M",
    "ui-app": "192M",
}
GENERATED_SERVICE_LIMIT = "192M"


def _load(path: Path) -> dict[str, Any]:
    # Compose's !reset tag is not plain YAML; strip it (overridden values are asserted elsewhere).
    loaded = yaml.safe_load(path.read_text(encoding="utf-8").replace("!reset", ""))
    assert isinstance(loaded, dict)
    return loaded


def _limit(service: dict[str, Any]) -> str | None:
    deploy = service.get("deploy") or {}
    resources = deploy.get("resources") or {}
    limits = resources.get("limits") or {}
    memory = limits.get("memory")
    return str(memory) if memory is not None else None


def _assert_limited(services: dict[str, Any], expected: dict[str, str] | None) -> None:
    missing = [name for name, cfg in services.items() if not MEMORY.match(_limit(cfg) or "")]
    assert missing == [], f"services without a memory limit: {missing}"
    for name, want in (expected or {}).items():
        got = _limit(services[name])
        assert got == want, f"{name}: limit {got} != baseline {want}"


def test_root_compose_services_match_baseline() -> None:
    _assert_limited(_load(ROOT / "docker-compose.yml")["services"], BASE_EXPECTED)


def test_ci_override_merge_keeps_limits() -> None:
    base = _load(ROOT / "docker-compose.yml")["services"]
    override = _load(ROOT / "docker-compose.ci.yml")["services"]
    merged = {name: {**base.get(name, {}), **cfg} for name, cfg in override.items()}
    _assert_limited({**base, **merged}, None)


def test_prod_compose_services_are_limited() -> None:
    _assert_limited(_load(ROOT / "docker-compose.prod.yml")["services"], None)


def test_rendered_service_fragments_carry_generated_envelope() -> None:
    fragments = sorted((ROOT / "services").glob("*/compose.yml"))
    # The P8 harvest removes the sample services; an empty fragment set is then legal
    # because the template canary renders the only generated service in a temp tree.
    for fragment in fragments:
        services = _load(fragment)["services"]
        _assert_limited(services, {name: GENERATED_SERVICE_LIMIT for name in services})


def test_service_template_renders_with_generated_envelope(tmp_path: Path) -> None:
    template = (ROOT / "templates/service/compose.yml.tmpl").read_text(encoding="utf-8")
    rendered = template.replace("{{service}}", "canary-service").replace(
        "{{pkg}}", "canary_service"
    )
    fragment = tmp_path / "compose.yml"
    fragment.write_text(rendered, encoding="utf-8")
    services = _load(fragment)["services"]
    _assert_limited(services, {"canary-service": GENERATED_SERVICE_LIMIT})
