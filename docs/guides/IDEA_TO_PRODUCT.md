# From idea to product

This runbook is the exact agent flow for turning a one-line idea into a running service. It names
each step, the command or skill that performs it, and the only human touchpoint.

## The flow

| Step             | Performed by                                                                | Command or artifact                                                                                                      |
| ---------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 1. Idea          | Human                                                                       | One line, in words.                                                                                                      |
| 2. Intake        | Agent, [intake skill](../../.agents/skills/intake/SKILL.md)                 | `docs/specs/<slug>.md`, status `draft`.                                                                                  |
| 3. Spec approval | **Human (the only gate: H4-lite)**                                          | The owner reviews the draft and marks it `accepted`.                                                                     |
| 4. Plan          | Agent, [plan-from-spec skill](../../.agents/skills/plan-from-spec/SKILL.md) | Beads whose DoD derives from each acceptance scenario.                                                                   |
| 5. Build         | Agent, via generators                                                       | `make new-service name=<service>` for a service; leaf beads per the [Definition of Done catalog](DEFINITION_OF_DONE.md). |
| 6. Accept        | Agent                                                                       | `make accept SPEC=<slug>` prints pass or fail per acceptance scenario.                                                   |
| 7. Demo          | Agent, then human review                                                    | The running stack (`make up`) and the scenario table.                                                                    |

## Human touchpoints

There is one. Step 3 needs the owner to read the spec and mark it accepted, because the spec is the
contract the rest of the flow is checked against. Every other step is performed by agents and
verified by commands. Decisions the agent can make reversibly are recorded on the bead and in
[the ADR log](../adr/ADR.md) instead of being sent back for approval.

## Rules that apply throughout

- Research before writing code: the [research-and-reuse skill](../../.agents/skills/research-and-reuse/SKILL.md).
- A bead is not closed without its Definition of Done command quoted with its output.
- Beads are created only from an accepted spec.
- Commits go through the repo hooks (`make hooks`); `--no-verify` is never used.

See the [agent operating model](AGENT_OPERATING_MODEL.md) for the roles and the autonomy rules.

[Back to the documentation hub](../README.md)
