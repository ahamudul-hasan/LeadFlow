from __future__ import annotations

from flask import Blueprint, jsonify, request
from sqlalchemy import select
from app.extensions import db
from app.models.responsible_ai import AuditLog
from app.services.serializers import serialize_audit_log
from app.utils.auth_guard import require_roles

audit_bp = Blueprint("audit", __name__, url_prefix="/api/audit-logs")


@audit_bp.get("/status")
def audit_status():
    return jsonify({"feature": "audit", "status": "configured"}), 200


@audit_bp.get("")
@require_roles("admin")
def list_audit_logs():
    limit = min(max(request.args.get("limit", default=50, type=int), 1), 200)
    action_filter = request.args.get("action", default=None, type=str)

    stmt = select(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit)
    if action_filter:
        stmt = (
            select(AuditLog)
            .where(AuditLog.action == action_filter)
            .order_by(AuditLog.created_at.desc())
            .limit(limit)
        )

    rows = db.session.execute(stmt).scalars().all()
    return jsonify({"auditLogs": [serialize_audit_log(row) for row in rows]}), 200
