"""Minimal standalone API for the college-presentation demo."""

from __future__ import annotations

import base64
import hashlib
import json
import logging
import os
import re
import secrets
import threading
import time
from pathlib import Path

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import httpx
from pydantic import BaseModel, EmailStr, Field

from models_config import AUTO_ROUTER_MODELS, INTERNAL_MODELS, ROLE_PROMPTS, VALID_ROLES, VISION_MODELS, all_model_ids, fallback_chain, first_available, heuristic_model, models_for_role, resolve_role

load_dotenv(Path(__file__).resolve().parent / ".env", override=True)
logger = logging.getLogger("demo_api")
USERS_FILE = Path(__file__).resolve().parent / "users.json"
LOCK = threading.Lock()
MAX_RESPONSE_TOKENS = 1600
MAX_CONTINUATIONS = 3
OLLAMA_BASE_URL = os.environ.get("OLLAMA_BASE_URL", "http://127.0.0.1:11434").rstrip("/")
OLLAMA_TIMEOUT_SECONDS = 300
INSTALLED_OLLAMA_MODELS: set[str] = set()

app = FastAPI(title="NEXORA AI Demo API")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"], allow_credentials=False, allow_methods=["GET", "POST", "OPTIONS"], allow_headers=["Authorization", "Content-Type"])


class SignupRequest(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class RoleRequest(BaseModel):
    occupation: str | None = Field(default=None, min_length=2, max_length=100)
    role: str | None = Field(default=None, min_length=2, max_length=100)


class ChatRequest(BaseModel):
    model: str
    message: str = Field(min_length=1, max_length=6000)
    role: str
    images: list[str] = Field(default_factory=list, max_length=4)


def read_users() -> list[dict[str, object]]:
    if not USERS_FILE.exists():
        return []
    try:
        return json.loads(USERS_FILE.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return []


def write_users(users: list[dict[str, object]]) -> None:
    temporary = USERS_FILE.with_suffix(".tmp")
    temporary.write_text(json.dumps(users, indent=2), encoding="utf-8")
    temporary.replace(USERS_FILE)


def hash_password(password: str, salt: bytes | None = None) -> tuple[str, str]:
    salt = salt or secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=2**14, r=8, p=1)
    return base64.b64encode(salt).decode(), base64.b64encode(digest).decode()


def verify_password(password: str, salt: str, password_hash: str) -> bool:
    _, expected = hash_password(password, base64.b64decode(salt))
    return secrets.compare_digest(expected, password_hash)


def current_user(authorization: str | None = Header(default=None)) -> dict[str, object]:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Please sign in to continue.")
    with LOCK:
        user = next((item for item in read_users() if item.get("token") == authorization.removeprefix("Bearer ")), None)
    if not user:
        raise HTTPException(401, "Your session has expired. Please sign in again.")
    return user


def refresh_ollama_models() -> set[str]:
    """Refresh the configured models available from the local Ollama daemon."""
    global INSTALLED_OLLAMA_MODELS
    try:
        response = httpx.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
        response.raise_for_status()
        available = {str(item.get("name")) for item in response.json().get("models", [])}
        INSTALLED_OLLAMA_MODELS = available.intersection(all_model_ids())
    except (httpx.HTTPError, ValueError) as error:
        logger.warning("Ollama model discovery failed: %s: %s", type(error).__name__, error)
        INSTALLED_OLLAMA_MODELS = set()
    return INSTALLED_OLLAMA_MODELS


def ollama_error(error: Exception) -> tuple[str, str]:
    logger.error("Ollama error %s: %s", type(error).__name__, error)
    if isinstance(error, (httpx.ConnectError, httpx.ConnectTimeout)):
        return "OLLAMA_UNAVAILABLE", "Ollama is not running. Start Ollama and try again."
    status = getattr(getattr(error, "response", None), "status_code", None)
    message = str(error).lower()
    if status == 404 or "not found" in message or "model" in message and "not" in message:
        return "MODEL_NOT_INSTALLED", "The selected local model is not installed."
    if isinstance(error, httpx.TimeoutException):
        return "OLLAMA_TIMEOUT", "The local model took too long to respond. Try again or choose a smaller model."
    return "OLLAMA_ERROR", "The local model could not complete this request."


def ollama_chat(model_id: str, messages: list[dict[str, object]], *, temperature: float, max_tokens: int) -> tuple[str, str]:
    response = httpx.post(
        f"{OLLAMA_BASE_URL}/api/chat",
        json={"model": model_id, "messages": messages, "stream": False, "think": False, "options": {"temperature": temperature, "num_predict": max_tokens}},
        timeout=OLLAMA_TIMEOUT_SECONDS,
    )
    response.raise_for_status()
    data = response.json()
    text = str(data.get("message", {}).get("content", "")).strip()
    if not text:
        raise RuntimeError("Ollama returned an empty model response")
    return text, str(data.get("done_reason", ""))


def complete_model_response(model_id: str, role: str, message: str, images: list[str] | None = None) -> str:
    """Return only a complete response generated by the selected local model."""
    user_message: dict[str, object] = {"role": "user", "content": message}
    if images:
        user_message["images"] = images
    messages: list[dict[str, object]] = [
        {
            "role": "system",
            "content": (
                f"{ROLE_PROMPTS[role]} Give a complete, naturally concluded answer. "
                "Never stop mid-sentence or mid-section. Keep the answer under 900 words."
            ),
        },
        user_message,
    ]
    answer = ""

    for attempt in range(MAX_CONTINUATIONS + 1):
        text, done_reason = ollama_chat(model_id, messages, temperature=0.7, max_tokens=MAX_RESPONSE_TOKENS)
        separator = "" if not answer or answer[-1].isspace() or text[0].isspace() or text[0] in ".,;:!?)]}" else " "
        answer = f"{answer}{separator}{text}"
        messages.append({"role": "assistant", "content": text})

        if "length" not in done_reason.lower():
            return answer
        if attempt == MAX_CONTINUATIONS:
            raise RuntimeError("Provider stopped the response before it could be completed")
        messages.append(
            {
                "role": "user",
                "content": "Continue exactly from where you stopped. Do not repeat any text; finish the answer naturally.",
            }
        )

    raise RuntimeError("Provider could not complete the response")


def select_auto_model(role: str, message: str, installed_models: set[str], *, has_images: bool = False) -> str | None:
    if has_images:
        return first_available(VISION_MODELS, installed_models)
    direct = heuristic_model(message, installed_models)
    if direct:
        return direct
    router_model = first_available(AUTO_ROUTER_MODELS, installed_models)
    fallback = first_available(tuple(str(entry["id"]) for entry in models_for_role(role)), installed_models)
    if not router_model:
        return fallback
    allowed = [model_id for model_id in INTERNAL_MODELS if model_id in installed_models]
    router_messages = [
        {"role": "system", "content": "Classify only task, complexity, and model. Return only compact JSON with exactly those keys. Do not include explanations, reasoning, or chain-of-thought."},
        {"role": "user", "content": json.dumps({"allowed_models": allowed, "request": message, "schema": {"model": "allowed model id", "complexity": "simple|medium|heavy", "task": "general|coding|reasoning|research|vision"}})},
    ]
    try:
        routing_text, _ = ollama_chat(router_model, router_messages, temperature=0, max_tokens=96)
        match = re.search(r"\{.*\}", routing_text, flags=re.DOTALL)
        route = json.loads(match.group(0) if match else routing_text)
        selected = route.get("model") if isinstance(route, dict) else None
        return selected if selected in allowed else fallback
    except Exception as error:
        logger.warning("Auto router failed; using deterministic fallback: %s", error)
        return fallback


@app.on_event("startup")
def discover_ollama_models_at_startup() -> None:
    refresh_ollama_models()


@app.get("/health")
def health() -> dict[str, object]:
    installed_models = refresh_ollama_models()
    return {"status": "ok", "ollama_available": bool(installed_models)}


@app.post("/auth/signup")
def signup(payload: SignupRequest) -> dict[str, str | None]:
    with LOCK:
        users = read_users()
        if any(item["email"].lower() == payload.email.lower() for item in users):
            raise HTTPException(409, "An account with this email already exists.")
        salt, password_hash = hash_password(payload.password)
        token = secrets.token_urlsafe(32)
        users.append({"name": payload.name, "email": payload.email.lower(), "salt": salt, "password_hash": password_hash, "token": token, "role": None})
        write_users(users)
    return {"token": token, "name": payload.name}


@app.post("/auth/login")
def login(payload: LoginRequest) -> dict[str, str | None]:
    with LOCK:
        users = read_users()
        user = next((item for item in users if item["email"].lower() == payload.email.lower()), None)
        if not user or not verify_password(payload.password, str(user["salt"]), str(user["password_hash"])):
            raise HTTPException(401, "Incorrect email or password.")
        user["token"] = secrets.token_urlsafe(32)
        write_users(users)
    return {"token": user["token"], "name": user["name"], "role": user.get("role"), "occupation": user.get("occupation")}


@app.post("/auth/role")
def save_role(payload: RoleRequest, user: dict[str, str | None] = Depends(current_user)) -> dict[str, str]:
    occupation = (payload.occupation or payload.role or "").strip()
    if not occupation:
        raise HTTPException(422, "Enter your occupation or field of work.")
    role = payload.role.lower() if payload.role and payload.role.lower() in VALID_ROLES else resolve_role(occupation)
    with LOCK:
        users = read_users()
        stored = next(item for item in users if item.get("email") == user["email"])
        stored["role"] = role
        stored["occupation"] = occupation
        write_users(users)
    return {"role": role, "occupation": occupation}


@app.get("/models/recommend")
def recommend(role: str) -> list[dict[str, object]]:
    role = role.lower()
    if role not in VALID_ROLES:
        raise HTTPException(422, "Choose one of the available roles.")
    installed_models = refresh_ollama_models()
    if not installed_models:
        raise HTTPException(503, "Ollama is not running. Start Ollama and try again.")
    return models_for_role(role, installed_models)


@app.post("/chat")
def chat(payload: ChatRequest, user: dict[str, object] = Depends(current_user)) -> dict[str, str | int | bool]:
    role = payload.role.lower()
    if role not in VALID_ROLES or user.get("role") != role:
        raise HTTPException(403, "Choose your role before starting a chat.")
    installed_models = refresh_ollama_models()
    if not installed_models:
        return {"ok": False, "code": "OLLAMA_UNAVAILABLE", "message": "Ollama is not running. Start Ollama and try again."}
    if any(not image or re.fullmatch(r"[A-Za-z0-9+/]*={0,2}", image) is None for image in payload.images):
        raise HTTPException(422, "Images must be valid base64 data.")
    if any(len(image) > 7_000_000 for image in payload.images):
        raise HTTPException(413, "Each image must be smaller than 5 MB.")
    public_model_ids = {str(entry["id"]) for entry in models_for_role(role)}
    if payload.model != "auto" and payload.model not in public_model_ids:
        raise HTTPException(422, "Please choose a model available for manual selection.")
    requested_model = select_auto_model(role, payload.message, installed_models, has_images=bool(payload.images)) if payload.model == "auto" else payload.model
    if not requested_model:
        return {"ok": False, "code": "MODEL_NOT_INSTALLED", "message": "No compatible local model is installed."}
    candidates = fallback_chain(requested_model, installed_models)
    if not candidates:
        return {"ok": False, "code": "MODEL_NOT_INSTALLED", "message": "The selected model and its local fallbacks are not installed."}
    last_error: tuple[str, str] | None = None
    for model_id in candidates:
        started = time.perf_counter()
        try:
            text = complete_model_response(model_id, role, payload.message, payload.images) if payload.images else complete_model_response(model_id, role, payload.message)
            return {"ok": True, "text": text, "model_used": model_id, "latency_ms": round((time.perf_counter() - started) * 1000)}
        except Exception as error:
            last_error = ollama_error(error)
    code, message = last_error or ("OLLAMA_ERROR", "The local model could not complete this request.")
    return {"ok": False, "code": code, "message": message}
