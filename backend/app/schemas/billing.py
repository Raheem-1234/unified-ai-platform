from __future__ import annotations

from app.schemas.common import APIModel


class SubscriptionRead(APIModel):
    plan: str = "free"
    status: str = "active"
    managed_compute_enabled: bool = False


class CheckoutRequest(APIModel):
    plan: str


class CheckoutResponse(APIModel):
    provider: str = "development"
    status: str = "not_implemented"
    message: str
