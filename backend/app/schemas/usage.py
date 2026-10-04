from __future__ import annotations

from app.schemas.common import APIModel


class UsageSummary(APIModel):
    compute_seconds: float
    tokens_input: int
    tokens_output: int
    inference_count: int
