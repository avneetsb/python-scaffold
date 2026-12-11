"""Versioned prompt registry: prompts as files, content hash per step (scaffold-ogp.4.2.3).

Prompts live at ``<root>/<name>/v<N>.md``. Versions are ordered numerically, so v10 follows
v2. Every loaded prompt carries the SHA-256 of its exact bytes and a ``ref`` string
(``name/vN@hash12``) that a workflow step records, so its output can be traced to the
prompt text that produced it. Template variables are ``{{name}}`` placeholders, validated
strictly on render: a missing or an unexpected variable is an error.
"""

from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass
from pathlib import Path

_PLACEHOLDER = re.compile(r"\{\{\s*([A-Za-z_][A-Za-z0-9_]*)\s*\}\}")
_VERSION_FILE = re.compile(r"^v(\d+)\.md$")


class PromptNotFoundError(LookupError):
    """Raised when a prompt name or version does not exist under the registry root."""


class PromptVariableError(ValueError):
    """Raised when rendered variables do not match the template's placeholders."""


@dataclass(frozen=True)
class Prompt:
    name: str
    version: int
    text: str
    sha256: str

    @property
    def ref(self) -> str:
        return f"{self.name}/v{self.version}@{self.sha256[:12]}"

    def variables(self) -> frozenset[str]:
        return frozenset(_PLACEHOLDER.findall(self.text))

    def render(self, **values: str) -> str:
        declared = self.variables()
        given = set(values)
        missing = declared - given
        unexpected = given - declared
        if missing:
            raise PromptVariableError(f"{self.ref}: missing variables {sorted(missing)}")
        if unexpected:
            raise PromptVariableError(f"{self.ref}: unexpected variables {sorted(unexpected)}")
        return _PLACEHOLDER.sub(lambda match: values[match.group(1)], self.text)


class PromptRegistry:
    def __init__(self, root: Path) -> None:
        self._root = Path(root)

    def versions(self, name: str) -> list[int]:
        directory = self._root / name
        if not directory.is_dir():
            return []
        found: list[int] = []
        for entry in directory.iterdir():
            match = _VERSION_FILE.match(entry.name)
            if match and entry.is_file():
                found.append(int(match.group(1)))
        return sorted(found)

    def load(self, name: str, version: int | None = None) -> Prompt:
        available = self.versions(name)
        if not available:
            raise PromptNotFoundError(f"no prompt named '{name}' under {self._root}")
        chosen = available[-1] if version is None else version
        if chosen not in available:
            raise PromptNotFoundError(f"prompt '{name}' has no version v{chosen}")
        raw = (self._root / name / f"v{chosen}.md").read_bytes()
        return Prompt(
            name=name,
            version=chosen,
            text=raw.decode("utf-8"),
            sha256=hashlib.sha256(raw).hexdigest(),
        )
