from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any

from app.db.models import Runtime


class RuntimeAdapter(ABC):
    """Provider-neutral boundary for where a model executes."""

    def __init__(self, runtime: Runtime) -> None:
        self.runtime = runtime

    @abstractmethod
    async def connect(self) -> None: ...

    @abstractmethod
    async def disconnect(self) -> None: ...

    @abstractmethod
    async def get_status(self) -> str: ...

    @abstractmethod
    async def get_hardware(self) -> dict[str, Any]: ...

    @abstractmethod
    async def load_model(self, model_identifier: str) -> None: ...

    @abstractmethod
    async def unload_model(self, model_identifier: str) -> None: ...

    @abstractmethod
    async def execute(self, payload: dict[str, Any]) -> dict[str, Any]: ...
