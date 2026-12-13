from __future__ import annotations

from typing import Any
from flask import Flask, g, jsonify
from pydantic import ValidationError
from werkzeug.exceptions import HTTPException


class ApiError(Exception):
    """Application-level HTTP error that serializes to a consistent, safe JSON envelope."""

    def __init__(
        self,
        code: str,
        message: str,
        status_code: int = 400,
        details: list[dict[str, str]] | None = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.status_code = status_code
        self.details = details or []


def error_response(
    code: str,
    message: str,
    status_code: int,
    details: list[dict[str, Any]] | None = None,
):
    payload: dict[str, Any] = {
        "error": {
            "code": code,
            "message": message,
        },
        "request_id": getattr(g, "request_id", None),
    }
    if details:
        payload["error"]["details"] = details
    return jsonify(payload), status_code


def register_error_handlers(app: Flask) -> None:
    """Register global handlers guaranteeing consistent JSON and zero raw PII/secret leaks."""

    @app.errorhandler(ApiError)
    def handle_api_error(err: ApiError):
        return error_response(err.code, err.message, err.status_code, err.details)

    @app.errorhandler(ValidationError)
    def handle_validation_error(err: ValidationError):
        # Intentionally omit err['input'] so raw message text or PII is never echoed back.
        safe_details = [
            {
                "field": ".".join(str(part) for part in item.get("loc", ())),
                "message": item.get("msg", "Invalid value"),
            }
            for item in err.errors()
        ]
        return error_response(
            code="validation_error",
            message="Request validation failed",
            status_code=422,
            details=safe_details,
        )

    @app.errorhandler(HTTPException)
    def handle_http_exception(err: HTTPException):
        code = (err.name or "http_error").lower().replace(" ", "_")
        return error_response(
            code=code,
            message=err.description or "Request failed",
            status_code=err.code or 400,
        )

    @app.errorhandler(Exception)
    def handle_unexpected_error(err: Exception):
        app.logger.error("Unhandled server exception type=%s", type(err).__name__)
        return error_response(
            code="internal_error",
            message="An unexpected error occurred",
            status_code=500,
        )
