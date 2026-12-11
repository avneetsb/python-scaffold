"""OpenAPI contract for workflow-service. Placeholder: snapshot the schema once the API is stable."""

from fastapi.testclient import TestClient

from workflow_service.main import create_app


def test_openapi_title() -> None:
    with TestClient(create_app()) as client:
        assert client.get("/openapi.json").json()["info"]["title"] == "workflow-service"
