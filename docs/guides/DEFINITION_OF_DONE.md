# Definition of Done, by change type

A change is done when the verifier named for its type runs in the same turn and prints the
success it names. Every bead carries its verifier in its Definition of Done. This catalog is the
default for each change type, so a bead does not have to reinvent it. The gates are the commands
in the [Makefile](../../Makefile) and the scripts under [scripts](../../scripts).

| Change type                                | Required gates                                                                    | Proof of done                                                           |
| ------------------------------------------ | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Library code (`libs/`)                     | `ruff check`, `ruff format --check`, `mypy`, focused `pytest -k <topic>`          | The focused tests pass; the package suite passes                        |
| Service code (`services/`)                 | the same gates, plus the service suite                                            | The service suite passes; `make eval` passes if agent behaviour changed |
| Agent behaviour (workflow, tools, prompts) | the library gates, plus `make eval`                                               | `make eval` exits 0 with the case that changed                          |
| Generated service output                   | regenerate with `make new-service`; commit output unmodified first                | `uv run pytest services/<name>` passes                                  |
| Database schema                            | an Alembic migration, plus an index or query check                                | The migration applies, and the indexes test passes                      |
| Dashboards and alerts                      | `uv run pytest tests/test_dashboards.py`; `promtool check rules` for rule files   | Tests pass; promtool reports the rule count                             |
| Load budgets                               | `uv run pytest tests/load/test_budget.py`; `python -m tests.load.budget` on a CSV | Budget evaluator tests pass; no endpoint breaches                       |
| Connection budget                          | `uv run pytest tests/test_pool_budget.py`                                         | The planned pools fit the database limit                                |
| Compose and infrastructure                 | `docker compose config --quiet`; the affected service's suite                     | Config validates; the service suite passes                              |
| Documentation                              | `python3 scripts/verify_docs.py`                                                  | `RESULT: PASS`, with zero dangling documents and zero broken links      |
| Skills                                     | `python3 scripts/check_skills.py`                                                 | `skills ok`                                                             |
| Process and SDLC                           | the verifier named in the bead                                                    | The named verifier passes                                               |

## Rules that apply to every type

- The verifier runs in the turn in which you claim done. Output from an earlier turn is not
  evidence.
- A gate that fails is a blocker: fix it, or record it on the bead with the command that would
  clear it. Do not close the bead past a failing gate.
- Skipped tests are reported, not counted as passing. A skip caused by a placeholder is an open
  item on its bead.
- An analyzer that disagrees with the project tools is recorded as an environment finding when
  the project tools pass.
- Commit a unit as one conventional commit, then close its bead with the verifier output quoted.

[Back to the documentation hub](../README.md)
