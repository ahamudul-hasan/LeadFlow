from __future__ import annotations

from typing import Literal
from flask import Blueprint, g, jsonify
from pydantic import BaseModel, Field
from sqlalchemy import select
from app.extensions import db
from app.models.crm import User
from app.services.audit import record_audit_log
from app.services.security import create_access_token, hash_password, verify_password
from app.services.serializers import serialize_user
from app.utils.auth_guard import require_auth, require_roles
from app.utils.errors import ApiError
from app.utils.rate_limit import rate_limit
from app.utils.validation import parse_json_body

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=6, max_length=256)


class CreateUserRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=8, max_length=256)
    role: Literal["admin", "staff"] = "staff"


class UpdateRoleRequest(BaseModel):
    role: Literal["admin", "staff"]


@auth_bp.get("/status")
def auth_status():
    return jsonify({"feature": "auth", "status": "configured"}), 200


@auth_bp.post("/login")
@rate_limit(max_requests=5, window_seconds=60, key_prefix="auth_login")
def login():
    body = parse_json_body(LoginRequest)
    normalized_email = body.email.strip().lower()
    user = db.session.execute(
        select(User).where(User.email == normalized_email)
    ).scalar_one_or_none()

    if user is None or not verify_password(user.password_hash, body.password):
        record_audit_log(
            action="user.login_failed",
            entity_type="user",
            entity_id=user.id if user else "unknown",
            details="Failed login attempt.",
            user_id=None,
            actor_name="System",
            commit=True,
        )
        raise ApiError("invalid_credentials", "Invalid email or password", 401)

    token = create_access_token(user.id, user.role)
    record_audit_log(
        action="user.login",
        entity_type="user",
        entity_id=user.id,
        details=f"User signed in with role={user.role}.",
        user_id=user.id,
        actor_name=user.name,
        commit=True,
    )
    return jsonify({"token": token, "user": serialize_user(user)}), 200


@auth_bp.post("/logout")
@require_auth
def logout():
    user: User = g.current_user
    record_audit_log(
        action="user.logout",
        entity_type="user",
        entity_id=user.id,
        details="User signed out.",
        commit=True,
    )
    return jsonify({"status": "ok"}), 200


@auth_bp.get("/me")
@require_auth
def get_me():
    return jsonify({"user": serialize_user(g.current_user)}), 200


@auth_bp.get("/users")
@require_roles("admin")
def list_users():
    users = db.session.execute(select(User).order_by(User.created_at.asc())).scalars().all()
    return jsonify({"users": [serialize_user(u) for u in users]}), 200


@auth_bp.post("/users")
@require_roles("admin")
@rate_limit(max_requests=20, window_seconds=60, key_prefix="admin_create_user")
def create_user():
    body = parse_json_body(CreateUserRequest)
    normalized_email = body.email.strip().lower()
    if "@" not in normalized_email:
        raise ApiError("validation_error", "Valid email address is required", 422)

    existing = db.session.execute(
        select(User).where(User.email == normalized_email)
    ).scalar_one_or_none()
    if existing is not None:
        raise ApiError("email_exists", "A user with that email already exists", 409)

    new_user = User(
        name=body.name.strip(),
        email=normalized_email,
        password_hash=hash_password(body.password),
        role=body.role,
    )
    db.session.add(new_user)
    db.session.flush()

    record_audit_log(
        action="user.created",
        entity_type="user",
        entity_id=new_user.id,
        details=f"Created user account with role={new_user.role}.",
    )
    db.session.commit()
    return jsonify({"user": serialize_user(new_user)}), 201


@auth_bp.patch("/users/<user_id>/role")
@require_roles("admin")
def update_user_role(user_id: str):
    body = parse_json_body(UpdateRoleRequest)
    target = db.session.get(User, user_id)
    if target is None:
        raise ApiError("not_found", "User not found", 404)

    old_role = target.role
    target.role = body.role
    record_audit_log(
        action="user.role_updated",
        entity_type="user",
        entity_id=target.id,
        details=f"Changed user role from {old_role} to {body.role}.",
    )
    db.session.commit()
    return jsonify({"user": serialize_user(target)}), 200
