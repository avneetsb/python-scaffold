"""Local stack runs workflow-service in fake LLM mode (scaffold-ogp.5.3.2)."""

from __future__ import annotations

from pathlib import Path

import yaml

COMPOSE = Path(__file__).resolve().parents[1] / "services" / "workflow-service" / "compose.yml"


def test_workflow_service_api_is_in_fake_llm_mode() -> None:
    services = yaml.safe_load(COMPOSE.read_text(encoding="utf-8"))["services"]
    assert services["workflow-service"]["environment"]["LLM_MODE"] == "fake"


def test_workflow_worker_is_in_fake_llm_mode() -> None:
    services = yaml.safe_load(COMPOSE.read_text(encoding="utf-8"))["services"]
    assert services["workflow-worker"]["environment"]["LLM_MODE"] == "fake"
