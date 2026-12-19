#!/usr/bin/env python3
"""Create a scaffold service from templates/service and register it in the uv workspace.

Usage: ``python3 scripts/new_service.py <name> [--no-lock]`` (or ``make new-service name=<name>``).

Rendering replaces ``{{service}}`` with the service name, ``{{pkg}}`` with its Python
package name (hyphens become underscores), and the ``__pkg__`` directory with that
package. The ``.tmpl`` suffix is dropped. Registration adds the service to the root
dev dependency group and to ``[tool.uv.sources]``, then runs ``uv lock`` unless
``--no-lock`` is given.
"""

from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
from collections.abc import Sequence
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
TEMPLATE_DIR = REPO_ROOT / "templates" / "service"
_NAME = re.compile(r"^[a-z][a-z0-9-]{1,40}$")


def _render_text(text: str, name: str, pkg: str) -> str:
    return text.replace("{{service}}", name).replace("{{pkg}}", pkg)


def _render_tree(out: Path, name: str, pkg: str) -> None:
    for src in sorted(TEMPLATE_DIR.rglob("*")):
        if not src.is_file():
            continue
        rel = src.relative_to(TEMPLATE_DIR).as_posix().replace("__pkg__", pkg)
        if rel.startswith("features/"):
            continue  # feature fragments render only when their flag is passed
        if rel.endswith(".tmpl"):
            rel = rel[: -len(".tmpl")]
        dest = out / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(_render_text(src.read_text(), name, pkg))


def _render_features(out: Path, name: str, pkg: str, features: Sequence[str]) -> None:
    """Render the selected ``features/<feature>/`` fragment trees into the service."""
    unknown = [flag for flag in features if flag not in FEATURES]
    if unknown:
        raise ValueError(f"unknown feature flags: {unknown}; expected any of {FEATURES}")
    for feature in dict.fromkeys(features):
        src_dir = TEMPLATE_DIR / "features" / feature
        if not src_dir.is_dir():
            raise FileNotFoundError(f"no template fragments for feature {feature!r}")
        for src in sorted(src_dir.rglob("*")):
            if not src.is_file():
                continue
            rel = src.relative_to(src_dir).as_posix().replace("__pkg__", pkg)
            if rel == "compose.additions.yml.tmpl":
                continue  # merged into compose.yml below, never a standalone file
            dest_rel = rel[: -len(".tmpl")] if rel.endswith(".tmpl") else rel
            dest = out / dest_rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(_render_text(src.read_text(), name, pkg))
    _append_compose_additions(out, name, pkg, features)


def _append_compose_additions(out: Path, name: str, pkg: str, features: Sequence[str]) -> None:
    """Append per-feature compose service blocks inside the generated compose mapping."""
    additions: list[str] = []
    for feature in dict.fromkeys(features):
        fragment = TEMPLATE_DIR / "features" / feature / "compose.additions.yml.tmpl"
        if fragment.is_file():
            additions.append(_render_text(fragment.read_text(), name, pkg))
    if not additions:
        return
    compose = out / "compose.yml"
    text = compose.read_text()
    if not text.endswith("\n"):
        text += "\n"
    compose.write_text(text + "\n" + "".join(additions))


def _register(root: Path, name: str) -> None:
    path = root / "pyproject.toml"
    lines = path.read_text().splitlines(keepends=True)
    # Dev group: insert the new member before the closing bracket of `dev = [`.
    in_dev = False
    for i, line in enumerate(lines):
        if line.strip().startswith("dev = ["):
            in_dev = True
        elif in_dev and line.strip() == "]":
            lines.insert(i, f'    "{name}",\n')
            break
    else:
        raise RuntimeError("root pyproject.toml has no dev dependency group")
    # Sources: append after the last entry of [tool.uv.sources].
    start = next(i for i, ln in enumerate(lines) if ln.strip() == "[tool.uv.sources]")
    end = start + 1
    while end < len(lines) and lines[end].strip() and not lines[end].lstrip().startswith("["):
        end += 1
    lines.insert(end, f"{name} = {{ workspace = true }}\n")
    path.write_text("".join(lines))


def _include_compose(root: Path, name: str) -> None:
    """Add services/<name>/compose.yml to the root compose `include:` list (idempotent)."""
    path = root / "docker-compose.yml"
    entry = f"  - services/{name}/compose.yml"
    text = path.read_text() if path.exists() else "name: scaffold\nservices: {}\n"
    if entry in text:
        return
    lines = text.splitlines(keepends=True)
    if any(ln.rstrip() == "include:" for ln in lines):
        at = next(i for i, ln in enumerate(lines) if ln.rstrip() == "include:") + 1
        lines.insert(at, entry + "\n")
    else:
        if lines and not lines[-1].endswith("\n"):
            lines.append("\n")
        lines.append("include:\n" + entry + "\n")
    path.write_text("".join(lines))


FEATURES = ("db", "cache", "queue", "worker", "agent")


def generate(
    name: str,
    *,
    root: Path = REPO_ROOT,
    lock: bool = True,
    features: Sequence[str] = (),
) -> Path:
    """Render the service into ``root/services/<name>`` and register it in the workspace."""
    if not _NAME.fullmatch(name):
        raise ValueError(f"service name must match {_NAME.pattern}, got {name!r}")
    pkg = name.replace("-", "_")
    out = root / "services" / name
    if out.exists():
        raise FileExistsError(f"{out} already exists")
    _render_tree(out, name, pkg)
    _render_features(out, name, pkg, features)
    _register(root, name)
    _include_compose(root, name)
    if root == REPO_ROOT:
        # Register the service in the derived import-linter block.
        subprocess.run(  # noqa: S603
            [sys.executable, str(root / "scripts" / "sync_services.py"), "--write"],
            cwd=root,
            check=True,
        )
    if lock:
        uv = shutil.which("uv")
        if uv is None:
            raise RuntimeError("uv not found on PATH; re-run with --no-lock and lock manually")
        # S603: fixed argv (resolved uv path + "lock"); no user-controlled input.
        subprocess.run([uv, "lock"], cwd=root, check=True)  # noqa: S603
    return out


def main(argv: list[str] | None = None) -> int:
    summary = (__doc__ or "create a service").splitlines()[0]
    parser = argparse.ArgumentParser(description=summary)
    parser.add_argument("name")
    parser.add_argument("--no-lock", action="store_true", help="skip uv lock")
    parser.add_argument(
        "--features",
        default="",
        help=f"comma-separated feature flags: {', '.join(FEATURES)}",
    )
    args = parser.parse_args(argv)
    flags = tuple(flag.strip() for flag in args.features.split(",") if flag.strip())
    if not _NAME.match(args.name):
        print(
            "usage: make new-service name=<service>  (lowercase letters, digits, hyphens)",
            file=sys.stderr,
        )
        return 2
    out = generate(args.name, lock=not args.no_lock, features=flags)
    print(f"created {out.relative_to(REPO_ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
