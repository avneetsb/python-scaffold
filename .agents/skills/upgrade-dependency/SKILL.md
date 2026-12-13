---
name: upgrade-dependency
description: Add or upgrade a Python, Node or container image dependency. Use when asked to add a library, bump a package version, pin an image, or "upgrade X", so the lockfile, the supply-chain checks and the battery all stay green.
---

# Upgrade a dependency

## When to use

A Python package, a Node package or a container image is being added, bumped or re-pinned. Trigger
phrases include "add a dependency", "upgrade X", "bump X to", "pin the image", and "update the lockfile".

## Clarify

Confirm the package name, the target version or image tag, and which workspace member needs it. If the
version is unspecified, propose the latest version that the existing constraints allow and ask once.

## Steps

1. Check first whether an existing lib already provides the capability (see the research-and-reuse
   skill). Reuse beats a new dependency.
2. Python: declare the dependency in the owning member's `pyproject.toml`, then run `uv lock` from the
   repo root so the lockfile is regenerated. Commit `uv.lock` with the manifest change.
3. Node: change the version in the owning `package.json`, then update the pnpm lockfile with `pnpm install`.
4. Container image: pin by tag and digest in the compose file, the same way existing images are pinned.
5. Run the battery and read the output rather than assuming it passed.

## Gates

- `uv lock` completes and `uv.lock` is part of the same change as the manifest edit.
- `make verify` passes, including the lint, type, test, and supply-chain stages.
- `python3 scripts/check_skills.py` passes if this skill changed.

## Done when

The dependency is declared, the lockfile is regenerated and committed with it, `make verify` is green,
and the commit message names the package and the version it moved to.
