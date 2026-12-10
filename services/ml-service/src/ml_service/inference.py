"""Inference pipeline skeleton: load a registered model and predict."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True, slots=True)
class LinearModel:
    slope: float
    intercept: float
    version: str | None = None

    def predict(self, x: float) -> float:
        return self.slope * x + self.intercept

    @classmethod
    def from_dict(cls, data: dict[str, Any], *, version: str | None = None) -> LinearModel:
        return cls(
            slope=float(data["slope"]),
            intercept=float(data["intercept"]),
            version=version,
        )

    def to_dict(self) -> dict[str, Any]:
        return {"slope": self.slope, "intercept": self.intercept}
