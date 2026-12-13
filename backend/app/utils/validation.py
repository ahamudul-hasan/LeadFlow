from __future__ import annotations

from typing import TypeVar
from flask import request
from pydantic import BaseModel
from app.utils.errors import ApiError

ModelT = TypeVar("ModelT", bound=BaseModel)


def parse_json_body(schema: type[ModelT]) -> ModelT:
    """Parse and validate JSON request body against a Pydantic model without leaking inputs."""
    if not request.is_json:
        raise ApiError(
            code="invalid_content_type",
            message="Content-Type must be application/json",
            status_code=415,
        )

    raw_data = request.get_json(silent=True)
    if not isinstance(raw_data, dict):
        raise ApiError(
            code="invalid_json",
            message="Malformed or missing JSON object body",
            status_code=400,
        )

    return schema.model_validate(raw_data)
