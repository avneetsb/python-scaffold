# Docs audit

Every Markdown document under `docs/` and at the repository root, classified **keep**, **merge** or **delete** with its evidence. Inbound-link counts come from a repository-wide search for each document's file name. Nothing is deleted by this audit: a _delete_ verdict is a proposal for a reviewed follow-up change (scaffold-ogp.10.1.1).

| Document                                    | Verdict | Rationale                                                                                                                                        |
| ------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `docs/architecture/AGENTIC_ARCHITECTURE.md` | keep    | Agentic runs, steps, events, budgets and streaming invariants (scaffold-ogp.10.3.1).                                                             |
| `AGENTS.md`                                 | keep    | Agent rules; read by every agent tool (8 inbound links).                                                                                         |
| `AUTHORS.md`                                | delete  | Deleted in scaffold-ogp.10.1.2: one-person repository; not linked beyond one reference, no maintained content.                                   |
| `CHANGELOG.md`                              | keep    | Release history; linked from release process (4 inbound links).                                                                                  |
| `CITATION.md`                               | delete  | Deleted in scaffold-ogp.10.1.2: citation metadata for a non-published project; one inbound link.                                                 |
| `CLAUDE.md`                                 | keep    | Pointer to AGENTS.md for Claude Code; kept so the tool finds its entry point.                                                                    |
| `CODE_OF_CONDUCT.md`                        | delete  | Deleted in scaffold-ogp.10.1.2: generic template text with one inbound link; no adopted community process.                                       |
| `CONTRIBUTING.md`                           | keep    | Contribution entry point linked from README and docs (2 inbound links).                                                                          |
| `FINAL_REPORT.md`                           | merge   | Point-in-time report of a finished phase (178 lines, 1 inbound link); fold its facts into CHANGELOG or ADR.                                      |
| `README.md`                                 | keep    | Central starting point and documentation hub entry (10 inbound links).                                                                           |
| `REFERENCES.md`                             | keep    | Source citations for decisions; referenced from the hub (2 inbound links).                                                                       |
| `ROADMAP.md`                                | keep    | Forward plan referenced from the hub (2 inbound links).                                                                                          |
| `SECURITY.md`                               | keep    | Security policy; standard repository entry point (2 inbound links).                                                                              |
| `docs/API.md`                               | keep    | API surface reference linked from the hub and architecture docs (3 inbound links).                                                               |
| `docs/CONFIGURATION.md`                     | keep    | Configuration reference used by operators (4 inbound links).                                                                                     |
| `docs/DOCS_AUDIT.md`                        | keep    | This audit: the evidence table for documentation decisions (scaffold-ogp.10.1.1).                                                                |
| `docs/LIBS_INDEX.md`                        | keep    | Generated shared-libs index; reuse entry point for agents (1 inbound link, generated).                                                           |
| `docs/QUALITY_REVIEW.md`                    | keep    | Quality review record linked from the hub (5 inbound links).                                                                                     |
| `docs/README.md`                            | keep    | Documentation hub: every doc must be reachable from it (10 inbound links).                                                                       |
| `docs/SPEC.md`                              | merge   | Overlaps the spec template and specs directory; fold into docs/specs/README.md.                                                                  |
| `docs/TOOLS_AND_TECH_STACK.md`              | merge   | Merged into docs/architecture/TECH_STACK.md (vendor docs section) and deleted in scaffold-ogp.10.1.3.                                            |
| `docs/adr/ADR.md`                           | keep    | Decision log; append-only record (15 inbound links).                                                                                             |
| `docs/adr/ADR_TEMPLATE.md`                  | keep    | Template for new ADR entries (4 inbound links).                                                                                                  |
| `docs/architecture/AGENT_SECURITY.md`       | keep    | Agent security boundaries referenced by the operating model (2 inbound links).                                                                   |
| `docs/architecture/ARCHITECTURE.md`         | keep    | Architecture overview linked from the hub (10 inbound links).                                                                                    |
| `docs/architecture/REPO_STRUCTURE.md`       | keep    | Repository layout reference (8 inbound links).                                                                                                   |
| `docs/architecture/TECH_STACK.md`           | keep    | Canonical technology stack (9 inbound links).                                                                                                    |
| `docs/architecture/spikes/agent-memory.md`  | keep    | Recorded spike informing the memory design (2 inbound links).                                                                                    |
| `docs/design-system/FREEZE.md`              | keep    | Design-system freeze and tier policy (scaffold-ogp.8.1.1).                                                                                       |
| `docs/guides/ADDING_NEW_FEATURES.md`        | keep    | Feature workflow guide linked from the hub (5 inbound links).                                                                                    |
| `docs/guides/AGENT_OPERATING_MODEL.md`      | keep    | Agent roles and autonomy rules (2 inbound links, linked from the runbook).                                                                       |
| `docs/guides/API_KEY_ROTATION.md`           | keep    | Key rotation runbook for scaffold-auth (scaffold-ogp.9.2.1).                                                                                     |
| `docs/guides/CI_CD_SETUP.md`                | keep    | CI and CD setup reference (4 inbound links).                                                                                                     |
| `docs/guides/CODING_STANDARDS.md`           | keep    | Corrected in scaffold-ogp.10.1.3: code conventions (Python, frontend, commits), not a duplicate of STYLE_GUIDE, which covers UI visual language. |
| `docs/guides/DEFINITION_OF_DONE.md`         | keep    | Definition of Done catalog, required by the execution protocol (3 inbound links).                                                                |
| `docs/guides/DEVELOPMENT.md`                | keep    | Local development workflow (5 inbound links).                                                                                                    |
| `docs/guides/EXTENDING.md`                  | keep    | How to extend the platform (3 inbound links).                                                                                                    |
| `docs/guides/GIT_WORKFLOW.md`               | keep    | Branching and commit rules (6 inbound links).                                                                                                    |
| `docs/guides/GLOSSARY.md`                   | keep    | Shared vocabulary (2 inbound links).                                                                                                             |
| `docs/guides/IDEA_TO_PRODUCT.md`            | keep    | Agent flow runbook with the single human touchpoint (scaffold-ogp.6.3.5).                                                                        |
| `docs/guides/INSTALLATION.md`               | keep    | Installation steps (4 inbound links).                                                                                                            |
| `docs/guides/MIGRATION.md`                  | keep    | Migration guidance for schema and config changes (4 inbound links).                                                                              |
| `docs/guides/RELEASE_PROCESS.md`            | keep    | Release procedure (6 inbound links).                                                                                                             |
| `docs/guides/SDLC.md`                       | keep    | Software delivery lifecycle (6 inbound links).                                                                                                   |
| `docs/guides/STYLE_GUIDE.md`                | keep    | Style rules kept as the single coding-style reference (3 inbound links).                                                                         |
| `docs/guides/TESTING.md`                    | keep    | Testing conventions and gates (6 inbound links).                                                                                                 |
| `docs/guides/TROUBLESHOOTING.md`            | keep    | Operator troubleshooting (4 inbound links).                                                                                                      |
| `docs/guides/USAGE.md`                      | keep    | Usage guide for the platform (3 inbound links).                                                                                                  |
| `docs/guides/USAGE.md`                      | merge   | Overlaps docs/guides/USAGE.md (2 inbound links); keep one usage guide.                                                                           |
| `docs/guides/USER_GUIDE.md`                 | merge   | Merged into docs/guides/USAGE.md and deleted in scaffold-ogp.10.1.3.                                                                             |
| `docs/rfc/RFC.md`                           | keep    | RFC index and process record (6 inbound links).                                                                                                  |
| `docs/rfc/RFC_TEMPLATE.md`                  | keep    | Template used by the RFC process (3 inbound links).                                                                                              |
| `docs/specs/README.md`                      | keep    | Specs index created for the intake flow (10 inbound links).                                                                                      |
| `docs/specs/link-summarizer.md`             | keep    | Dogfood spec for the intake flow (scaffold-ogp.11.1.1, draft).                                                                                   |
| `docs/templates/BEAD_TEMPLATE.md`           | keep    | Bead field template enforced by bead_lint (3 inbound links).                                                                                     |
| `docs/templates/GENERAL_TEMPLATE.md`        | delete  | Deleted in scaffold-ogp.10.1.2: generic document template with no use since the spec and bead templates exist (2 inbound links).                 |
| `docs/templates/SPEC_TEMPLATE.md`           | keep    | Spec template checked by verify_docs (scaffold-ogp.6.3.1).                                                                                       |
| `docs/wiki/WIKI.md`                         | delete  | Deleted in scaffold-ogp.10.1.2: wiki index with no maintained pages (2 inbound links); the hub replaces it.                                      |
| `docs/wiki/WIKI_TEMPLATE.md`                | delete  | Deleted in scaffold-ogp.10.1.2: template for a wiki that is not in use (3 inbound links, all to the wiki index).                                 |
