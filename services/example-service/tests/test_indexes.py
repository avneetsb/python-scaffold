"""Index review: the indexes the hot queries need are declared (scaffold-ogp.5.3.5).

Each assertion names the query it serves. The workflow-service run store has its own indexes
checked in services/workflow-service/tests/test_indexes.py.
"""

from __future__ import annotations

from typing import Any, cast

from example_service.models import Item, MetricSample
from sqlalchemy import Index, Table


def _index_columns(table: Any) -> dict[str, tuple[str, ...]]:
    return {
        str(i.name): tuple(c.name for c in i.columns)
        for i in cast(Table, table.__table__).indexes
        if isinstance(i, Index)
    }


def test_indexes_item_name_lookup_is_unique_indexed() -> None:
    # POST /items checks for an existing name: the unique constraint provides the index.
    constraints = cast(Table, Item.__table__).constraints
    unique = [c for c in constraints if getattr(c, "name", None) == "uq_item_name"]
    assert unique, "item.name must be unique (the lookup in POST /items relies on it)"


def test_indexes_metric_sample_name_filtered_latest_reads() -> None:
    # GET /metrics?name=... orders by time desc and filters by name.
    assert _index_columns(MetricSample).get("ix_metric_sample_name_time") == ("name", "time")
