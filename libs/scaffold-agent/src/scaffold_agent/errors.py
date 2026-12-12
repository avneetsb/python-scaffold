"""Errors shared by the executor, the dispatcher and the tools (scaffold-ogp.11.1.3).

A ``PermanentStepError`` means the step can never succeed on retry (for example a URL refused
by the SSRF guard). The retry loop re-raises it at once, and the run fails without redelivery.
"""

from __future__ import annotations


class PermanentStepError(Exception):
    """A step failure that retrying cannot fix."""
