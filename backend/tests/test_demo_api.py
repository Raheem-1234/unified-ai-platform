import json

import httpx
import pytest
from fastapi.testclient import TestClient

import demo_api
from models_config import INTERNAL_MODELS, LOCAL_MODEL_IDS, fallback_chain, heuristic_model, models_for_role

INSTALLED_MODELS = set(LOCAL_MODEL_IDS)
ORIGINAL_REFRESH_OLLAMA_MODELS = demo_api.refresh_ollama_models


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setattr(demo_api, "refresh_ollama_models", lambda: set(INSTALLED_MODELS))
    demo_api.app.dependency_overrides[demo_api.current_user] = lambda: {"role": "engineering"}
    with TestClient(demo_api.app) as test_client:
        yield test_client
    demo_api.app.dependency_overrides.clear()


@pytest.mark.parametrize(
    ("message", "expected"),
    [
        ("Hello!", "hermes3:latest"),
        ("Explain how photosynthesis works.", "qwen3:4b-instruct-2507-q4_K_M"),
        ("Write a Python function to reverse a string.", "qwen2.5-coder:7b"),
        ("Debug this Python API and identify the root cause.", "qwen2.5-coder:14b"),
        ("Prove this formal theorem and derive its consequences.", "gpt-oss:20b"),
        ("Design a very difficult distributed systems architecture for a payments API.", "qwen3.5:35b"),
    ],
)
def test_auto_heuristics_select_expected_model(message: str, expected: str) -> None:
    assert heuristic_model(message, INSTALLED_MODELS) == expected


def test_auto_uses_only_qwen4b_as_router(monkeypatch: pytest.MonkeyPatch) -> None:
    requests: list[tuple[str, list[dict[str, str]], int]] = []

    def route(model_id: str, messages: list[dict[str, str]], *, temperature: float, max_tokens: int) -> tuple[str, str]:
        requests.append((model_id, messages, max_tokens))
        return json.dumps({"model": "gpt-oss:20b", "complexity": "heavy", "task": "research"}), "stop"

    monkeypatch.setattr(demo_api, "ollama_chat", route)
    selected = demo_api.select_auto_model("researcher", "Compare and research the long-term impact of two competing scientific explanations.", INSTALLED_MODELS)

    assert selected == "gpt-oss:20b"
    assert len(requests) == 1
    assert requests[0][0] == "qwen3:4b-instruct-2507-q4_K_M"
    assert requests[0][2] == 96
    router_request = json.loads(requests[0][1][1]["content"])
    assert set(router_request["allowed_models"]) == INSTALLED_MODELS
    assert "chain-of-thought" in requests[0][1][0]["content"]


def test_short_compare_request_uses_router(monkeypatch: pytest.MonkeyPatch) -> None:
    requests: list[str] = []
    monkeypatch.setattr(demo_api, "ollama_chat", lambda model_id, *args, **kwargs: requests.append(model_id) or ('{"model":"gpt-oss:20b"}', "stop"))
    assert demo_api.select_auto_model("researcher", "Compare solar and wind power.", INSTALLED_MODELS) == "gpt-oss:20b"
    assert requests == ["qwen3:4b-instruct-2507-q4_K_M"]


def test_auto_ignores_router_choice_outside_allowlist(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(demo_api, "ollama_chat", lambda *args, **kwargs: ('{"model":"remote/model"}', "stop"))
    assert demo_api.select_auto_model(
        "researcher", "Compare and research the long-term impact of two competing scientific explanations.", INSTALLED_MODELS
    ) == "gpt-oss:20b"


def test_auto_image_selection_uses_gemma_without_router(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(demo_api, "ollama_chat", lambda *args, **kwargs: pytest.fail("vision routing called the LLM router"))
    assert demo_api.select_auto_model("engineering", "Describe this image", INSTALLED_MODELS, has_images=True) == "gemma3:4b"


def test_chat_sends_images_to_selected_ollama_model(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    ollama_requests: list[tuple[str, list[dict[str, object]]]] = []

    def respond(model_id: str, messages: list[dict[str, object]], *, temperature: float, max_tokens: int) -> tuple[str, str]:
        ollama_requests.append((model_id, messages))
        return "A local image description.", "stop"

    monkeypatch.setattr(demo_api, "ollama_chat", respond)
    response = client.post("/chat", json={"model": "auto", "message": "Describe this image.", "images": ["aGVsbG8="], "role": "engineering"})

    assert response.json()["ok"] is True
    assert response.json()["model_used"] == "gemma3:4b"
    assert ollama_requests[0][0] == "gemma3:4b"
    assert ollama_requests[0][1][1]["images"] == ["aGVsbG8="]


def test_manual_model_is_called_first_and_fallbacks_without_router(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    attempted: list[str] = []

    def complete(model_id: str, role: str, message: str) -> str:
        attempted.append(model_id)
        if len(attempted) == 1:
            raise RuntimeError("selected model failed")
        return "Local response"

    monkeypatch.setattr(demo_api, "complete_model_response", complete)
    monkeypatch.setattr(demo_api, "select_auto_model", lambda *args: pytest.fail("manual selection called Auto router"))

    response = client.post("/chat", json={"model": "qwen2.5-coder:14b", "message": "please help", "role": "engineering"})

    assert response.json()["ok"] is True
    assert response.json()["text"] == "Local response"
    assert response.json()["model_used"] == "qwen2.5-coder:7b"
    assert isinstance(response.json()["latency_ms"], int)
    assert attempted == ["qwen2.5-coder:14b", "qwen2.5-coder:7b"]


def test_missing_manual_model_uses_local_fallback(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(demo_api, "refresh_ollama_models", lambda: {"qwen2.5-coder:7b", "qwen3:4b-instruct-2507-q4_K_M"})
    attempted: list[str] = []
    monkeypatch.setattr(demo_api, "complete_model_response", lambda model_id, role, message: attempted.append(model_id) or "Fallback response")

    response = client.post("/chat", json={"model": "qwen2.5-coder:14b", "message": "analyze this", "role": "engineering"})

    assert response.json()["ok"] is True
    assert response.json()["model_used"] == "qwen2.5-coder:7b"
    assert attempted == ["qwen2.5-coder:7b"]


def test_manual_missing_model_without_fallback_returns_clean_error(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(demo_api, "refresh_ollama_models", lambda: {"qwen2.5-coder:7b"})
    response = client.post("/chat", json={"model": "qwen3.5:35b", "message": "analyze this", "role": "engineering"})
    assert response.json() == {
        "ok": False,
        "code": "MODEL_NOT_INSTALLED",
        "message": "The selected model and its local fallbacks are not installed.",
    }


def test_ollama_unavailable_returns_friendly_error(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    def unavailable(*args: object, **kwargs: object) -> None:
        raise httpx.ConnectError("connection refused")

    monkeypatch.setattr(demo_api, "refresh_ollama_models", ORIGINAL_REFRESH_OLLAMA_MODELS)
    monkeypatch.setattr(demo_api.httpx, "get", unavailable)
    response = client.post("/chat", json={"model": "auto", "message": "Hello!", "role": "engineering"})
    assert response.json() == {
        "ok": False,
        "code": "OLLAMA_UNAVAILABLE",
        "message": "Ollama is not running. Start Ollama and try again.",
    }


def test_recommendations_only_include_public_role_options(client: TestClient) -> None:
    response = client.get("/models/recommend", params={"role": "engineering"})
    assert [item["id"] for item in response.json()] == [
        "qwen3.5:35b",
        "qwen2.5-coder:14b",
        "qwen3:8b",
    ]
    assert {item["id"] for item in response.json()} < INSTALLED_MODELS


def test_engineering_manual_models_are_top_three_in_product_order() -> None:
    assert [item["id"] for item in models_for_role("engineering")] == [
        "qwen3.5:35b",
        "qwen2.5-coder:14b",
        "qwen3:8b",
    ]


def test_backend_keeps_all_installed_models_internal(client: TestClient) -> None:
    assert demo_api.refresh_ollama_models() == set(INTERNAL_MODELS)


def test_health_does_not_expose_installed_model_registry(client: TestClient) -> None:
    response = client.get("/health")
    assert response.status_code == 200
    assert "available_local_models" not in response.json()


def test_manual_selection_is_limited_to_public_role_options(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(demo_api, "complete_model_response", lambda *args: pytest.fail("hidden model was invoked"))
    response = client.post("/chat", json={"model": "gpt-oss:20b", "message": "analyze this", "role": "engineering"})
    assert response.status_code == 422


def test_coding_fallback_order_is_small_and_local() -> None:
    assert fallback_chain("qwen2.5-coder:14b", INSTALLED_MODELS) == [
        "qwen2.5-coder:14b",
        "qwen2.5-coder:7b",
        "qwen3:4b-instruct-2507-q4_K_M",
    ]
