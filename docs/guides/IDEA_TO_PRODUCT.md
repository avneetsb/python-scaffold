# From idea to product

This runbook is the exact agent flow for turning a one-line idea into a running service. It names
each step, the command or skill that performs it, and the only human touchpoint.

## The flow

| Step             | Performed by                       | Command or artifact                                                                                                       |
| ---------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 1. Idea          | Human                              | One line, in words.                                                                                                       |
| 2. Intake        | Agent, intake                      | `docs/specs/<slug>.md`, status `draft`.                                                                                   |
| 3. Spec approval | **Human (the only gate: H4-lite)** | The owner reviews the draft and marks it `accepted`.                                                                      |
| 4. Plan          | Agent, planning                    | Issues whose verification derives from each acceptance scenario.                                                          |
| 5. Build         | Agent, via generators              | `make new-service name=<service>` for a service; leaf issues per the [Definition of Done catalog](DEFINITION_OF_DONE.md). |
| 6. Accept        | Agent                              | `make accept SPEC=<slug>` prints pass or fail per acceptance scenario.                                                    |
| 7. Demo          | Agent, then human review           | The running stack (`make up`) and the scenario table.                                                                     |

## Human touchpoints

There is one. Step 3 needs the owner to read the spec and mark it accepted, because the spec is the
contract the rest of the flow is checked against. Every other step is performed by agents and
verified by commands. Decisions the agent can make reversibly are recorded on the issue and in
[the RFC process](../rfc/RFC.md) instead of being sent back for approval.

## Rules that apply throughout

- Research before writing code: search the repository for existing helpers before adding new ones.
- An issue is not closed without its verification command and that command's output recorded.
- Issues are created only from an accepted spec.
- Run `make check` before every commit; CI runs the same gates. Skipping checks is never acceptable.

[Back to the documentation hub](../README.md)
