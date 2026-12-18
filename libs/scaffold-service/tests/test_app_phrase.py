"""_phrase maps unknown status codes to a generic label (scaffold coverage).

The reason-phrase helper backs problem details; an out-of-range code must not
raise but report "Error" (libs/scaffold-service/src/scaffold_service/app.py).
"""

from __future__ import annotations

from scaffold_service.app import _phrase


def test_known_status_code_reports_its_phrase() -> None:
    assert _phrase(503) == "Service Unavailable"


def test_unknown_status_code_reports_generic_label() -> None:
    assert _phrase(999) == "Error"
