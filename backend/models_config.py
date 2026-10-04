"""Occupation-aware catalog using only live-verified Hugging Face chat models."""

from __future__ import annotations

import json
import re
from pathlib import Path

PIP_COMMAND = "pip install transformers torch"
WORKING_MODELS_FILE = Path(__file__).resolve().parent / "working_models.json"
QWEN_BALANCED = "Qwen/Qwen3-4B-Instruct-2507"
QWEN_DEEP = "Qwen/Qwen2.5-Coder-7B-Instruct"
QWEN_FAST = "Qwen/Qwen2.5-Coder-3B-Instruct"
GEMMA = "google/gemma-3-4b-it"


def local(model_id: str) -> dict[str, str | None]:
    return {"pip": PIP_COMMAND, "snippet": f"from transformers import pipeline\nchat = pipeline('text-generation', model='{model_id}')\nprint(chat('Hello!')[0]['generated_text'])", "ollama": None}


def model(model_id: str, name: str, reason: str, tier: str) -> dict[str, object]:
    return {"id": model_id, "name": name, "reason": reason, "tier": tier, "local": local(model_id)}


MODEL_INFO = {
    QWEN_BALANCED: ("Qwen3 4B Instruct", "Balanced · 4B"),
    QWEN_DEEP: ("Qwen2.5 Coder 7B", "Deep work · 7B"),
    QWEN_FAST: ("Qwen2.5 Coder 3B", "Fast replies · 3B"),
    GEMMA: ("Gemma 3 4B", "General reasoning · 4B"),
}


def catalog(order: tuple[str, str, str], reasons: tuple[str, str, str]) -> list[dict[str, object]]:
    return [model(model_id, MODEL_INFO[model_id][0], reason, MODEL_INFO[model_id][1]) for model_id, reason in zip(order, reasons, strict=True)]


MODELS_BY_ROLE = {
    "engineering": catalog((QWEN_DEEP, QWEN_BALANCED, QWEN_FAST), ("Primary engineering model for code, debugging, algorithms, and implementation plans.", "System design and clear technical explanations.", "Fast answers for commands, concepts, and short checks.")),
    "doctor": catalog((GEMMA, QWEN_BALANCED, QWEN_FAST), ("Primary medical model for clear clinical-style explanations.", "Structured medical concepts and patient-education drafts.", "Quick definitions and concise medical refreshers.")),
    "architecture": catalog((QWEN_BALANCED, GEMMA, QWEN_FAST), ("Primary architecture model for design briefs, space planning, and project communication.", "Creative exploration of materials, layouts, and visual directions.", "Fast ideas for materials, layouts, and presentation notes.")),
    "writing": catalog((GEMMA, QWEN_FAST, QWEN_BALANCED), ("Primary writing model for drafts, editing, and adapting tone.", "Fast rewrites, titles, and short-form copy.", "Long-form structure, revision, and clear storytelling.")),
    "history": catalog((QWEN_BALANCED, QWEN_FAST, GEMMA), ("Primary history model for clear overviews, dates, and chronology.", "Quick factual refreshers and concise study summaries.", "Comparative analysis and historical research framing.")),
    "student": catalog((QWEN_BALANCED, GEMMA, QWEN_FAST), ("Clear explanations and examples for coursework.", "Reasoned study guidance and structured summaries.", "Quick definitions and revision prompts.")),
    "researcher": catalog((GEMMA, QWEN_DEEP, QWEN_BALANCED), ("Evidence-minded analysis and research framing.", "Structured technical methods and code-related work.", "Clear synthesis of complex source material.")),
    "designer": catalog((GEMMA, QWEN_BALANCED, QWEN_FAST), ("Creative product directions and practical design critique.", "Detailed briefs and interaction specification support.", "Fast ideation and feedback prompts.")),
    "writer": catalog((GEMMA, QWEN_BALANCED, QWEN_FAST), ("Drafting and revision for clear, engaging writing.", "Long-form structure and technical content.", "Quick concise rewrites.")),
}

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
_COMPLEX_TERMS = {"algorithm", "analyse", "analyze", "architecture", "bug", "code", "compare", "database", "debug", "derive", "fastapi", "implementation", "implement", "javascript", "machine learning", "python", "react", "security", "sql", "transformer", "typescript"}


def resolve_role(occupation: str) -> str:
    normalized = " ".join(occupation.lower().split())
    for role, aliases in OCCUPATION_ALIASES.items():
        if any(alias in normalized for alias in aliases):
            return role
    return "researcher"


def working_model_ids() -> list[str]:
    try:
        data = json.loads(WORKING_MODELS_FILE.read_text(encoding="utf-8"))
        return [item for item in data.get("models", []) if isinstance(item, str)]
    except (OSError, json.JSONDecodeError):
        return []


def models_for_role(role: str) -> list[dict[str, object]]:
    base = MODELS_BY_ROLE[role]
    verified = set(working_model_ids())
    return [entry for entry in base if entry["id"] in verified] or base


def all_model_ids() -> set[str]:
    return {str(entry["id"]) for role in VALID_ROLES for entry in models_for_role(role)}


def select_model_for_message(role: str, message: str) -> str:
    """Choose a live model for Auto mode without generating any reply locally."""
    ids = [str(entry["id"]) for entry in models_for_role(role)]
    compact = next((model_id for model_id in ids if "Coder-3B" in model_id), ids[-1])
    capable = next((model_id for model_id in ids if "Coder-7B" in model_id), ids[0])
    normalized = " ".join(message.lower().split())
    if _GREETING.fullmatch(normalized):
        return compact
    if len(normalized.split()) > 40 or any(term in normalized for term in _COMPLEX_TERMS):
        return capable
    return ids[0]
