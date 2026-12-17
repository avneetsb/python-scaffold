"""Alert provisioning contract (scaffold-7xi.5.7, ADR-0018 option A).

The Grafana provisioning files under ``infra/grafana/provisioning/alerting``
must parse, define the webhook contact point the policies route to, and
reference every alert name in ``infra/prometheus/rules.yml``, so a rule cannot
land without a delivery path. The live notification step stays open behind
human gate H-alert: the contact-point secret is owner-supplied (OpenBao or env
per ADR-0009), and the shipped URL is an RFC 2606 ``.invalid`` placeholder that
never resolves.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

import yaml

ROOT = Path(__file__).resolve().parents[1]
RULES = ROOT / "infra" / "prometheus" / "rules.yml"
COMPOSE = ROOT / "docker-compose.yml"
ALERTING_DIR = ROOT / "infra" / "grafana" / "provisioning" / "alerting"
CONTACT_POINTS = ALERTING_DIR / "contact-points.yaml"
POLICIES = ALERTING_DIR / "notification-policies.yaml"


def _load(path: Path) -> dict[str, Any]:
    data = yaml.safe_load(path.read_text(encoding="utf-8"))
    assert isinstance(data, dict), f"{path.name}: expected a YAML mapping, got {type(data)}"
    return data


def _rule_names() -> set[str]:
    groups = _load(RULES).get("groups") or []
    # Recording rules compute series and never fire; the delivery-path contract
    # covers alert rules only.
    names = {
        rule["alert"] for group in groups for rule in group.get("rules") or [] if "alert" in rule
    }
    assert names, "rules.yml defines no alerts; the provisioning contract would be vacuous"
    return names


def _strings(node: Any) -> list[str]:
    """Every string scalar in a parsed YAML tree, in document order."""
    if isinstance(node, str):
        return [node]
    if isinstance(node, dict):
        return [s for value in node.values() for s in _strings(value)]
    if isinstance(node, list):
        return [s for item in node for s in _strings(item)]
    return []


def test_contact_points_parse_and_define_placeholder_webhook() -> None:
    data = _load(CONTACT_POINTS)
    assert data.get("apiVersion") == 1, "contact points must use provisioning apiVersion 1"
    points = data.get("contactPoints")
    assert isinstance(points, list), "no contact points provisioned"
    assert points
    receivers = points[0].get("receivers")
    assert isinstance(receivers, list), "contact point has no receivers"
    assert receivers
    receiver = receivers[0]
    assert receiver.get("type") == "webhook", "the scaffold contact point is a webhook"
    url = receiver.get("settings", {}).get("url", "")
    assert url.startswith(("http://", "https://")), "webhook url must be an http(s) URL"
    # RFC 2606 reserves .invalid: it never resolves, so alerts cannot leave the
    # machine until the owner supplies the real secret (human gate H-alert).
    assert ".invalid" in url, (
        "the shipped webhook url must stay an .invalid placeholder until the "
        "owner-supplied secret exists in OpenBao (H-alert); got " + url
    )


def test_policies_route_to_a_provisioned_contact_point() -> None:
    policies_doc = _load(POLICIES)
    assert policies_doc.get("apiVersion") == 1, "policies must use provisioning apiVersion 1"
    policies = policies_doc.get("policies")
    assert isinstance(policies, list), "no notification policies provisioned"
    assert policies
    contact_names = {
        point["name"] for point in _load(CONTACT_POINTS).get("contactPoints", []) if "name" in point
    }
    for policy in policies:
        used = [policy.get("receiver")] + [
            route.get("receiver") for route in policy.get("routes") or []
        ]
        for name in used:
            assert name in contact_names, (
                f"policy receiver {name!r} is not a provisioned contact point"
            )


def test_policies_reference_every_rule_name() -> None:
    haystack = "\n".join(_strings(_load(POLICIES)))
    missing = sorted(name for name in _rule_names() if name not in haystack)
    assert not missing, (
        "alert rules without a provisioned delivery path: "
        + ", ".join(missing)
        + " — add a route to infra/grafana/provisioning/alerting/notification-policies.yaml"
    )


def test_compose_mounts_the_provisioning_tree() -> None:
    compose = COMPOSE.read_text(encoding="utf-8")
    assert "./infra/grafana/provisioning:/etc/grafana/provisioning" in compose, (
        "docker-compose.yml must mount infra/grafana/provisioning into Grafana, "
        "otherwise the alerting files are never provisioned"
    )
