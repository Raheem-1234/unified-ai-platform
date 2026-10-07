"""Local Ollama model catalog and low-cost routing policy."""

from __future__ import annotations

import re

FAST_MODELS = ("qwen3:4b-instruct-2507-q4_K_M", "hermes3:latest", "gemma3:4b")
MEDIUM_MODELS = ("qwen3:8b", "qwen2.5-coder:7b")
HEAVY_MODELS = ("qwen2.5-coder:14b", "gpt-oss:20b", "qwen3.5:35b")
VISION_MODELS = ("gemma3:4b",)
AUTO_ROUTER_MODELS = ("qwen3:4b-instruct-2507-q4_K_M",)

MODEL_INFO = {
    "qwen3:4b-instruct-2507-q4_K_M": ("Qwen3 4B Instruct", "Fast · 4B"),
    "hermes3:latest": ("Hermes 3", "Fast · 8B"),
    "gemma3:4b": ("Gemma 3 4B", "Vision · 4B"),
    "qwen3:8b": ("Qwen3 8B", "Medium · 8B"),
    "qwen2.5-coder:7b": ("Qwen2.5 Coder 7B", "Coding · 7B"),
    "qwen2.5-coder:14b": ("Qwen2.5 Coder 14B", "Deep coding · 14B"),
    "gpt-oss:20b": ("GPT-OSS 20B", "Reasoning · 20B"),
    "qwen3.5:35b": ("Qwen3.5 35B", "Heavy · 35B"),
}
INTERNAL_MODELS = tuple(MODEL_INFO)
LOCAL_MODEL_IDS = INTERNAL_MODELS


def model(model_id: str, reason: str) -> dict[str, object]:
    name, tier = MODEL_INFO[model_id]
    return {"id": model_id, "name": name, "reason": reason, "tier": tier, "local": {"ollama": model_id}}


def catalog(order: tuple[str, str, str], reasons: tuple[str, str, str]) -> list[dict[str, object]]:
    return [model(model_id, reason) for model_id, reason in zip(order, reasons, strict=True)]


MODELS_BY_ROLE = {
    "engineering": catalog(("qwen3.5:35b", "qwen2.5-coder:14b", "qwen3:8b"), ("Advanced reasoning for complex engineering tasks.", "Deep coding, debugging, and implementation plans.", "General technical reasoning and explanations.")),
    "doctor": catalog(("gemma3:4b", "qwen3:8b", "hermes3:latest"), ("Clear medical-style explanations; always verify clinical advice.", "Structured concepts and patient-education drafts.", "Fast definitions and concise refreshers.")),
    "architecture": catalog(("qwen3.5:35b", "qwen3:8b", "qwen3:4b-instruct-2507-q4_K_M"), ("Complex design briefs and planning constraints.", "Detailed design communication and analysis.", "Fast ideas and presentation notes.")),
    "writing": catalog(("qwen3:8b", "hermes3:latest", "qwen3:4b-instruct-2507-q4_K_M"), ("Long-form structure, editing, and tone adaptation.", "Fast drafting and revisions.", "Quick rewrites and outlines.")),
    "history": catalog(("qwen3:8b", "hermes3:latest", "qwen3:4b-instruct-2507-q4_K_M"), ("Detailed historical context and comparison.", "Clear summaries and factual refreshers.", "Quick study prompts and definitions.")),
    "student": catalog(("qwen3:4b-instruct-2507-q4_K_M", "gemma3:4b", "hermes3:latest"), ("Clear explanations and examples for coursework.", "Reasoned study guidance and visual input support.", "Fast revision prompts and definitions.")),
    "researcher": catalog(("gpt-oss:20b", "qwen3.5:35b", "qwen3:8b"), ("Advanced analysis and research framing.", "Very difficult multi-step reasoning.", "Clear synthesis of complex material.")),
    "designer": catalog(("gemma3:4b", "qwen3:8b", "qwen3:4b-instruct-2507-q4_K_M"), ("Visual and product-oriented critique.", "Detailed briefs and interaction analysis.", "Fast ideation and feedback.")),
    "writer": catalog(("qwen3:8b", "hermes3:latest", "qwen3:4b-instruct-2507-q4_K_M"), ("Long-form structure and polished writing.", "Fast drafting and revision.", "Quick concise rewrites.")),
}
PUBLIC_MANUAL_MODEL_OPTIONS = MODELS_BY_ROLE

ROLE_PROMPTS = {
    "engineering": "You are an engineering assistant. Be practical, accurate, and specific.",
    "doctor": "Give a clinical-style summary. End with: Not medical advice.",
    "architecture": "You are an architecture assistant. Balance creative design advice with practical constraints.",
    "writing": "Help with clear, engaging writing while preserving the requested tone.",
    "history": "Explain history accurately, distinguish evidence from interpretation, and include dates when useful.",
    "student": "Explain simply and include a short example.",
    "researcher": "Be evidence-minded, precise, and state uncertainty.",
    "designer": "Give practical, creative design-oriented suggestions.",
    "writer": "Help with clear, engaging writing while preserving the requested tone.",
}
VALID_ROLES = set(MODELS_BY_ROLE)
OCCUPATION_ALIASES = {
    "engineering": ("engineer", "engineering", "developer", "software", "programmer", "coding", "it "),
    "doctor": ("doctor", "medical", "medicine", "nurse", "healthcare", "health care", "clinical", "dentist"),
    "architecture": ("architect", "architecture", "interior", "urban planning", "construction"),
    "writing": ("writer", "writing", "author", "journalist", "copywriter", "content"),
    "history": ("history", "historian", "archaeology", "archaeologist"),
    "student": ("student", "school", "college", "university", "learner"),
    "designer": ("designer", "design", "ux", "ui", "product"),
    "researcher": ("research", "scientist", "analyst", "professor", "teacher"),
}
_GREETING = re.compile(r"^\s*(?:hi|hello|hey|thanks?|thank you|ok(?:ay)?|bye)[!.?\s]*$", re.IGNORECASE)
_CASUAL = re.compile(r"^\s*(?:how are you|tell me a joke|what can you do)[!.?\s]*$", re.IGNORECASE)
_SIMPLE = re.compile(r"^\s*(?:what is|define|explain|who is|when is|where is|how much is)\b.{0,120}$", re.IGNORECASE)
_CODING_TERMS = {"code", "debug", "bug", "python", "javascript", "typescript", "react", "fastapi", "sql", "function", "algorithm", "database"}
_ARCHITECTURE_TERMS = {"architecture", "system design", "distributed system", "distributed systems"}
_ADVANCED_TERMS = {"advanced reasoning", "deep reasoning", "complex reasoning", "prove", "formal proof", "root cause", "multi-step", "multi step", "transformer", "derive", "trade-off", "tradeoff"}
_ROUTER_TERMS = {"security", "migration", "research", "compare"}


def resolve_role(occupation: str) -> str:
    normalized = " ".join(occupation.lower().split())
    for role, aliases in OCCUPATION_ALIASES.items():
        if any(alias in normalized for alias in aliases):
            return role
    return "researcher"


def all_model_ids() -> set[str]:
    return set(INTERNAL_MODELS)


def models_for_role(role: str, installed_models: set[str] | None = None) -> list[dict[str, object]]:
    catalog_for_role = PUBLIC_MANUAL_MODEL_OPTIONS[role]
    if installed_models is None:
        return catalog_for_role
    return [entry for entry in catalog_for_role if str(entry["id"]) in installed_models]


def first_available(candidates: tuple[str, ...] | list[str], installed_models: set[str]) -> str | None:
    return next((model_id for model_id in candidates if model_id in installed_models), None)


def simple_model(installed_models: set[str]) -> str | None:
    return first_available(("hermes3:latest", "qwen3:4b-instruct-2507-q4_K_M", "gemma3:4b", "qwen3:8b"), installed_models)


def heuristic_model(message: str, installed_models: set[str]) -> str | None:
    """Return a direct low-cost choice, or None when the tiny router is needed."""
    normalized = " ".join(message.lower().split())
    words = normalized.split()
    if _GREETING.fullmatch(normalized) or _CASUAL.fullmatch(normalized):
        return simple_model(installed_models)
    if any(term in normalized for term in _CODING_TERMS):
        if len(words) > 80 or any(term in normalized for term in {"debug", "architecture", "migration", "security"}):
            return first_available(("qwen2.5-coder:14b", "qwen2.5-coder:7b", "qwen3:4b-instruct-2507-q4_K_M"), installed_models)
        return first_available(("qwen2.5-coder:7b", "qwen3:4b-instruct-2507-q4_K_M"), installed_models)
    if any(term in normalized for term in _ARCHITECTURE_TERMS):
        return first_available(("qwen3.5:35b", "gpt-oss:20b", "qwen3:8b", "qwen3:4b-instruct-2507-q4_K_M"), installed_models)
    if any(term in normalized for term in _ADVANCED_TERMS):
        return first_available(("gpt-oss:20b", "qwen3:8b", "qwen3:4b-instruct-2507-q4_K_M"), installed_models)
    if _SIMPLE.fullmatch(normalized):
        return first_available(("qwen3:4b-instruct-2507-q4_K_M", "qwen3:8b", "hermes3:latest"), installed_models)
    if any(term in normalized for term in _ROUTER_TERMS) or len(words) > 120:
        return None
    if len(words) <= 8:
        return simple_model(installed_models)
    return first_available(("qwen3:4b-instruct-2507-q4_K_M", "hermes3:latest", "qwen3:8b"), installed_models)


def fallback_chain(model_id: str, installed_models: set[str]) -> list[str]:
    if model_id == "qwen2.5-coder:14b":
        candidates = (model_id, "qwen2.5-coder:7b", "qwen3:4b-instruct-2507-q4_K_M")
    elif model_id == "qwen2.5-coder:7b":
        candidates = (model_id, "qwen3:4b-instruct-2507-q4_K_M")
    elif model_id == "qwen3.5:35b":
        candidates = (model_id, "gpt-oss:20b", "qwen3:8b", "qwen3:4b-instruct-2507-q4_K_M")
    elif model_id == "gpt-oss:20b":
        candidates = (model_id, "qwen3:8b", "qwen3:4b-instruct-2507-q4_K_M")
    elif model_id == "qwen3:8b":
        candidates = (model_id, "qwen3:4b-instruct-2507-q4_K_M", "hermes3:latest")
    elif model_id == "qwen3:4b-instruct-2507-q4_K_M":
        candidates = (model_id, "qwen3:8b", "hermes3:latest")
    else:
        candidates = (model_id, "qwen3:8b", "qwen3:4b-instruct-2507-q4_K_M", "hermes3:latest")
    return [candidate for candidate in candidates if candidate in installed_models]
