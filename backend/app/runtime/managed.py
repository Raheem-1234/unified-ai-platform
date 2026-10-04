from __future__ import annotations

from typing import Any

from app.runtime.base import RuntimeAdapter


class ManagedRuntimeAdapter(RuntimeAdapter):
    """Development placeholder for future managed compute providers."""

    async def connect(self) -> None:
        return None

    async def disconnect(self) -> None:
        return None

    async def get_status(self) -> str:
        return self.runtime.status.value

    async def get_hardware(self) -> dict[str, Any]:
        return self.runtime.hardware

    async def load_model(self, model_identifier: str) -> None:
        return None

    async def unload_model(self, model_identifier: str) -> None:
        return None

    async def execute(self, payload: dict[str, Any]) -> dict[str, Any]:
        return {"runtime": "managed", "development": True, "payload_accepted": bool(payload)}
