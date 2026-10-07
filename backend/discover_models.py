"""Save configured models currently installed in the local Ollama daemon."""

from __future__ import annotations

import json
import os
from pathlib import Path

import httpx
from dotenv import load_dotenv

from models_config import all_model_ids

BACKEND_DIR = Path(__file__).resolve().parent
load_dotenv(BACKEND_DIR / ".env", override=True)
OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", "http://127.0.0.1:11434").rstrip("/")
WORKING_MODELS_FILE = BACKEND_DIR / "working_models.json"


def main() -> None:
    try:
        response = httpx.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
        response.raise_for_status()
        installed = {str(item.get("name")) for item in response.json().get("models", [])}
    except (httpx.HTTPError, ValueError) as error:
        print(f"FAIL OLLAMA_UNAVAILABLE: {type(error).__name__}: {error}")
        return

    available = sorted(all_model_ids().intersection(installed))
    WORKING_MODELS_FILE.write_text(json.dumps({"models": available}, indent=2), encoding="utf-8")
    for model_id in available:
        print(f"OK {model_id}")


if __name__ == "__main__":
    main()
