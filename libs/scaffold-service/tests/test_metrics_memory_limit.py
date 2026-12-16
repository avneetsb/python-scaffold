"""process_memory_limit_bytes: the cgroup-backed container limit (scaffold-7xi.5.6).

The MemoryNearLimit alert divides RSS by this gauge, so the reader contract is a
numeric cgroup limit in bytes, or 0 when the process runs without a limit.
"""

from __future__ import annotations

from pathlib import Path

import pytest
from prometheus_client import REGISTRY
from scaffold_service import metrics as metrics_module
from scaffold_service.metrics import read_cgroup_memory_limit_bytes


def _write(path: Path, text: str) -> Path:
    path.write_text(text, encoding="utf-8")
    return path


def test_v2_max_means_no_limit(tmp_path: Path) -> None:
    v2 = _write(tmp_path / "memory.max", "max\n")
    assert read_cgroup_memory_limit_bytes(v2_path=v2, v1_path=tmp_path / "absent") == 0


def test_v2_numeric_limit_wins_over_v1(tmp_path: Path) -> None:
    v2 = _write(tmp_path / "memory.max", "335544320\n")
    v1 = _write(tmp_path / "memory.limit_in_bytes", "999")
    assert read_cgroup_memory_limit_bytes(v2_path=v2, v1_path=v1) == 335544320


def test_v1_numeric_limit_when_v2_absent(tmp_path: Path) -> None:
    v1 = _write(tmp_path / "memory.limit_in_bytes", "268435456\n")
    assert read_cgroup_memory_limit_bytes(v2_path=tmp_path / "absent", v1_path=v1) == 268435456


def test_v1_unlimited_sentinel_reads_zero(tmp_path: Path) -> None:
    v1 = _write(tmp_path / "memory.limit_in_bytes", str((1 << 63) - 4096))
    assert read_cgroup_memory_limit_bytes(v2_path=tmp_path / "absent", v1_path=v1) == 0


def test_missing_cgroup_files_read_zero(tmp_path: Path) -> None:
    assert read_cgroup_memory_limit_bytes(v2_path=tmp_path / "a", v1_path=tmp_path / "b") == 0


def test_gauge_collects_the_limit_at_scrape_time(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(metrics_module, "read_cgroup_memory_limit_bytes", lambda **_: 335544320)
    samples = [
        sample
        for metric in REGISTRY.collect()
        if metric.name == "process_memory_limit_bytes"
        for sample in metric.samples
    ]
    assert samples, "process_memory_limit_bytes is not on the default registry"
    assert samples[0].value == 335544320
