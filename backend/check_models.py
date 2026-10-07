"""Check which configured local models are installed in Ollama."""

from __future__ import annotations

import os
from pathlib import Path

import httpx
from dotenv import load_dotenv

from models_config import all_model_ids

load_dotenv(Path(__file__).resolve().parent / ".env", override=True)
OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", "http://127.0.0.1:11434").rstrip("/")


def main() -> None:
    try:
        response = httpx.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
        response.raise_for_status()
        installed = {str(item.get("name")) for item in response.json().get("models", [])}
    except (httpx.HTTPError, ValueError) as error:
        print(f"FAIL OLLAMA_UNAVAILABLE: {type(error).__name__}: {error}")
        return

    for model_id in sorted(all_model_ids()):
        print(f"{'OK' if model_id in installed else 'MISSING'} {model_id}")


if __name__ == "__main__":
    main()
