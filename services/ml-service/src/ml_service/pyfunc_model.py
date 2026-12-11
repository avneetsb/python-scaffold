"""Pyfunc wrapper so the demo linear model can be logged + registered.

MLflow 3.x only registers *logged models* (proper flavors), not bare
artifacts — so the skeleton model is wrapped as a pyfunc PythonModel. It is
imported lazily by ``mlflow_ops`` so unit tests never need mlflow installed.
"""

from __future__ import annotations

from typing import Any

from mlflow.pyfunc.model import PythonModel


class DemoPyfuncModel(PythonModel):
    """y = slope*x + intercept. Skeleton model — no real data or weights."""

    def __init__(self, slope: float, intercept: float) -> None:
        self.slope = slope
        self.intercept = intercept

    def predict(self, context: Any, model_input: Any, params: Any = None) -> Any:
        """Predict for a pandas Series/DataFrame of x values."""
        column = model_input.get("x") if hasattr(model_input, "get") else None
        values = column if column is not None else model_input
        # pi-lens-ignore: ast-grep:unchecked-numeric-parse-python
        return [self.slope * float(v) + self.intercept for v in values]
