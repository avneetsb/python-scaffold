"""Versioned prompt registry: prompts as files, content hash per step (scaffold-ogp.4.2.3).

Prompts live at ``<root>/<name>/v<N>.md``. Every load records a content hash, so a workflow
step can state exactly which prompt text produced its output. Template variables are
validated strictly: a render fails on a missing or an unexpected variable.
"""

from __future__ import annotations

import hashlib
from pathlib import Path

import pytest
from scaffold_agent.prompts import PromptNotFoundError, PromptRegistry, PromptVariableError


def _write(root: Path, name: str, version: str, text: str) -> Path:
    directory = root / name
    directory.mkdir(parents=True, exist_ok=True)
    path = directory / f"{version}.md"
    path.write_text(text, encoding="utf-8")
    return path


def test_prompts_loads_the_highest_version_in_numeric_order(tmp_path: Path) -> None:
    _write(tmp_path, "summarise", "v2", "second")
    _write(tmp_path, "summarise", "v10", "tenth")
    _write(tmp_path, "summarise", "v1", "first")
    registry = PromptRegistry(tmp_path)

    prompt = registry.load("summarise")
    assert prompt.version == 10
    assert prompt.text == "tenth"


def test_prompts_loads_an_explicit_version(tmp_path: Path) -> None:
    _write(tmp_path, "summarise", "v1", "first")
    _write(tmp_path, "summarise", "v2", "second")
    registry = PromptRegistry(tmp_path)

    assert registry.load("summarise", version=1).text == "first"


def test_prompts_hash_is_the_sha256_of_the_file_and_is_recorded_in_the_ref(tmp_path: Path) -> None:
    body = "Summarise {{topic}}."
    _write(tmp_path, "summarise", "v1", body)
    prompt = PromptRegistry(tmp_path).load("summarise")

    expected = hashlib.sha256(body.encode("utf-8")).hexdigest()
    assert prompt.sha256 == expected
    assert prompt.ref == f"summarise/v1@{expected[:12]}"


def test_prompts_hash_changes_when_the_content_changes(tmp_path: Path) -> None:
    path = _write(tmp_path, "summarise", "v1", "before")
    before = PromptRegistry(tmp_path).load("summarise").sha256
    path.write_text("after", encoding="utf-8")
    after = PromptRegistry(tmp_path).load("summarise").sha256
    assert before != after


def test_prompts_render_substitutes_declared_variables(tmp_path: Path) -> None:
    _write(tmp_path, "greet", "v1", "Hello {{ name }}, topic: {{topic}}.")
    prompt = PromptRegistry(tmp_path).load("greet")

    assert prompt.variables() == frozenset({"name", "topic"})
    assert prompt.render(name="Ada", topic="maths") == "Hello Ada, topic: maths."


def test_prompts_render_refuses_a_missing_variable(tmp_path: Path) -> None:
    _write(tmp_path, "greet", "v1", "Hello {{name}}, topic: {{topic}}.")
    prompt = PromptRegistry(tmp_path).load("greet")
    with pytest.raises(PromptVariableError, match="missing"):
        prompt.render(name="Ada")


def test_prompts_render_refuses_an_unexpected_variable(tmp_path: Path) -> None:
    _write(tmp_path, "greet", "v1", "Hello {{name}}.")
    prompt = PromptRegistry(tmp_path).load("greet")
    with pytest.raises(PromptVariableError, match="unexpected"):
        prompt.render(name="Ada", extra="oops")


def test_prompts_missing_prompt_raises_not_found(tmp_path: Path) -> None:
    with pytest.raises(PromptNotFoundError, match="nope"):
        PromptRegistry(tmp_path).load("nope")
    _write(tmp_path, "greet", "v1", "hi")
    with pytest.raises(PromptNotFoundError):
        PromptRegistry(tmp_path).load("greet", version=7)


def test_prompts_ignores_files_that_do_not_match_the_version_pattern(tmp_path: Path) -> None:
    _write(tmp_path, "greet", "v1", "real")
    _write(tmp_path, "greet", "notes", "scratch")
    _write(tmp_path, "greet", "v2.txt", "wrong extension")
    prompt = PromptRegistry(tmp_path).load("greet")
    assert prompt.version == 1
    assert prompt.text == "real"
