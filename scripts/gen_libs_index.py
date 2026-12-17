"""Generate docs/LIBS_INDEX.md and one API page per lib from __all__ and docstrings.

Shipped by scaffold-ogp.6.2.1 (index) and extended by scaffold-7xi.11.13 (pages).
Agents should reuse an existing helper before writing a new one. The index lists every lib's
purpose and public names, derived from the code, so it cannot drift silently; each lib also
gets a reference page under ``docs/libs/`` carrying every public symbol's signature and first
docstring line. ``--check`` rebuilds every artifact in memory and exits 1 when a committed
file differs or a page is orphaned, which is how the battery catches drift.
Run ``python3 scripts/gen_libs_index.py`` to regenerate after changing a lib's public surface.
"""

from __future__ import annotations

import ast
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LIBS = ROOT / "libs"
OUTPUT = ROOT / "docs" / "LIBS_INDEX.md"
PAGES_DIR = ROOT / "docs" / "libs"


def _find_ruff() -> str | None:
    """Prefer the workspace-pinned ruff so snippets match the repo's format gate."""
    venv_ruff = ROOT / ".venv" / "bin" / "ruff"
    if venv_ruff.exists():
        return str(venv_ruff)
    return shutil.which("ruff")


_RUFF = _find_ruff()


def _format_signature(signature: str) -> str:
    """Render one snippet through ruff so pages survive ``ruff format --check .``.

    ruff 0.17 checks ```python fences inside Markdown; the raw ast.unparse form
    (single-quoted literals, unwrapped long signatures) does not survive it.
    """
    if _RUFF is None:
        raise SystemExit("gen_libs_index.py needs ruff to format snippets; run `uv sync`")
    # S603: fixed argv with the resolved ruff binary; every argument is a literal.
    proc = subprocess.run(  # noqa: S603
        [_RUFF, "format", "--stdin-filename", "snippet.py", "-"],
        input=signature + "\n",
        capture_output=True,
        text=True,
        check=False,
        cwd=str(ROOT),
    )
    if proc.returncode != 0:
        raise SystemExit(f"ruff format failed on {signature!r}: {proc.stderr.strip()}")
    return proc.stdout.rstrip("\n")


def _package_init(lib: Path) -> Path | None:
    for candidate in sorted((lib / "src").glob("*/__init__.py")):
        return candidate
    return None


def _describe(lib: Path) -> tuple[str, str, list[str]]:
    init = _package_init(lib)
    if init is None:
        return lib.name, "", []
    tree = ast.parse(init.read_text())
    doc = (ast.get_docstring(tree) or "").strip().splitlines()
    names: list[str] = []
    for node in tree.body:
        declares_all = isinstance(node, ast.Assign) and any(
            isinstance(t, ast.Name) and t.id == "__all__" for t in node.targets
        )
        if (
            declares_all
            and isinstance(node, ast.Assign)
            and isinstance(node.value, (ast.List, ast.Tuple))
        ):
            names = [
                e.value
                for e in node.value.elts
                if isinstance(e, ast.Constant) and isinstance(e.value, str)
            ]
    return init.parent.name, (doc[0] if doc else ""), sorted(str(n) for n in names)


def _first_doc_line(node: ast.stmt) -> str | None:
    if not isinstance(node, (ast.ClassDef, ast.FunctionDef, ast.AsyncFunctionDef, ast.Module)):
        return None
    doc = ast.get_docstring(node)
    if not doc:
        return None
    for line in doc.strip().splitlines():
        if line.strip():
            # Prettier normalizes RST double-backtick spans; emit the markdown form directly.
            return line.strip().replace("``", "`")
    return None


# C901 accepted: each AST argument kind has its own formatting branch.
def _unparse_args(args: ast.arguments) -> str:  # noqa: C901
    parts: list[str] = []
    plain = [*args.posonlyargs, *args.args]
    missing_defaults = len(plain) - len(args.defaults)
    for index, arg in enumerate(plain):
        text = arg.arg
        if arg.annotation is not None:
            text += f": {ast.unparse(arg.annotation)}"
        default_index = index - missing_defaults
        if default_index >= 0:
            text += f" = {ast.unparse(args.defaults[default_index])}"
        parts.append(text)
    if args.vararg is not None:
        text = f"*{args.vararg.arg}"
        if args.vararg.annotation is not None:
            text += f": {ast.unparse(args.vararg.annotation)}"
        parts.append(text)
    elif args.kwonlyargs:
        parts.append("*")
    for arg, default in zip(args.kwonlyargs, args.kw_defaults, strict=True):
        text = arg.arg
        if arg.annotation is not None:
            text += f": {ast.unparse(arg.annotation)}"
        if default is not None:
            text += f" = {ast.unparse(default)}"
        parts.append(text)
    if args.kwarg is not None:
        text = f"**{args.kwarg.arg}"
        if args.kwarg.annotation is not None:
            text += f": {ast.unparse(args.kwarg.annotation)}"
        parts.append(text)
    return ", ".join(parts)


def _signature(node: ast.stmt) -> str | None:
    if isinstance(node, ast.ClassDef):
        bases = ""
        if node.bases:
            bases = f"({', '.join(ast.unparse(b) for b in node.bases)})"
        return f"class {node.name}{bases}: ..."
    if isinstance(node, ast.FunctionDef | ast.AsyncFunctionDef):
        keyword = "async def" if isinstance(node, ast.AsyncFunctionDef) else "def"
        returns = f" -> {ast.unparse(node.returns)}" if node.returns is not None else ""
        return f"{keyword} {node.name}({_unparse_args(node.args)}){returns}: ..."
    if isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name):
        value = f" = {ast.unparse(node.value)}" if node.value is not None else ""
        return f"{node.target.id}: {ast.unparse(node.annotation)}{value}"
    if (
        isinstance(node, ast.Assign)
        and len(node.targets) == 1
        and isinstance(node.targets[0], ast.Name)
    ):
        return f"{node.targets[0].id} = {ast.unparse(node.value)}"
    return None


def _collect_symbols(package_dir: Path) -> dict[str, ast.stmt]:
    """Map every top-level definition name to its first node, files in sorted order."""
    symbols: dict[str, ast.stmt] = {}
    for path in sorted(package_dir.rglob("*.py")):
        try:
            tree = ast.parse(path.read_text())
        except SyntaxError:
            continue
        for node in tree.body:
            name: str | None = None
            if isinstance(node, ast.FunctionDef | ast.AsyncFunctionDef | ast.ClassDef):
                name = node.name
            elif isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name):
                name = node.target.id
            elif (
                isinstance(node, ast.Assign)
                and len(node.targets) == 1
                and isinstance(node.targets[0], ast.Name)
            ):
                name = node.targets[0].id
            if name is not None and name not in symbols:
                symbols[name] = node
    return symbols


def render_page(lib_name: str, package: str, summary: str, names: list[str]) -> str:
    symbols = _collect_symbols(ROOT / "libs" / lib_name / "src" / package)
    lines = [
        f"# `{package}` public API",
        "",
        summary.replace("``", "`") or "(no module docstring)",
        "",
        "Generated by `scripts/gen_libs_index.py` from the lib's `__all__` and docstrings.",
        "Regenerate with `python3 scripts/gen_libs_index.py` after a public-surface change;",
        "do not edit by hand.",
        "",
        f"Source: `libs/{lib_name}/src/{package}/` · [Back to the index](../LIBS_INDEX.md)",
        "",
    ]
    if not names:
        lines += ["No public names are declared in `__all__`.", ""]
    for name in names:
        lines.append(f"## `{name}`")
        lines.append("")
        node = symbols.get(name)
        if node is None:
            lines += ["(no top-level definition found in the package)", ""]
            continue
        signature = _signature(node)
        if signature is None:
            lines += ["(no top-level definition found in the package)", ""]
            continue
        lines += ["```python", _format_signature(signature), "```", ""]
        doc_line = _first_doc_line(node)
        if doc_line is not None:
            lines += [doc_line, ""]
    while lines and lines[-1] == "":
        lines.pop()
    return "\n".join(lines) + "\n"


def _lib_dirs() -> list[Path]:
    return sorted(p for p in LIBS.iterdir() if p.is_dir() and not p.name.startswith("."))


def render() -> str:
    lines = [
        "# Shared libraries index",
        "",
        "Generated by `scripts/gen_libs_index.py` from each lib's docstring and `__all__`.",
        "Each lib has a reference page under `docs/libs/`. Reuse these before writing a",
        "helper. Regenerate after changing a public surface.",
        "",
    ]
    for lib in _lib_dirs():
        package, summary, names = _describe(lib)
        lines.append(f"## `{package}`")
        lines.append("")
        lines.append(summary.replace("``", "`") or "(no module docstring)")
        lines.append("")
        source = f"Source: `libs/{lib.name}/src/{package}/`"
        if _package_init(lib) is not None:
            source += f" · [API reference](libs/{lib.name}.md)"
        lines.append(source)
        lines.append("")
        if names:
            lines.append("Public names: " + ", ".join(f"`{n}`" for n in names))
        else:
            lines.append("Public names: none declared in `__all__`.")
        lines.append("")
    lines.append("[Back to the documentation hub](README.md)")
    return "\n".join(lines) + "\n"


def _artifacts() -> dict[str, str]:
    """Every generated document as repo-relative path -> content."""
    artifacts = {"docs/LIBS_INDEX.md": render()}
    for lib in _lib_dirs():
        if _package_init(lib) is None:
            continue
        package, summary, names = _describe(lib)
        artifacts[f"docs/libs/{lib.name}.md"] = render_page(lib.name, package, summary, names)
    return artifacts


def main(argv: list[str]) -> int:
    artifacts = _artifacts()
    if "--check" in argv:
        problems = [
            rel
            for rel, text in artifacts.items()
            if not (ROOT / rel).exists() or (ROOT / rel).read_text() != text
        ]
        if PAGES_DIR.is_dir():
            problems += [
                f"{path.relative_to(ROOT).as_posix()} (orphan page)"
                for path in sorted(PAGES_DIR.glob("*.md"))
                if path.relative_to(ROOT).as_posix() not in artifacts
            ]
        if problems:
            print(
                "libs index is out of date (" + ", ".join(problems) + "); "
                "run python3 scripts/gen_libs_index.py",
                file=sys.stderr,
            )
            return 1
        print("libs index up to date")
        return 0
    for rel, text in artifacts.items():
        path = ROOT / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text)
    if PAGES_DIR.is_dir():
        for path in sorted(PAGES_DIR.glob("*.md")):
            if path.relative_to(ROOT).as_posix() not in artifacts:
                path.unlink()
    print(f"wrote docs/LIBS_INDEX.md and {len(artifacts) - 1} lib pages")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
