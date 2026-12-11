"""SQLAlchemy models for the example service (governed schema, rule 5).

All schema changes go through Alembic migrations; these models are the single
source of truth for table shape.
"""

from __future__ import annotations

from datetime import UTC, datetime

from scaffold_db import Base
from sqlalchemy import DateTime, Float, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column


def _utcnow() -> datetime:
    return datetime.now(UTC)


class Item(Base):
    """A CRUD-managed resource, cached cache-aside in Redis."""

    __tablename__ = "item"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False, unique=True)
    description: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utcnow, onupdate=_utcnow
    )


class MetricSample(Base):
    """Time-series sample; the baseline migration turns this into a hypertable."""

    __tablename__ = "metric_sample"
    # Name-filtered latest-sample reads lead with name; the (time, name) key cannot serve them.
    __table_args__ = (Index("ix_metric_sample_name_time", "name", "time"),)

    # Composite PK keeps `time` in the primary key, as TimescaleDB hypertables require.
    time: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), primary_key=True, default=_utcnow
    )
    name: Mapped[str] = mapped_column(String(200), primary_key=True)
    value: Mapped[float] = mapped_column(Float, nullable=False)
    tags: Mapped[str | None] = mapped_column(String(500))
