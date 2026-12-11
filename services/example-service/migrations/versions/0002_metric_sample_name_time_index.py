"""index metric_sample on (name, time) for name-filtered latest-sample reads (5.3.5).

Revision ID: 0002_metric_sample_name_time_index
Revises: 0001_baseline

"""

from collections.abc import Sequence

from alembic import op

revision: str = "0002_metric_sample_name_time_index"
down_revision: str | None = "0001_baseline"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_index("ix_metric_sample_name_time", "metric_sample", ["name", "time"])


def downgrade() -> None:
    op.drop_index("ix_metric_sample_name_time", table_name="metric_sample")
