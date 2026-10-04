"""Seed model metadata without downloading model weights."""

import asyncio

from app.db.session import AsyncSessionLocal
from app.services.model_service import ModelService


async def main() -> None:
    async with AsyncSessionLocal() as session:
        created = await ModelService(session).seed_initial_models()
        print(f"Seeded {created} model records")


if __name__ == "__main__":
    asyncio.run(main())
