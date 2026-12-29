from __future__ import annotations

from functools import wraps
from flask import g, request
from app.extensions import db
from app.models.crm import User
from app.services.security import decode_access_token
from app.utils.errors import ApiError


def _extract_bearer_token() -> str | None:
    auth_header = request.headers.get("Authorization", "").strip()
    if auth_header.lower().startswith("bearer "):
        token = auth_header[7:].strip()
        return token or None
    return None


def require_auth(fn):
    """Require a valid authenticated user and populate g.current_user."""

    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = _extract_bearer_token()
        if not token:
            raise ApiError("unauthorized", "Authentication token is required", 401)

        claims = decode_access_token(token)
        if not claims:
            raise ApiError("unauthorized", "Invalid or expired authentication token", 401)

        user = db.session.get(User, claims["sub"])
        if user is None:
            raise ApiError("unauthorized", "User account no longer exists", 401)

        g.current_user = user
        return fn(*args, **kwargs)

    return wrapper


def require_roles(*allowed_roles: str):
    """Require an authenticated user whose role is in allowed_roles."""

    def decorator(fn):
        @wraps(fn)
        @require_auth
        def wrapper(*args, **kwargs):
            user: User = g.current_user
            if user.role not in allowed_roles:
                raise ApiError(
                    "forbidden",
                    "You do not have permission to access this resource",
                    403,
                )
            return fn(*args, **kwargs)

        return wrapper

    return decorator
