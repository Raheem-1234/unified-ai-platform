from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any

from app.db.models import AIModel


class ModelAdapter(ABC):
    """Provider-neutral model boundary; development implementations generate no real AI output."""

    def __init__(self, model: AIModel) -> None:
        self.model = model

    async def load(self) -> None:
        return None

    async def unload(self) -> None:
        return None

    @abstractmethod
    def validate_input(self, data: dict[str, Any]) -> None: ...

    @abstractmethod
    async def generate(self, data: dict[str, Any]) -> dict[str, Any]: ...
