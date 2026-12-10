"""Graceful error handling: every failure mode returns a JSON body (rule 10)."""

from __future__ import annotations

import logging

from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from scaffold_core import ScaffoldError

logger = logging.getLogger("example_service.errors")


def register_error_handlers(app: FastAPI) -> None:
    """Attach JSON error handlers for scaffold errors and unexpected exceptions."""

    @app.exception_handler(ScaffoldError)
    async def scaffold_error_handler(request: Request, exc: ScaffoldError) -> JSONResponse:
        logger.exception("scaffold error on %s %s", request.method, request.url.path)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"error": "internal_error", "detail": "a platform error occurred"},
        )

    @app.exception_handler(Exception)
    async def unhandled_error_handler(request: Request, exc: Exception) -> JSONResponse:
        logger.exception("unhandled error on %s %s", request.method, request.url.path)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"error": "internal_error", "detail": "unexpected server error"},
        )
