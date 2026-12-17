"""Derive per-service registrations from services/ in one place (scaffold-7xi.10.2).

Each service is a directory under ``services/`` with one package under ``src/``. This
script is the single source of truth for four registrations, all derived from the
directory layout so a service created by hand cannot drift from them:

1. the import-linter root packages and contracts in ``pyproject.toml``;
2. the ``.coverage-baseline.json`` entry set — stubs for newly discovered packages,
   pruned entries for packages that no longer exist. Real numbers stay the job of
   ``scripts/coverage_baseline.py``, which is the only writer of measurements;
3. one Prometheus file_sd target file per service under
   ``infra/prometheus/targets/``, consumed by the ``scaffold-services`` job in
   ``infra/prometheus/prometheus.yml`` (target convention: service DNS name on the
   app port 8000 declared by ``templates/service/compose.yml.tmpl``);
4. the typed-client list — the services with a committed ``openapi.json`` — exposed
   through ``--print-clients`` for ``scripts/gen_api.sh`` and consumed directly by
   ``scripts/gen_api_docs.py``.

``--write`` regenerates every artifact; ``--check`` fails when any committed artifact
differs, and is what the battery and CI run. Independence and forbidden contracts are
emitted only when they are meaningful: the independence contract needs at least two
services, and the forbidden list is omitted with none, so import-linter never receives
an empty module list.
"""

from __future__ import annotations

import argparse
import json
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
# The app port every generated service listens on: templates/service/compose.yml.tmpl
# sets traefik loadbalancer.server.port=8000 and healthchecks localhost:8000.
APP_PORT = 8000
BASELINE = ".coverage-baseline.json"
TARGETS_DIR = Path("infra") / "prometheus" / "targets"
STUB = {"missing": 0, "percent": 0.0, "statements": 0}


def derive_service_dirs(root: Path) -> list[tuple[str, str]]:
    """Return ``(directory name, package name)`` for every service, sorted by directory."""
    pairs: list[tuple[str, str]] = []
    services_dir = root / "services"
    if not services_dir.is_dir():
        return pairs
    for service_dir in sorted(p for p in services_dir.iterdir() if p.is_dir()):
        src = service_dir / "src"
        packages = sorted(p.name for p in src.iterdir() if p.is_dir()) if src.is_dir() else []
        if len(packages) != 1:
            raise ValueError(f"{service_dir.name}: expected one package under src/, got {packages}")
        pairs.append((service_dir.name, packages[0]))
    return pairs


def derive_services(root: Path) -> list[str]:
    """Return the sorted import package name of every service under services/."""
    return [package for _dirname, package in derive_service_dirs(root)]


def derive_packages(root: Path) -> list[str]:
    """Every package under ``libs/`` and ``services/`` with an ``__init__.py``.

    Discovery matches ``scripts/coverage_baseline.py`` so the baseline entry set and
    the ratchet measure the same packages.
    """
    names: list[str] = []
    for base in ("libs", "services"):
        base_dir = root / base
        if not base_dir.is_dir():
            continue
        for pkg_dir in sorted(base_dir.iterdir()):
            src = pkg_dir / "src"
            if not src.is_dir():
                continue
            names += [
                module.name
                for module in sorted(src.iterdir())
                if module.is_dir() and (module / "__init__.py").exists()
            ]
    return names


def derive_clients(root: Path) -> list[str]:
    """Service directories with a committed OpenAPI snapshot — the typed-client list.

    ``scripts/gen_api.sh`` and ``scripts/gen_api_docs.py`` consume this list; a
    service joins it the moment its ``openapi.json`` is committed, and drops out if
    the snapshot is removed.
    """
    services_dir = root / "services"
    if not services_dir.is_dir():
        return []
    return sorted(
        p.name for p in services_dir.iterdir() if p.is_dir() and (p / "openapi.json").is_file()
    )


def render_block(services: list[str]) -> str:
    """Render the generated import-linter block for the given service packages."""
    lines = [BLOCK_START]
    if not services:
        # import-linter counts forbidden modules outside root_packages as external and
        # requires this opt-in; the __no_services__ sentinel is exactly such a module.
        lines.append("include_external_packages = true")
        lines.append("")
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
    # import-linter rejects an empty forbidden list ("No contracts found" otherwise);
    # the sentinel keeps the contract valid and vacuously satisfied until a service
    # exists again, where real module names replace it (scaffold-7xi.9.7).
    lines.append("forbidden_modules = [")
    lines.extend(f'    "{name}",' for name in services or ["__no_services__"])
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


def _baseline_expected(root: Path) -> dict[str, dict[str, object]]:
    current = _load_baseline(root)
    return {name: current.get(name, dict(STUB)) for name in sorted(derive_packages(root))}


def _load_baseline(root: Path) -> dict[str, dict[str, object]]:
    path = root / BASELINE
    if not path.is_file():
        return {}
    loaded: dict[str, dict[str, object]] = json.loads(path.read_text())
    return loaded


def _baseline_text(entries: dict[str, dict[str, object]]) -> str:
    # Same serialization as scripts/coverage_baseline.py so the two writers agree.
    return json.dumps(entries, indent=2, sort_keys=True) + "\n"


def baseline_drift(root: Path) -> list[str]:
    """Return drift messages for the baseline entry set; empty means it is current."""
    packages = set(derive_packages(root))
    current = _load_baseline(root)
    problems = [
        f"{BASELINE}: stale entry '{name}' (package no longer discovered)"
        for name in sorted(set(current) - packages)
    ]
    problems += [
        f"{BASELINE}: no entry for '{name}' (run --write; then "
        "scripts/coverage_baseline.py for real numbers)"
        for name in sorted(packages - set(current))
    ]
    path = root / BASELINE
    current_text = path.read_text() if path.is_file() else ""
    if current_text != _baseline_text(_baseline_expected(root)):
        problems.append(f"{BASELINE}: content drift (run --write)")
    return problems


def write_baseline(root: Path) -> None:
    """Sync the baseline entry set: prune removed packages, stub new ones, keep values."""
    path = root / BASELINE
    text = _baseline_text(_baseline_expected(root))
    if not path.is_file() or path.read_text() != text:
        path.write_text(text)


def render_target(dirname: str, package: str) -> str:
    """Render one file_sd target group: the service DNS name on the app port.

    Serialization is prettier-canonical for this fixed shape (expanded labels
    object, single-line targets array) so the generated files pass
    ``pnpm format:check`` and the pre-commit hook without a rewrite step.
    """
    return (
        "[\n"
        "  {\n"
        '    "labels": {\n'
        f'      "package": "{package}",\n'
        f'      "service": "{dirname}"\n'
        "    },\n"
        f'    "targets": ["{dirname}:{APP_PORT}"]\n'
        "  }\n"
        "]\n"
    )


def targets_drift(root: Path) -> list[str]:
    """Return drift messages for infra/prometheus/targets/; empty means it is current."""
    problems: list[str] = []
    targets = root / TARGETS_DIR
    expected_names = {f"{dirname}.json" for dirname, _ in derive_service_dirs(root)}
    if targets.is_dir():
        problems += [
            f"{TARGETS_DIR}: orphan '{path.name}' (no such service directory)"
            for path in sorted(targets.glob("*.json"))
            if path.name not in expected_names
        ]
    elif expected_names:
        problems.append(f"{TARGETS_DIR}/: missing directory (run --write)")
    for dirname, package in derive_service_dirs(root):
        path = targets / f"{dirname}.json"
        current = path.read_text() if path.is_file() else ""
        if current != render_target(dirname, package):
            problems.append(f"{path.relative_to(root)}: missing or stale (run --write)")
    return problems


def write_targets(root: Path) -> None:
    """Write one file_sd target file per service and drop orphaned ones."""
    targets = root / TARGETS_DIR
    targets.mkdir(parents=True, exist_ok=True)
    keep = {f"{dirname}.json" for dirname, _ in derive_service_dirs(root)}
    for path in sorted(targets.glob("*.json")):
        if path.name not in keep:
            path.unlink()
    for dirname, package in derive_service_dirs(root):
        (targets / f"{dirname}.json").write_text(render_target(dirname, package))


def check(root: Path) -> list[str]:
    """Return drift messages across every committed artifact; empty means current."""
    problems: list[str] = []
    expected = render_block(derive_services(root))
    pyproject = (root / "pyproject.toml").read_text()
    current = committed_block(pyproject)
    if current is None:
        problems.append("pyproject.toml has no sync_services block (run --write)")
    elif current != expected:
        problems.append("pyproject.toml sync_services block is stale (run --write)")
    problems += baseline_drift(root)
    problems += targets_drift(root)
    return problems


def write(root: Path) -> None:
    """Regenerate every derived artifact: the pyproject block, the baseline, the targets."""
    expected = render_block(derive_services(root))
    path = root / "pyproject.toml"
    pyproject = path.read_text()
    current = committed_block(pyproject)
    if current is None:
        raise SystemExit(
            "pyproject.toml has no sync_services block to replace; add the markers first"
        )
    path.write_text(pyproject.replace(current, expected))
    write_baseline(root)
    write_targets(root)


def main(argv: list[str] | None = None) -> int:
    doc_lines = (__doc__ or "sync services").splitlines()
    parser = argparse.ArgumentParser(description=doc_lines[0])
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--check", action="store_true", help="fail on drift")
    mode.add_argument("--write", action="store_true", help="regenerate every artifact")
    mode.add_argument(
        "--print-clients", action="store_true", help="print the typed-client list, one per line"
    )
    args = parser.parse_args(argv)
    if args.print_clients:
        for name in derive_clients(ROOT):
            print(name)
        return 0
    if args.write:
        write(ROOT)
        print("sync_services: wrote pyproject block, baseline entries and file_sd targets")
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
