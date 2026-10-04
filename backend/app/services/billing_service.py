from __future__ import annotations

from uuid import UUID

from app.schemas.billing import CheckoutResponse, SubscriptionRead
from app.schemas.usage import UsageSummary


class BillingService:
    """Replaceable billing interface; this phase intentionally performs no payments."""

    async def get_subscription(self, user_id: UUID) -> SubscriptionRead:
        return SubscriptionRead()

    async def get_usage(self, user_id: UUID, usage: UsageSummary) -> UsageSummary:
        return usage

    async def create_checkout_session(self, user_id: UUID, plan: str) -> CheckoutResponse:
        return CheckoutResponse(message=f"Checkout for '{plan}' is not available in the development billing adapter")

    async def cancel_subscription(self, user_id: UUID) -> SubscriptionRead:
        return SubscriptionRead(status="cancelled")
