"""Performance budget evaluator for locust runs (scaffold-ogp.5.3.1).

``python -m tests.load.budget <stats.csv> <budgets.json>`` reads locust's ``--csv`` stats file,
compares each budgeted endpoint's p95 against its budget, prints every breach, and exits 1 when
there is any. An endpoint in the budgets file but absent from the measurement is a breach too:
an unmeasured endpoint has not passed its budget.
"""

from __future__ import annotations

import csv
import io
import json
import sys
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class Breach:
    endpoint: str
    measured: float
    budget: float


def parse_locust_stats(text: str) -> dict[str, float]:
    """p95 response time in ms, keyed by ``"<METHOD> <path>"``."""
    measured: dict[str, float] = {}
    for row in csv.DictReader(io.StringIO(text)):
        if row.get("Name") in (None, "", "Aggregated"):
            continue
        measured[f"{row['Type']} {row['Name']}"] = float(row["95%"])
    return measured


def load_budgets(path: Path) -> dict[str, float]:
    document = json.loads(path.read_text())
    return {endpoint: float(spec["p95_ms"]) for endpoint, spec in document["endpoints"].items()}


def evaluate(measured: dict[str, float], budgets: dict[str, float]) -> list[Breach]:
    breaches: list[Breach] = []
    for endpoint, budget in budgets.items():
        if endpoint not in measured:
            breaches.append(Breach(endpoint, measured=float("inf"), budget=budget))
        elif measured[endpoint] > budget:
            breaches.append(Breach(endpoint, measured=measured[endpoint], budget=budget))
    return breaches


def main(argv: list[str]) -> int:
    stats_path, budgets_path = Path(argv[0]), Path(argv[1])
    breaches = evaluate(parse_locust_stats(stats_path.read_text()), load_budgets(budgets_path))
    for breach in breaches:
        measured = "unmeasured" if breach.measured == float("inf") else f"{breach.measured:.0f}ms"
        print(f"BUDGET BREACH {breach.endpoint}: p95 {measured} > budget {breach.budget:.0f}ms")
    if breaches:
        return 1
    print("all endpoint p95 budgets met")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
