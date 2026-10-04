from __future__ import annotations

from typing import Any

from app.ai.base import ModelAdapter
from app.core.exceptions import DomainError


class ImageModelAdapter(ModelAdapter):
    def validate_input(self, data: dict[str, Any]) -> None:
        if not isinstance(data.get("prompt"), str) or not data["prompt"].strip():
            raise DomainError("Image inference input requires a non-empty 'prompt'", code="invalid_input")

    async def generate(self, data: dict[str, Any]) -> dict[str, Any]:
        return {
            "type": "image",
            "images": [],
            "message": "Development mock: no image generated",
            "prompt": data["prompt"],
        }
