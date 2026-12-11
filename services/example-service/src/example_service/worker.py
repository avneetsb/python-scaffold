"""Dedicated consumer process: owns the JetStream consumer loop outside the API.

Run with ``python -m example_service.worker`` (the ``example-worker`` compose
service). It shares the image with the API, but never serves HTTP and never
runs migrations, so event handling cannot block or starve the request loop.
"""

from __future__ import annotations

import asyncio
import logging
import signal

from example_service.config import load_settings
from example_service.deps import build_state

logger = logging.getLogger("example_service.worker")


async def run() -> None:
    """Consume events until SIGINT or SIGTERM, then release pooled resources."""
    state = build_state(load_settings())
    if not state.settings.nats_url:
        raise RuntimeError("example-worker requires NATS_URL: there is nothing to consume")

    stop = asyncio.Event()
    loop = asyncio.get_running_loop()
    for sig in (signal.SIGINT, signal.SIGTERM):
        loop.add_signal_handler(sig, stop.set)

    await state.startup()
    await state.start_consumer()
    logger.info("worker started; consuming stream=%s", state.settings.nats_stream)
    try:
        await stop.wait()
    finally:
        await state.shutdown()
        logger.info("worker stopped after %d events", state.events_consumed)


def main() -> None:
    asyncio.run(run())


if __name__ == "__main__":
    main()
