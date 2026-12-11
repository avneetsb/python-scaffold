# Architecture Decision Records (ADR)

This folder holds the Architecture Decision Records for python-scaffold. An
ADR captures a significant architectural decision: the context, the options
considered, the decision, and its status.

## When to write an ADR

Write an ADR when you:

- Choose or change a component of the fixed stack (one component per function).
- Deviate from [REPO_STRUCTURE.md](../architecture/REPO_STRUCTURE.md) or
  [TECH_STACK.md](../architecture/TECH_STACK.md).
- Make a decision that is expensive to reverse (schema, protocol, deployment).

Use [ADR_TEMPLATE.md](ADR_TEMPLATE.md) to draft one.

## Index

| ADR  | Title             | Status   |
| ---- | ----------------- | -------- |
| 0001 | License: MIT      | Accepted |

## ADR-0001 — License: MIT

- **Status:** Accepted
- **Context:** The goal lists a LICENSE but not which one. The scaffold is
  open-source-only and meant to be reused and adapted.
- **Decision:** Use the **MIT License** — permissive, simple, and compatible
  with reuse. Recorded as beads decision `scaffold-xjx.11`.
- **Consequences:** Anyone may use, modify, and distribute the scaffold with
  attribution. See [LICENSE](../../LICENSE).

## Process

1. Copy [ADR_TEMPLATE.md](ADR_TEMPLATE.md) to `NNNN-title.md`.
2. Draft context, options, decision, and consequences.
3. Open a pull request; maintainers review and set the status.
4. Accepted ADRs are immutable — supersede with a new ADR rather than editing.
