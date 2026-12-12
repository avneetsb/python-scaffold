"""OpenAPI contract for link-summarizer. Placeholder until the API is stable."""

from fastapi.testclient import TestClient

from link_summarizer.main import create_app


def test_openapi_title() -> None:
    with TestClient(create_app()) as client:
        assert client.get("/openapi.json").json()["info"]["title"] == "link-summarizer"
