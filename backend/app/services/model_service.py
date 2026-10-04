from __future__ import annotations

from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundError
from app.db.models import AIModel
from app.domain.enums import ModelCategory
from app.repositories.model_repository import ModelRepository

INITIAL_MODELS: tuple[dict[str, object], ...] = (
    {
        "name": "TinyLlama Chat",
        "slug": "tinyllama-chat",
        "provider": "Hugging Face",
        "category": ModelCategory.TEXT,
        "description": "Compact text generation model for development workflows.",
        "model_identifier": "TinyLlama/TinyLlama-1.1B-Chat-v1.0",
        "version": "1.0",
        "capabilities": {"chat": True, "streaming": True},
        "hardware_requirements": {"min_ram_gb": 4},
    },
    {
        "name": "FLAN-T5 Small",
        "slug": "flan-t5-small",
        "provider": "Hugging Face",
        "category": ModelCategory.TEXT,
        "description": "Lightweight instruction-following text model.",
        "model_identifier": "google/flan-t5-small",
        "version": "1.0",
        "capabilities": {"text_to_text": True},
        "hardware_requirements": {"min_ram_gb": 2},
    },
    {
        "name": "Stable Diffusion Turbo",
        "slug": "stable-diffusion-turbo",
        "provider": "Hugging Face",
        "category": ModelCategory.IMAGE,
        "description": "Fast image-generation model metadata for future adapter execution.",
        "model_identifier": "stabilityai/sd-turbo",
        "version": "2.0",
        "capabilities": {"text_to_image": True},
        "hardware_requirements": {"min_vram_gb": 8},
    },
    {
        "name": "SDXL Turbo",
        "slug": "sdxl-turbo",
        "provider": "Hugging Face",
        "category": ModelCategory.IMAGE,
        "description": "Accelerated image-generation model metadata.",
        "model_identifier": "stabilityai/sdxl-turbo",
        "version": "1.0",
        "capabilities": {"text_to_image": True},
        "hardware_requirements": {"min_vram_gb": 10},
    },
    {
        "name": "SpeechT5 TTS",
        "slug": "speecht5-tts",
        "provider": "Hugging Face",
        "category": ModelCategory.AUDIO,
        "description": "Text-to-speech model metadata for adapter integration.",
        "model_identifier": "microsoft/speecht5_tts",
        "version": "1.0",
        "capabilities": {"text_to_speech": True},
        "hardware_requirements": {"min_ram_gb": 4},
    },
    {
        "name": "Whisper Tiny",
        "slug": "whisper-tiny",
        "provider": "Hugging Face",
        "category": ModelCategory.AUDIO,
        "description": "Compact speech recognition model metadata.",
        "model_identifier": "openai/whisper-tiny",
        "version": "1.0",
        "capabilities": {"speech_to_text": True},
        "hardware_requirements": {"min_ram_gb": 2},
    },
)


class ModelService:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db
        self.models = ModelRepository(db)

    async def list_models(self, category: ModelCategory | None = None) -> list[AIModel]:
        return await self.models.list_active(category)

    async def get_model(self, model_id: UUID) -> AIModel:
        model = await self.models.get_active(model_id)
        if not model:
            raise NotFoundError("Model")
        return model

    async def seed_initial_models(self) -> int:
        if await self.models.has_seed_data():
            return 0
        for payload in INITIAL_MODELS:
            self.db.add(AIModel(**payload))
        await self.db.commit()
        return len(INITIAL_MODELS)
