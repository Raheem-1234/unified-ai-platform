from fastapi import APIRouter

from app.api.deps import CurrentUser
from app.schemas.billing import CheckoutRequest, CheckoutResponse, SubscriptionRead
from app.services.billing_service import BillingService

router = APIRouter(prefix="/billing", tags=["Billing"])


@router.get("/subscription", response_model=SubscriptionRead, summary="Get development subscription status")
async def get_subscription(current_user: CurrentUser) -> SubscriptionRead:
    return await BillingService().get_subscription(current_user.id)


@router.post("/checkout", response_model=CheckoutResponse, summary="Create a future billing checkout session")
async def create_checkout(payload: CheckoutRequest, current_user: CurrentUser) -> CheckoutResponse:
    return await BillingService().create_checkout_session(current_user.id, payload.plan)


@router.post("/subscription/cancel", response_model=SubscriptionRead, summary="Cancel the development subscription")
async def cancel_subscription(current_user: CurrentUser) -> SubscriptionRead:
    return await BillingService().cancel_subscription(current_user.id)
