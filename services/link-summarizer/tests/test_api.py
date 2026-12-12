"""link-summarizer API smoke tests."""

from fastapi.testclient import TestClient

from link_summarizer.main import create_app


def test_liveness_and_ping() -> None:
    with TestClient(create_app()) as client:
        assert client.get("/health/live").status_code == 200
        assert client.get("/ping").json()["service"] == "link-summarizer"
