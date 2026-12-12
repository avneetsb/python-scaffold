"""Map changed paths to the smallest sufficient make targets (scaffold-ogp.6.4.4).

Usage:
  python3 scripts/changed_gates.py --print <path...>   show the targets for these paths
  python3 scripts/changed_gates.py --run <path...>     run them in order; exit non-zero on failure
  python3 scripts/changed_gates.py --print             no paths: use git's changed files vs HEAD

Unknown paths fall back to the full fast tier (`check`), so nothing is silently unchecked.
"""

from __future__ import annotations

import fnmatch
import shutil
import subprocess
import sys

# Ordered rules: first match decides. Each maps a path pattern to make targets.
RULES: tuple[tuple[str, tuple[str, ...]], ...] = (
    ("frontend/*", ("lint-js", "typecheck")),
    ("docs/*", ("docs-check",)),
    ("*.md", ("docs-check",)),
    ("libs/*", ("lint-py", "test-unit")),
    ("services/*", ("lint-py", "test-unit")),
    ("tests/*", ("lint-py", "test-unit")),
    ("scripts/*.py", ("lint-py", "test-unit")),
)
FALLBACK = ("check",)


def _matches(pattern: str, path: str) -> bool:
    # fnmatch lets "*" cross directory separators, so libs/* covers libs/a/x.py.
    return fnmatch.fnmatch(path, pattern)


def plan(paths: list[str]) -> list[str]:
    """The ordered, de-duplicated make targets that cover every path."""
    targets: list[str] = []
    for path in paths:
        chosen = next((t for pat, t in RULES if _matches(pat, path)), FALLBACK)
        for target in chosen:
            if target not in targets:
                targets.append(target)
    return targets


def _changed_from_git() -> list[str]:
    git = shutil.which("git")
    if git is None:
        return []
    # Fixed argv; the binary is resolved by shutil.which.
    result = subprocess.run(  # noqa: S603
        [git, "diff", "--name-only", "HEAD"], capture_output=True, text=True, check=False
    )
    return [line for line in result.stdout.splitlines() if line.strip()]


def main(argv: list[str]) -> int:
    run = "--run" in argv
    args = [a for a in argv if a not in ("--print", "--run")]
    paths = args or _changed_from_git()
    if not paths:
        print("changed-gates: no changed paths; nothing to run")
        return 0
    targets = plan(paths)
    print("changed-gates: " + " ".join(targets))
    if not run:
        return 0
    make = shutil.which("make")
    if make is None:
        print("changed-gates: make is required to run targets", file=sys.stderr)
        return 1
    for target in targets:
        # Fixed argv: make with a target name taken from the RULES table, no shell.
        rc = subprocess.run([make, target], check=False).returncode  # noqa: S603
        if rc != 0:
            print(f"changed-gates: {target} failed (exit {rc})", file=sys.stderr)
            return rc
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
