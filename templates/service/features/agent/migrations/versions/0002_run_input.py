"""runs.input_json: the optional input object a run was started with (scaffold-7xi.9.1).

Feature fragment following 0001 in the agent runtime's migration chain.
Additive and nullable, so existing rows and their behavior are unchanged.
"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("runs", sa.Column("input_json", sa.Text(), nullable=True))


def downgrade() -> None:
    op.drop_column("runs", "input_json")
