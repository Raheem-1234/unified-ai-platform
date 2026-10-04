from __future__ import annotations

from typing import Any

from app.ai.base import ModelAdapter
from app.core.exceptions import DomainError


class TextModelAdapter(ModelAdapter):
    def validate_input(self, data: dict[str, Any]) -> None:
        if not isinstance(data.get("prompt", data.get("messages")), (str, list)):
            raise DomainError(
                "Text inference input requires a 'prompt' string or 'messages' list", code="invalid_input"
            )

    async def generate(self, data: dict[str, Any]) -> dict[str, Any]:
        prompt = data.get("prompt") or data.get("messages")
        return {"type": "text", "content": f"Development mock response for {self.model.name}", "input": prompt}
