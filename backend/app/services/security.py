from __future__ import annotations

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError
from flask import current_app
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer

_password_hasher = PasswordHasher()


def hash_password(plain_password: str) -> str:
    """Hash a plaintext password using Argon2id."""
    return _password_hasher.hash(plain_password)


def verify_password(password_hash: str, plain_password: str) -> bool:
    """Verify a plaintext password against a stored Argon2 hash."""
    if not password_hash or not plain_password:
        return False
    try:
        return _password_hasher.verify(password_hash, plain_password)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


def _token_serializer() -> URLSafeTimedSerializer:
    secret_key = current_app.config["SECRET_KEY"]
    return URLSafeTimedSerializer(secret_key=secret_key, salt="leadflow-auth-token")


def create_access_token(user_id: str, role: str) -> str:
    """Generate a signed timed token containing user id and role."""
    return _token_serializer().dumps({"sub": user_id, "role": role})


def decode_access_token(token: str, max_age_seconds: int | None = None) -> dict[str, str] | None:
    """Validate and decode a signed token; returns None when invalid or expired."""
    if not token:
        return None
    ttl = max_age_seconds or int(current_app.config.get("AUTH_TOKEN_TTL_SECONDS", 86400))
    try:
        data = _token_serializer().loads(token, max_age=ttl)
    except (BadSignature, SignatureExpired):
        return None
    if not isinstance(data, dict) or "sub" not in data:
        return None
    return {"sub": str(data["sub"]), "role": str(data.get("role", "staff"))}
