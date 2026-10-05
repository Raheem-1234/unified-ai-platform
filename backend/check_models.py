"""Manually verify that each configured model returns provider text."""

from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv

from models_config import all_model_ids

load_dotenv(Path(__file__).resolve().parent / ".env", override=True)


def error_code(error: Exception) -> str:
    status = getattr(getattr(error, "response", None), "status_code", None)
    message = str(error).lower()
    if status == 401 or "401" in message:
        return "TOKEN_INVALID"
    if status == 403 or "403" in message:
        return "PERMISSION_DENIED"
    if status == 429 or "429" in message:
        return "RATE_LIMITED"
    if "unavailable" in message or "not found" in message or "loading" in message:
        return "MODEL_UNAVAILABLE"
    return "OTHER"


def main() -> None:
    token = os.environ.get("HF_TOKEN")
    if not token:
        print("FAIL TOKEN_MISSING")
        return
    try:
        from huggingface_hub import InferenceClient
    except Exception as error:
        print(f"FAIL OTHER {type(error).__name__}: {error}")
        return
    client = InferenceClient(token=token)
    for model_id in sorted(all_model_ids()):
        try:
            response = client.chat_completion(model=model_id, messages=[{"role": "user", "content": "Say hi"}], max_tokens=20)
            text = response.choices[0].message.content
            if not text:
                raise RuntimeError("Provider returned an empty response")
            print(f"OK {model_id}: {text[:80]}")
        except Exception as error:
            print(f"FAIL {model_id} {error_code(error)}")


if __name__ == "__main__":
    main()
