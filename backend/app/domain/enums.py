from enum import StrEnum


class ModelCategory(StrEnum):
    TEXT = "TEXT"
    IMAGE = "IMAGE"
    AUDIO = "AUDIO"


class RuntimeType(StrEnum):
    LOCAL = "LOCAL"
    MANAGED = "MANAGED"


class RuntimeStatus(StrEnum):
    DISCONNECTED = "DISCONNECTED"
    CONNECTING = "CONNECTING"
    CONNECTED = "CONNECTED"
    STARTING = "STARTING"
    LOADING_MODEL = "LOADING_MODEL"
    READY = "READY"
    BUSY = "BUSY"
    STOPPING = "STOPPING"
    ERROR = "ERROR"


class InferenceStatus(StrEnum):
    QUEUED = "QUEUED"
    STARTING = "STARTING"
    LOADING_MODEL = "LOADING_MODEL"
    RUNNING = "RUNNING"
    STREAMING = "STREAMING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"
    CANCELLED = "CANCELLED"


class MessageRole(StrEnum):
    SYSTEM = "system"
    USER = "user"
    ASSISTANT = "assistant"
    TOOL = "tool"
