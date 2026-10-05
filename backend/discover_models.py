"""Discover and verify Hugging Face router models for the demo catalog."""

from __future__ import annotations

import json
import os
import re
from pathlib import Path
from urllib.request import Request, urlopen

from dotenv import load_dotenv

from models_config import MODELS_BY_ROLE, WORKING_MODELS_FILE

load_dotenv(Path(__file__).resolve().parent / ".env", override=True)

POPULAR_CHAT_CANDIDATES = [
    "Qwen/Qwen2.5-7B-Instruct",
    "Qwen/Qwen2.5-Math-7B-Instruct",
    "Qwen/Qwen3-8B",
    "meta-llama/Llama-3.2-3B-Instruct",
    "google/gemma-3-4b-it",
    "google/gemma-3-1b-it",
    "google/gemma-3-12b-it",
    "microsoft/Phi-3.5-mini-instruct",
    "mistralai/Mistral-7B-Instruct-v0.3",
    "HuggingFaceTB/SmolLM3-3B",
    "openai/gpt-oss-20b",
]


def configured_ids() -> list[str]:
    return list(dict.fromkeys(entry["id"] for models in MODELS_BY_ROLE.values() for entry in models))


def router_candidates(token: str) -> list[str]:
    request = Request("https://router.huggingface.co/v1/models", headers={"Authorization": f"Bearer {token}"})
    with urlopen(request, timeout=20) as response:  # noqa: S310 - fixed Hugging Face URL
        payload = json.loads(response.read().decode("utf-8"))
    records = payload.get("data", payload) if isinstance(payload, dict) else payload
    candidates: list[str] = []
    for record in records if isinstance(records, list) else []:
        model_id = record.get("id") if isinstance(record, dict) else None
        if isinstance(model_id, str) and "instruct" in model_id.lower() and re.search(r"(?:^|[-_/])(0?[1-7])b(?:[-_/]|$)", model_id.lower()):
            candidates.append(model_id)
    return candidates[:8]


def main() -> None:
    token = os.environ.get("HF_TOKEN")
    if not token:
        print("FAIL TOKEN_MISSING")
        return
    try:
        from huggingface_hub import InferenceClient
        candidates = list(dict.fromkeys([*configured_ids(), *POPULAR_CHAT_CANDIDATES, *router_candidates(token)]))
    except Exception as error:
        print(f"FAIL discovery {type(error).__name__}: {error}")
        return
    client = InferenceClient(token=token)
    working: list[str] = []
    for model_id in candidates:
        try:
            response = client.chat_completion(model=model_id, messages=[{"role": "user", "content": "Say hi"}], max_tokens=20)
            if response.choices[0].message.content:
                working.append(model_id)
                print(f"OK   {model_id}")
            else:
                print(f"FAIL {model_id}: empty response")
        except Exception as error:
            print(f"FAIL {model_id}: {type(error).__name__}: {error}")
    WORKING_MODELS_FILE.write_text(json.dumps({"models": working}, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
