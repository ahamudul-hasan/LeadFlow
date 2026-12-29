from __future__ import annotations

from flask import g, has_app_context
from app.extensions import db
from app.models.responsible_ai import AuditLog
from app.utils.logging_config import scrub_sensitive_text


def record_audit_log(
    action: str,
    entity_type: str,
    entity_id: str,
    details: str,
    user_id: str | None = None,
    actor_name: str | None = None,
    commit: bool = False,
) -> AuditLog:
    """Create an append-only audit log entry with automatic PII/secret scrubbing."""
    resolved_user_id = user_id
    resolved_actor = actor_name

    if resolved_user_id is None and has_app_context():
        current_user = getattr(g, "current_user", None)
        if current_user is not None:
            resolved_user_id = current_user.id
            resolved_actor = resolved_actor or current_user.name

    entry = AuditLog(
        user_id=resolved_user_id,
        actor_name=resolved_actor or "System",
        action=action,
        entity_type=entity_type,
        entity_id=str(entity_id),
        details=scrub_sensitive_text(details),
    )
    db.session.add(entry)
    if commit:
        db.session.commit()
    return entry
