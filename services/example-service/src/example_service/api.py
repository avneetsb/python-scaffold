"""API routers: health, items CRUD, event ingestion, time-series metrics."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from pydantic import BaseModel, Field
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from example_service.deps import AppState, get_db, get_state
from example_service.models import Item, MetricSample

ITEMS_CACHE_KEY = "items:list"
ITEMS_CACHE_TTL = 60.0


class ItemIn(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=2000)


class ItemOut(BaseModel):
    id: int
    name: str
    description: str | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class EventIn(BaseModel):
    type: str = Field(min_length=1, max_length=100)
    payload: dict[str, Any] = Field(default_factory=dict)


class MetricIn(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    value: float
    tags: str | None = Field(default=None, max_length=500)


class MetricOut(BaseModel):
    time: datetime
    name: str
    value: float
    tags: str | None

    model_config = {"from_attributes": True}


health_router = APIRouter(tags=["health"])
items_router = APIRouter(prefix="/items", tags=["items"])
events_router = APIRouter(tags=["events"])
metrics_router = APIRouter(prefix="/metrics", tags=["metrics"])


@health_router.get("/health")
async def health(request: Request, db: AsyncSession = Depends(get_db)) -> dict[str, Any]:
    """Liveness + dependency health. Never raises: reports degraded instead."""
    checks: dict[str, str] = {}
    try:
        await db.execute(text("SELECT 1"))
        checks["database"] = "ok"
    except Exception:
        checks["database"] = "error"
    state: AppState = get_state(request)
    cache = state.cache
    if cache is None:
        checks["cache"] = "disabled"
    else:
        try:
            checks["cache"] = "ok" if await cache.ping() else "error"
        except Exception:
            checks["cache"] = "error"
    checks["queue"] = "ok" if state.producer is not None else "disabled"
    healthy = all(value != "error" for value in checks.values())
    return {"status": "ok" if healthy else "degraded", "checks": checks}


@items_router.get("", response_model=list[ItemOut])
async def list_items(request: Request, db: AsyncSession = Depends(get_db)) -> Any:
    """List items, cache-aside through Redis with an explicit TTL."""
    state: AppState = get_state(request)
    cache = state.cache
    if cache is not None:
        cached = await cache.get_json(ITEMS_CACHE_KEY)
        if cached is not None:
            return cached
    result = await db.execute(select(Item).order_by(Item.id))
    rows = [ItemOut.model_validate(item).model_dump(mode="json") for item in result.scalars()]
    if cache is not None:
        await cache.set_json(ITEMS_CACHE_KEY, rows, ttl=ITEMS_CACHE_TTL)
    return rows


@items_router.post("", response_model=ItemOut, status_code=status.HTTP_201_CREATED)
async def create_item(body: ItemIn, request: Request, db: AsyncSession = Depends(get_db)) -> Item:
    existing = await db.execute(select(Item).where(Item.name == body.name))
    if existing.scalar_one_or_none() is not None:
        raise HTTPException(status.HTTP_409_CONFLICT, "item name already exists")
    item = Item(name=body.name, description=body.description)
    db.add(item)
    await db.commit()
    await db.refresh(item)
    await _invalidate_items_cache(request)
    return item


@items_router.get("/{item_id}", response_model=ItemOut)
async def get_item(item_id: int, db: AsyncSession = Depends(get_db)) -> Item:
    item = await db.get(Item, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "item not found")
    return item


@items_router.put("/{item_id}", response_model=ItemOut)
async def update_item(
    item_id: int, body: ItemIn, request: Request, db: AsyncSession = Depends(get_db)
) -> Item:
    item = await db.get(Item, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "item not found")
    if body.name != item.name:
        clash = await db.execute(select(Item).where(Item.name == body.name))
        if clash.scalar_one_or_none() is not None:
            raise HTTPException(status.HTTP_409_CONFLICT, "item name already exists")
    item.name = body.name
    item.description = body.description
    await db.commit()
    await db.refresh(item)
    await _invalidate_items_cache(request)
    return item


@items_router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_item(item_id: int, request: Request, db: AsyncSession = Depends(get_db)) -> None:
    item = await db.get(Item, item_id)
    if item is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "item not found")
    await db.delete(item)
    await db.commit()
    await _invalidate_items_cache(request)


async def _invalidate_items_cache(request: Request) -> None:
    state: AppState = get_state(request)
    if state.cache is not None:
        await state.cache.delete(ITEMS_CACHE_KEY)


@events_router.post("/events", status_code=status.HTTP_202_ACCEPTED)
async def ingest_event(body: EventIn, request: Request) -> dict[str, Any]:
    """Publish an event to JetStream (at-least-once ingestion, rule 7)."""
    state: AppState = get_state(request)
    if state.producer is None:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "event queue unavailable")
    subject = f"events.{body.type}"
    sequence = await state.producer.publish(subject, {"type": body.type, **body.payload})
    return {"accepted": True, "sequence": sequence}


@metrics_router.post("/samples", response_model=MetricOut, status_code=status.HTTP_201_CREATED)
async def create_sample(body: MetricIn, db: AsyncSession = Depends(get_db)) -> MetricSample:
    sample = MetricSample(name=body.name, value=body.value, tags=body.tags)
    db.add(sample)
    await db.commit()
    await db.refresh(sample)
    return sample


@metrics_router.get("/samples", response_model=list[MetricOut])
async def list_samples(
    db: AsyncSession = Depends(get_db),
    name: str | None = None,
    since: datetime | None = None,
    limit: int = Query(default=100, ge=1, le=1000),
) -> list[MetricSample]:
    """Query time-series samples, newest first, with optional name/since filters."""
    stmt = select(MetricSample).order_by(MetricSample.time.desc()).limit(limit)
    if name is not None:
        stmt = stmt.where(MetricSample.name == name)
    if since is not None:
        stmt = stmt.where(MetricSample.time >= since)
    result = await db.execute(stmt)
    return list(result.scalars())
