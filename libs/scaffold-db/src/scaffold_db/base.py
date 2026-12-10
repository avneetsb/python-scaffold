"""Shared declarative base + naming convention for the governed schema.

All database interaction goes through ORM + Alembic migrations (architecture
rule 5). The naming convention keeps constraint names deterministic so
migrations stay reviewable.
"""

from __future__ import annotations

from sqlalchemy import MetaData
from sqlalchemy.orm import DeclarativeBase

NAMING_CONVENTION: dict[str, str] = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


class Base(DeclarativeBase):
    """Base for every scaffold model; metadata carries the Alembic naming convention."""

    metadata = MetaData(naming_convention=NAMING_CONVENTION)
