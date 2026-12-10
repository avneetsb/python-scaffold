"""baseline: item + metric_sample tables; metric_sample becomes a hypertable.

Revision ID: 0001_baseline
Revises:
Create Date: 2026-12-11

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0001_baseline"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "item",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_item"),
        sa.UniqueConstraint("name", name="uq_item_name"),
    )
    op.create_table(
        "metric_sample",
        sa.Column("time", sa.DateTime(timezone=True), nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("value", sa.Float(), nullable=False),
        sa.Column("tags", sa.String(length=500), nullable=True),
        sa.PrimaryKeyConstraint("time", "name", name="pk_metric_sample"),
    )
    # TimescaleDB hypertable for time-series reads/writes. Guarded so the
    # migration also runs on plain PostgreSQL (keeps the plain table there).
    conn = op.get_bind()
    if conn.dialect.name == "postgresql":
        has_timescale = conn.execute(
            sa.text("SELECT 1 FROM pg_extension WHERE extname = 'timescaledb'")
        ).scalar()
        if has_timescale:
            conn.execute(
                sa.text(
                    "SELECT create_hypertable('metric_sample', 'time', if_not_exists => TRUE)"
                )
            )


def downgrade() -> None:
    op.drop_table("metric_sample")
    op.drop_table("item")
