"""Process memory metrics reach the wire on a live canary stack (scaffold-7xi.5.4).

Scrapes the canary service's ``/metrics`` through Traefik while the compose smoke
stack is up and asserts prometheus_client's default process collector is exposed:
``process_resident_memory_bytes`` must be present with a positive value. The
scrape travels the same path Grafana and the alerts use, so a dropped process
collector or a stripped metrics route fails here instead of in production.

Gated by ``RUN_INTEGRATION=1`` (needs the live stack); host and service follow the
``LOAD_HOST`` / ``LOAD_SERVICE`` convention of ``scripts/load-test.sh``. The host
scheme is validated at import so the scrape can never reach a ``file:`` or custom
scheme URL.
"""

from __future__ import annotations

import os
import re
import urllib.parse

import httpx
import pytest

HOST = os.environ.get("LOAD_HOST", "http://localhost")
SERVICE = os.environ.get("LOAD_SERVICE", "canary-svc")
RSS_LINE = re.compile(
    r"^process_resident_memory_bytes(?:\{[^}]*\})?\s+([0-9.eE+-]+)$", re.MULTILINE
)

if urllib.parse.urlparse(HOST).scheme not in ("http", "https"):
    raise SystemExit(f"LOAD_HOST must be an http(s) URL, got {HOST!r}")

pytestmark = pytest.mark.skipif(
    os.environ.get("RUN_INTEGRATION") != "1",
    reason="needs the live compose stack (RUN_INTEGRATION=1)",
)


def test_metrics_expose_process_resident_memory() -> None:
    response = httpx.get(f"{HOST}/{SERVICE}/metrics", timeout=10)
    assert response.status_code == 200
    body = response.text

    match = RSS_LINE.search(body)
    assert match is not None, "process_resident_memory_bytes missing from /metrics"
    assert float(match.group(1)) > 0, "process RSS reported as zero"
