# Agent harnesses: where each tool reads its instructions and skills

Recorded for `scaffold-7xi.11.1`. Each row says what this repo verified about one agent harness, and
where the evidence came from. A row marked **Open gap** was not verified in this pass, so do not rely
on it until someone confirms it against the harness's own documentation.

Every **Verified** claim below carries a source URL and a quote from a fetch or search made in this
pass. Secondary sources (blogs) are marked as such.

## Status by harness

| Harness        | Instruction file                                       | Project skill directory                                 | Status                                                                                                                          |
| -------------- | ------------------------------------------------------ | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code    | `CLAUDE.md` (imports with `@path`)                     | `.claude/skills/<name>/SKILL.md`                        | Verified for the import and the skill directory. Symlinked skills: Open gap at the official-docs level.                         |
| Codex          | `AGENTS.md`                                            | `.agents/skills/<name>/SKILL.md`                        | Verified                                                                                                                        |
| Cursor         | `AGENTS.md` (root) or `.cursor/rules/*.mdc`            | `.cursor/rules` covers rules; skill directory: Open gap | Verified for `AGENTS.md` and `.mdc` rules with `alwaysApply`. Skill directory: Open gap.                                        |
| GitHub Copilot | `.github/copilot-instructions.md`; nearest `AGENTS.md` | Open gap                                                | Verified for both instruction files. Skill directory: Open gap.                                                                 |
| Antigravity    | Open gap                                               | Open gap                                                | Open gap. The docs fetched this pass do not name an instruction file or skill path.                                             |
| pi             | `AGENTS.md` (repo convention)                          | Open gap                                                | Open gap. Not fetched in this pass; the repo's own `AGENTS.md` names pi, but that is an internal claim, not a harness citation. |

## Evidence per harness

### Claude Code

- `CLAUDE.md` imports other files with `@path` syntax. Source:
  [How Claude remembers your project](https://code.claude.com/docs/en/memory). Quote: "CLAUDE.md files can
  import additional files using `@path/to/import` syntax."
- The project skill location is `.claude/skills/`. Source:
  [Extend Claude with skills](https://code.claude.com/docs/en/skills). Quote: "Create a `SKILL.md` file
  with instructions, and Claude adds it to its toolkit."
- Symlinked skills: a secondary source describes linking a skill into `.claude/skills` with `ln -s`
  ([oharu tech blog](https://oharu121.com/blog/claude-code-skill-from-another-repo-symlink-absolute-paths/)).
  This is a blog, not the official docs, so the status stays **Open gap** until the official skills page
  confirms it.

### Codex

- Codex reads `AGENTS.md` before work starts. Source:
  [Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md). Quote:
  "Codex reads `AGENTS.md` files before doing any work."
- Skills load from `.agents/skills/`. Source:
  [feat: Support loading skills from .agents/skills](https://github.com/openai/codex/pull/10317), merged
  2026-02-01. Quote: "This PR adds support for loading skills from `.agents/skills/`."

### Cursor

- Project rules are `.mdc` files in `.cursor/rules`, and `alwaysApply: true` includes a rule in every
  session. Source: [Rules](https://cursor.com/docs/context/rules). Quote: "If alwaysApply is true, the rule
  will be applied to every chat session."
- A plain `.md` file in `.cursor/rules` is not read as a rule, because the rule system needs the
  frontmatter. Same source.
- `AGENTS.md` in the project root is supported as an alternative to `.cursor/rules`. Same source. The
  fetched page names the product "Grok Build" in places and describes a separate Terminal UI, so read it as
  the Agents Window surface; the rule-format and `AGENTS.md` claims above are the ones this pass checked.
- Cursor's skill directory: Open gap. A secondary blog says Cursor picks up `.agents/skills`, but no
  official Cursor source was fetched, so this stays unverified.

### GitHub Copilot

- Repository-wide instructions live in `.github/copilot-instructions.md`. Source:
  [Adding repository custom instructions for GitHub Copilot](https://docs.github.com/en/copilot/customizing-copilot/adding-custom-instructions-for-github-copilot).
  Quote: "These are specified in a `copilot-instructions.md` file in the `.github` directory of the
  repository."
- `AGENTS.md` is also read; the nearest file in the tree takes precedence. Same source. Quote: "When
  Copilot is working, the nearest `AGENTS.md` file in the directory tree will take precedence."
- Copilot's skill directory: Open gap.

### Antigravity

- Open gap. The fetched [getting-started page](https://antigravity.google/docs) mentions `.agents/environment.json`
  and a `/docs/skills` link, but it does not name an instruction file (`AGENTS.md`, `GEMINI.md`) or a project
  skill directory, and the `/docs/skills` page was not fetched. Treat both as unverified.

### pi

- Open gap in this pass. pi's own instruction-file behaviour is governed by the user's `AGENTS.md`
  files and was not checked against a harness source here.

## Consequences for this repo

- `AGENTS.md` at the repo root is the one instruction file that Codex and Copilot (nearest file) read
  directly, and that Cursor accepts as an alternative. Keep the router there.
- `CLAUDE.md` should contain an `@AGENTS.md` import so Claude Code loads the same router.
- Skills live in `.agents/skills/`, which Codex reads. Claude Code needs the skills under
  `.claude/skills/`; a symlink or copy is the bridge, and symlink support is still an open gap.
- Until the open gaps close, the guidance for Antigravity, Cursor skills, Copilot skills, and pi is "unverified".
