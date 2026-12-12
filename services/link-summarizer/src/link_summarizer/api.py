"""link-summarizer HTTP routes."""

from fastapi import APIRouter

router = APIRouter()


@router.get("/ping")
async def ping() -> dict[str, str]:
    return {"service": "link-summarizer", "status": "ok"}
