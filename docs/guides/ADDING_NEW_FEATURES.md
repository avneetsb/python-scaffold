# Adding new features

The end-to-end workflow for a feature, from idea to committed code.

## 1. Describe the change

Open an issue with the feature request form and state the outcome, the
acceptance checks, and the components it touches. Changes that alter the
architecture, stack, or a rule need an RFC ([RFC process](../rfc/RFC.md)); large
proposals start as an RFC ([RFC process](../rfc/RFC.md)). Split the work into
small, independently reviewable pull requests.

## 2. Research before implementing

Read the relevant code first so nothing is
duplicated. Check `libs/` for an existing helper before writing a new one.

## 3. Docs before code (for structural change)

If the feature changes structure, stack, or rules, update
[docs/architecture/](../architecture/) first, or write an
[RFC](../rfc/RFC.md) / [RFC](../rfc/RFC.md).

## 4. Implement

Follow [CODING_STANDARDS.md](CODING_STANDARDS.md) and the architecture rules:
one component per function, shared code in `libs/`, explicit pooling, ORM +
migrations for DB access, async logging, event-driven side effects.

## 5. Verify + test

- Logging, edge-case handling, graceful error handling (rule 10).
- A performance and accuracy review.
- Tests: unit (fakes) + integration (opt-in, live stack). See
  [TESTING.md](TESTING.md).

## 6. Update docs + commit

Update the relevant docs, run the quality gates (`make check`,
`uv run pytest -q`, `pnpm lint`), and commit with a Conventional message naming
the bead id. Close the bead with the quoted verification.

See [GIT_WORKFLOW.md](GIT_WORKFLOW.md) and [RELEASE_PROCESS.md](RELEASE_PROCESS.md).
