"""Dormant-stage detector for the verify battery (scaffold-7xi.8.6).

Decision 4A: with ``services/`` empty the service-targeted stages (generated
client staleness, OpenAPI-snapshot docs) pass vacuously. The battery must not
present a vacuous pass as proof: this helper prints one ``stage: reason`` line
per stage whose target set is empty, and nothing when every stage has targets.
``scripts/verify_all.sh`` marks those stages DORMANT in its summary instead of
PASS, and skips them.
"""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SERVICES = ROOT / "services"

# stage name -> reason printed when its target set is empty
VACUOUS_STAGES: dict[str, str] = {
    "gen-api-check": "no services/ targets; client-snapshot comparison would be vacuous",
    "api-docs-check": "no services/ targets; OpenAPI-snapshot docs would be vacuous",
}


def dormant_stages(services_dir: Path) -> list[str]:
    """``stage: reason`` lines for stages with an empty target set (decision 4A)."""
    has_targets = services_dir.exists() and any(child.is_dir() for child in services_dir.glob("*"))
    if has_targets:
        return []
    return [f"{stage}: {reason}" for stage, reason in VACUOUS_STAGES.items()]


def main() -> int:
    for line in dormant_stages(SERVICES):
        print(line)
    return 0


if __name__ == "__main__":
    sys.exit(main())
