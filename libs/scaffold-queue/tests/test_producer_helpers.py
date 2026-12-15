"""jetstream_context hands back whatever the connection's jetstream() returns (scaffold-7xi.7.10).

Covers the typed-local body added when the lib went strict; a fake connection keeps
the test free of NATS.
"""

from scaffold_queue.producer import jetstream_context


class _FakeConnection:
    def __init__(self) -> None:
        self.context = object()

    def jetstream(self) -> object:
        return self.context


def test_jetstream_context_returns_the_connection_context() -> None:
    connection = _FakeConnection()
    assert jetstream_context(connection) is connection.context
