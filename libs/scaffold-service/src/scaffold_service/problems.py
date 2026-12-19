"""RFC 9457 problem details for scaffold services (API conventions).

Every error response a scaffold service returns has the media type
``application/problem+json`` and the members ``type``, ``title``, ``status``,
``detail`` and ``instance``. The current correlation id travels as the
``correlation_id`` extension member, so a user can quote one id to support.
"""

from __future__ import annotations

from typing import Any

from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field
from scaffold_core.correlation import current_correlation_id

PROBLEM_MEDIA_TYPE = "application/problem+json"
# RFC 9457 section 4.2: "about:blank" means the problem has no type beyond its status.
DEFAULT_PROBLEM_TYPE = "about:blank"


class Problem(BaseModel):
    """The problem-details body, documented once so OpenAPI shows it for every error."""

    model_config = ConfigDict(extra="allow")

    type: str = Field(default=DEFAULT_PROBLEM_TYPE, description="URI reference naming the problem.")
    title: str = Field(description="Short, human-readable summary of the problem type.")
    status: int = Field(description="HTTP status code of this response.")
    detail: str | None = Field(default=None, description="Explanation specific to this occurrence.")
    instance: str | None = Field(default=None, description="URI reference of this occurrence.")
    correlation_id: str | None = Field(
        default=None, description="Extension member: the request's correlation id."
    )


def problem_body(
    *,
    status: int,
    title: str,
    detail: str | None = None,
    type_: str = DEFAULT_PROBLEM_TYPE,
    instance: str | None = None,
    extensions: dict[str, Any] | None = None,
    correlation_id: str | None = None,
) -> dict[str, Any]:
    """Build the problem members, leaving out the optional ones that are unset."""
    body: dict[str, Any] = {"type": type_, "title": title, "status": status}
    if detail is not None:
        body["detail"] = detail
    if instance is not None:
        body["instance"] = instance
    bound_id = correlation_id if correlation_id is not None else current_correlation_id()
    if bound_id is not None:
        body["correlation_id"] = bound_id
    body.update(extensions or {})
    return body


def problem_response(
    *,
    status: int,
    title: str,
    detail: str | None = None,
    type_: str = DEFAULT_PROBLEM_TYPE,
    instance: str | None = None,
    headers: dict[str, str] | None = None,
    extensions: dict[str, Any] | None = None,
    correlation_id: str | None = None,
) -> JSONResponse:
    """A JSON response with the problem-details media type and body."""
    return JSONResponse(
        status_code=status,
        content=problem_body(
            status=status,
            title=title,
            detail=detail,
            type_=type_,
            instance=instance,
            extensions=extensions,
            correlation_id=correlation_id,
        ),
        media_type=PROBLEM_MEDIA_TYPE,
        headers=headers,
    )
