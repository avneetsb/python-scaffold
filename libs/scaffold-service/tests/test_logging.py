"""Shared logging setup: stderr always, JSON option, Loki when configured."""

import json
import logging
from collections.abc import Iterator

import pytest
from scaffold_logging import LokiHandler
from scaffold_service.logging import configure_logging, start_log_shipping


@pytest.fixture(autouse=True)
def _reset_root() -> Iterator[None]:
    root = logging.getLogger()
    saved_handlers, saved_level = list(root.handlers), root.level
    root.handlers.clear()
    yield
    for handler in list(root.handlers):
        if handler not in saved_handlers:
            handler.close()
    root.handlers[:] = saved_handlers
    root.setLevel(saved_level)


def test_configure_logging_sets_level_and_one_stderr_handler() -> None:
    configure_logging(level="debug", service="svc")
    configure_logging(level="debug", service="svc")  # idempotent
    root = logging.getLogger()
    assert root.level == logging.DEBUG
    stream_handlers = [h for h in root.handlers if type(h) is logging.StreamHandler]
    assert len(stream_handlers) == 1


def test_json_formatter_carries_service(capsys: pytest.CaptureFixture[str]) -> None:
    configure_logging(level="info", service="billing", json_format=True)
    logging.getLogger("billing.test").info("hello %s", "world")
    line = capsys.readouterr().err.strip().splitlines()[-1]
    record = json.loads(line)
    assert record["service"] == "billing"
    assert record["level"] == "INFO"
    assert record["message"] == "hello world"


def test_configure_logging_adds_loki_handler_when_url_set() -> None:
    configure_logging(level="info", service="svc", loki_url="http://loki.invalid:3100")
    root = logging.getLogger()
    loki = [h for h in root.handlers if isinstance(h, LokiHandler)]
    assert len(loki) == 1
    loki[0].close()


def test_configure_logging_no_loki_without_url() -> None:
    configure_logging(level="info", service="svc", loki_url="")
    assert not [h for h in logging.getLogger().handlers if isinstance(h, LokiHandler)]


async def test_start_log_shipping_starts_attached_handler() -> None:
    """Shipping starts inside a running loop; the handler is attached earlier, unstarted."""
    configure_logging(level="info", service="svc", loki_url="http://loki.invalid:3100")
    loki = next(h for h in logging.getLogger().handlers if isinstance(h, LokiHandler))
    assert loki._task is None
    await start_log_shipping()
    assert getattr(loki, "_task") is not None  # noqa: B009 - mypy narrows _task to None
    await loki.stop()
