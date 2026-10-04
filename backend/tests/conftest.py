import asyncio
import os
from collections.abc import AsyncGenerator, Generator

os.environ.setdefault("JWT_SECRET", "test-secret-that-is-long-enough-for-jwt-signing")
os.environ.setdefault("DATABASE_URL", "sqlite+aiosqlite:///./test-unified-ai.db")
os.environ.setdefault("ENVIRONMENT", "test")

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.db.base import Base
from app.db.session import get_db
from app.main import app
from app.services.model_service import ModelService

test_engine = create_async_engine("sqlite+aiosqlite:///./test-unified-ai.db")
TestingSessionLocal = async_sessionmaker(test_engine, expire_on_commit=False, class_=AsyncSession)


async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
    async with TestingSessionLocal() as session:
        yield session


@pytest.fixture(scope="session", autouse=True)
def initialise_database() -> Generator[None, None, None]:
    async def initialise() -> None:
        async with test_engine.begin() as connection:
            await connection.run_sync(Base.metadata.drop_all)
            await connection.run_sync(Base.metadata.create_all)
        async with TestingSessionLocal() as session:
            await ModelService(session).seed_initial_models()

    asyncio.run(initialise())
    yield
    asyncio.run(test_engine.dispose())


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
