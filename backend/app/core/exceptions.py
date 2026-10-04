from __future__ import annotations

from typing import Any


class DomainError(Exception):
    """Safe business error that can be exposed through the API."""

    def __init__(
        self, message: str, *, status_code: int = 400, code: str = "domain_error", details: Any = None
    ) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.code = code
        self.details = details


class NotFoundError(DomainError):
    def __init__(self, resource: str) -> None:
        super().__init__(f"{resource} was not found", status_code=404, code="not_found")


class ForbiddenError(DomainError):
    def __init__(self, message: str = "You do not have access to this resource") -> None:
        super().__init__(message, status_code=403, code="forbidden")


class ConflictError(DomainError):
    def __init__(self, message: str) -> None:
        super().__init__(message, status_code=409, code="conflict")
