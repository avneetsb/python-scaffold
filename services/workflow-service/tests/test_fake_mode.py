"""LLM_MODE=fake registers the reference workflow with deterministic deps (scaffold-qp3)."""

from __future__ import annotations

import pytest

from workflow_service.worker import registry


def test_fake_mode_registers_the_reference_workflow(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("LLM_MODE", "fake")
    assert "research-and-summarize" in registry()


def test_unset_mode_registers_nothing(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("LLM_MODE", raising=False)
    assert registry() == {}
