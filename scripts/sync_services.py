"""Derive per-service registrations from services/ in one place (scaffold-7xi.10.2).

Each service is a directory under ``services/`` with one package under ``src/``. The import-linter
root packages and the service contracts in ``pyproject.toml`` are derived from that layout, so a
service created by hand cannot drift from them. ``--write`` regenerates the block; ``--check``
fails when the committed block differs, and is what the battery runs.

Independence and forbidden contracts are emitted only when they are meaningful: the independence
contract needs at least two services, and the forbidden list is omitted with none, so import-linter
never receives an empty module list.
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BLOCK_START = "# BEGIN sync_services (generated; do not edit)"
BLOCK_END = "# END sync_services"
LIB_PACKAGES = (
    "scaffold_agent",
    "scaffold_cache",
    "scaffold_config",
    "scaffold_core",
    "scaffold_db",
    "scaffold_http",
    "scaffold_logging",
    "scaffold_queue",
    "scaffold_service",
)


def derive_services(root: Path) -> list[str]:
    """Return the sorted import package name of every service under services/."""
    names: list[str] = []
    for service_dir in sorted(p for p in (root / "services").iterdir() if p.is_dir()):
        src = service_dir / "src"
        packages = sorted(p.name for p in src.iterdir() if p.is_dir()) if src.is_dir() else []
        if len(packages) != 1:
            raise ValueError(f"{service_dir.name}: expected one package under src/, got {packages}")
        names.append(packages[0])
    return names


def render_block(services: list[str]) -> str:
    """Render the generated import-linter block for the given service packages."""
    lines = [BLOCK_START]
    roots = [*LIB_PACKAGES, *services]
    lines.append("root_packages = [")
    lines.extend(f'    "{name}",' for name in roots)
    lines.append("]")
    lines.append("")
    lines.append("[[tool.importlinter.contracts]]")
    lines.append('name = "Shared libs never import services"')
    lines.append('type = "forbidden"')
    lines.append("source_modules = [")
    lines.extend(f'    "{name}",' for name in LIB_PACKAGES)
    lines.append("]")
    if services:
        lines.append("forbidden_modules = [")
        lines.extend(f'    "{name}",' for name in services)
        lines.append("]")
    if len(services) >= 2:
        lines.append("")
        lines.append("[[tool.importlinter.contracts]]")
        lines.append('name = "Services are independent of each other"')
        lines.append('type = "independence"')
        lines.append("modules = [")
        lines.extend(f'    "{name}",' for name in services)
        lines.append("]")
    lines.append(BLOCK_END)
    return "\n".join(lines) + "\n"


def committed_block(pyproject: str) -> str | None:
    match = re.search(
        re.escape(BLOCK_START) + r".*?" + re.escape(BLOCK_END) + r"\n?", pyproject, re.S
    )
    return match.group(0) if match else None


def check(root: Path) -> list[str]:
    """Return drift messages; an empty list means the committed block is current."""
    expected = render_block(derive_services(root))
    pyproject = (root / "pyproject.toml").read_text()
    current = committed_block(pyproject)
    if current is None:
        return ["pyproject.toml has no sync_services block (run --write)"]
    if current != expected:
        return ["pyproject.toml sync_services block is stale (run --write)"]
    return []


def write(root: Path) -> None:
    """Replace the generated block in pyproject.toml with the derived one."""
    expected = render_block(derive_services(root))
    path = root / "pyproject.toml"
    pyproject = path.read_text()
    current = committed_block(pyproject)
    if current is None:
        raise SystemExit(
            "pyproject.toml has no sync_services block to replace; add the markers first"
        )
    path.write_text(pyproject.replace(current, expected))


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--check", action="store_true", help="fail on drift")
    mode.add_argument("--write", action="store_true", help="regenerate the block")
    args = parser.parse_args(argv)
    if args.write:
        write(ROOT)
        print("sync_services: wrote pyproject.toml block")
        return 0
    problems = check(ROOT)
    for problem in problems:
        print(f"FAIL {problem}", file=sys.stderr)
    if problems:
        return 1
    print("sync_services ok")
    return 0


if __name__ == "__main__":
    sys.exit(main())
