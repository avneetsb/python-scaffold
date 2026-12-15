---
name: release
description: Cut a release or prepare a deployment. Use when asked to "cut a release", "tag a version", "bump versions", "prepare the changelog for shipping", or "ship this". Stops at the human gate: push, publish and deploy are the owner's actions.
---

# Cut a release

## When to use

A version is being cut or a deployment prepared. Trigger phrases include "cut a release",
"tag vX.Y.Z", "bump the versions", "prepare the changelog for shipping", and "ship this".
Routine commits and pre-release quality work stay in the normal loop and their own skills.

## Clarify

Ask once, with a recommended default: whether the bump is MAJOR/MINOR/PATCH per the
Versioning section of docs/guides/RELEASE_PROCESS.md, and whether CHANGELOG entries exist
for every user-visible change since the last tag. Default: derive the proposed bump from
the commit log and state it for confirmation.

## Steps

1. Read docs/guides/RELEASE_PROCESS.md; its Versioning, Steps and Pre-release checks sections
   own the process facts. This skill owns the order of operations and the human gate.
2. Run the full verification battery (`make verify`) and keep its artifact path. A release
   never ships on an unverified tree.
3. Update CHANGELOG.md per the guide: move the `[Unreleased]` entries under a new version
   heading dated today, one entry per user-visible change.
4. Bump the versions in the root manifests the guide names, then tag locally:
   `git tag -a vX.Y.Z -m "vX.Y.Z"`. Do not push the tag.
5. Stop at the human gate: pushing tags, publishing packages and deploying are owner
   actions. Hand over the battery artifact path, the CHANGELOG diff and the tag name, and
   state plainly what the owner must push or deploy.

## Gates

- `make verify` passes and its artifact path is recorded in the handover.
- CHANGELOG carries an entry for every user-visible change since the last tag.
- `python3 scripts/check_skills.py` passes if this skill changed.
- Nothing was pushed, published or deployed: the human gate was honored and stated in the
  handover.

## Done when

The tree is verified, the CHANGELOG names the version, a local annotated tag exists, and the
handover lists exactly what the owner must push or deploy — the agent sent nothing anywhere.
