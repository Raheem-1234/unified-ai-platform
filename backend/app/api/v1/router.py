from fastapi import APIRouter

from app.api.v1 import auth, billing, conversations, inference, models, projects, runtimes, usage, users, workflows

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(models.router)
api_router.include_router(conversations.router)
api_router.include_router(runtimes.router)
api_router.include_router(inference.router)
api_router.include_router(projects.router)
api_router.include_router(workflows.project_router)
api_router.include_router(workflows.router)
api_router.include_router(usage.router)
api_router.include_router(billing.router)


@api_router.get("/health", tags=["Health"], summary="Versioned service health check")
async def health() -> dict[str, str]:
    return {"status": "ok"}
