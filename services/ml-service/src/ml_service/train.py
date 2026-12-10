"""Training pipeline skeleton: synthetic data, pure-stdlib model.

No real models or datasets ship in the scaffold (goal constraint): the data
is generated from a seeded RNG and the model is a closed-form-fit linear
regression trained by batch gradient descent.
"""

from __future__ import annotations

import random
from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class TrainingResult:
    slope: float
    intercept: float
    final_loss: float
    losses: list[float]
    n_samples: int


def generate_synthetic_data(
    n: int,
    *,
    seed: int,
    true_slope: float = 2.5,
    true_intercept: float = 1.0,
) -> list[tuple[float, float]]:
    """Generate ``y = true_slope*x + true_intercept + noise``; deterministic per seed."""
    rng = random.Random(seed)  # noqa: S311 — synthetic training data, not crypto
    points: list[tuple[float, float]] = []
    for _ in range(n):
        x = rng.uniform(0.0, 10.0)
        noise = rng.gauss(0.0, 0.1)
        points.append((x, true_slope * x + true_intercept + noise))
    return points


def train_linear(
    points: list[tuple[float, float]], *, epochs: int, learning_rate: float
) -> TrainingResult:
    """Batch gradient descent for ``y = slope*x + intercept``. Pure stdlib."""
    if not points:
        raise ValueError("no training points")
    if epochs <= 0:
        raise ValueError("epochs must be > 0")
    if learning_rate <= 0:
        raise ValueError("learning_rate must be > 0")
    slope = 0.0
    intercept = 0.0
    losses: list[float] = []
    n = len(points)
    for _ in range(epochs):
        grad_slope = 0.0
        grad_intercept = 0.0
        loss = 0.0
        for x, y in points:
            error = slope * x + intercept - y
            loss += error * error
            grad_slope += 2.0 * error * x
            grad_intercept += 2.0 * error
        losses.append(loss / n)
        slope -= learning_rate * grad_slope / n
        intercept -= learning_rate * grad_intercept / n
    return TrainingResult(
        slope=slope,
        intercept=intercept,
        final_loss=losses[-1],
        losses=losses,
        n_samples=n,
    )
