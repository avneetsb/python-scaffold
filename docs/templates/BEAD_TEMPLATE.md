# Bead template

Use this when creating a bead (`bd create`). Every bead is an atomic task
implementable in under five minutes and carries the full field set.

---

**Title:** _<short, imperative>_

**Type:** task | bug | feature | chore | epic | decision

**Priority:** P0–P4

**Objective:** _<one sentence — what "done" looks like>_

**Description:** _<what needs to be done and why>_

**Definition of Done:** _<machine-checkable acceptance criteria>_

**Context:** _<links, files, prior decisions>_

**Dependencies:** _<hard blockers — bead ids that must close first>_

**Predecessors:** _<soft ordering hints>_

**Impediments:** _<known blockers, or "none">_

**Status:** open

**Activity Log:**

- YYYY-MM-DD: created.

**Decisions:** none yet — append with
`bd update <id> --append-notes "Decision: ..."`.

---

See the [beads sync-concepts](https://github.com/gastownhall/beads/blob/main/docs/core-concepts/sync-concepts.md)
for how the ledger is stored and synced.
