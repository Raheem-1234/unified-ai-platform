from __future__ import annotations

from typing import Any

from app.ai.base import ModelAdapter
from app.core.exceptions import DomainError


class AudioModelAdapter(ModelAdapter):
    def validate_input(self, data: dict[str, Any]) -> None:
        if not isinstance(data.get("text"), str) or not data["text"].strip():
            raise DomainError("Audio inference input requires non-empty 'text'", code="invalid_input")

    async def generate(self, data: dict[str, Any]) -> dict[str, Any]:
        return {
            "type": "audio",
            "audio_url": None,
            "message": "Development mock: no audio generated",
            "text": data["text"],
        }
