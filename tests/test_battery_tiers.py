"""Battery tiers: the design-system storybook build runs nightly and under --full, never on the
fast per-push path (scaffold-ogp.8.1.1)."""

from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BATTERY = (ROOT / "scripts" / "verify_all.sh").read_text(encoding="utf-8")
CI = (ROOT / ".github" / "workflows" / "ci.yml").read_text(encoding="utf-8")
NIGHTLY = (ROOT / ".github" / "workflows" / "nightly.yml").read_text(encoding="utf-8")
FREEZE = ROOT / "docs" / "design-system" / "FREEZE.md"


def test_battery_tiers_storybook_is_not_in_the_default_battery() -> None:
    full_gate = BATTERY.index('if [ "$FULL" = "1" ]; then')
    storybook_add = BATTERY.index('add "storybook-build"')
    assert storybook_add > full_gate, "storybook-build must be added only under --full"


def test_battery_tiers_per_push_ci_has_no_storybook_build() -> None:
    assert "storybook:build" not in CI


def test_battery_tiers_nightly_runs_storybook_build() -> None:
    assert "storybook:build" in NIGHTLY


def test_battery_tiers_freeze_policy_is_documented() -> None:
    assert FREEZE.exists(), "docs/design-system/FREEZE.md must state the tier policy"
    text = FREEZE.read_text(encoding="utf-8").lower()
    assert "nightly" in text
    assert "storybook" in text
