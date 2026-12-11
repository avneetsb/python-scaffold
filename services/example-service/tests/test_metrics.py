"""Prometheus exposition + middleware recording (scaffold-c1m, unit tests).

Runs against the in-memory SQLite fixture from conftest — no live stack.
"""

from __future__ import annotations

from typing import Any


def test_metrics_endpoint_serves_exposition(client: Any) -> None:
    resp = client.get("/metrics")
    assert resp.status_code == 200
    assert "text/plain" in resp.headers.get("content-type", "")
    assert "example_service_info" in resp.text


def test_requests_recorded_with_route_template(client: Any) -> None:
    client.get("/health")
    body = client.get("/metrics").text
    assert 'route="/health"' in body
    assert "http_request_duration_seconds_count" in body


def test_scrape_endpoint_not_counted(client: Any) -> None:
    client.get("/metrics")
    body = client.get("/metrics").text
    assert 'route="/metrics"' not in body


def test_domain_metrics_samples_route_not_shadowed(client: Any) -> None:
    # The domain API owns /metrics/samples; the exposition route must not
    # shadow it once both are registered.
    resp = client.get("/metrics/samples")
    assert resp.status_code == 200



def test_unmatched_paths_use_sentinel_label(client: Any) -> None:
    # Bounded cardinality (ADR-0002): raw 404 paths must never become
    # label values — scanners would grow the series set without bound.
    client.get("/no-such-route-xyz")
    body = client.get("/metrics").text
    assert 'route="unmatched"' in body
    assert "/no-such-route-xyz" not in body
