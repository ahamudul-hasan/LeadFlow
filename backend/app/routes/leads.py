from __future__ import annotations

from datetime import date, timedelta
from typing import Literal
from flask import Blueprint, g, jsonify, request
from pydantic import BaseModel, Field
from sqlalchemy import select
from app.extensions import db
from app.models.crm import Lead, User
from app.services.audit import record_audit_log
from app.services.serializers import serialize_lead
from app.utils.auth_guard import require_auth, require_roles
from app.utils.errors import ApiError
from app.utils.validation import parse_json_body

leads_bp = Blueprint("leads", __name__, url_prefix="/api/leads")

LeadStatusLiteral = Literal["New", "Contacted", "Interested", "Paid", "Lost"]
ChannelLiteral = Literal["WhatsApp", "Facebook Messenger", "Facebook comment", "Website", "Phone"]


class CreateLeadRequest(BaseModel):
    name: str | None = Field(default=None, max_length=160)
    phone: str | None = Field(default=None, max_length=32)
    email: str | None = Field(default=None, max_length=255)
    source: ChannelLiteral = "WhatsApp"
    interest: str | None = Field(default=None, max_length=160)
    intent: str = Field(default="course_information", max_length=40)
    consentSource: str = Field(default="Manual CRM entry", max_length=255)


class UpdateLeadRequest(BaseModel):
    name: str | None = Field(default=None, max_length=160)
    phone: str | None = Field(default=None, max_length=32)
    email: str | None = Field(default=None, max_length=255)
    interest: str | None = Field(default=None, max_length=160)
    assignedTo: str | None = Field(default=None, max_length=36)
    doNotContact: bool | None = None
    priorityScore: int | None = Field(default=None, ge=0, le=100)
    priorityOverrideReason: str | None = Field(default=None, max_length=500)


class UpdateLeadStageRequest(BaseModel):
    status: LeadStatusLiteral


@leads_bp.get("/status")
def leads_status():
    return jsonify({"feature": "leads", "status": "configured"}), 200


@leads_bp.get("")
@require_auth
def list_leads():
    viewer: User = g.current_user
    status_filter = request.args.get("status", default=None, type=str)
    source_filter = request.args.get("source", default=None, type=str)

    stmt = select(Lead).order_by(Lead.priority_score.desc(), Lead.created_at.desc())
    if status_filter:
        stmt = stmt.where(Lead.status == status_filter)
    if source_filter:
        stmt = stmt.where(Lead.source == source_filter)

    leads = db.session.execute(stmt).scalars().all()
    return jsonify({"leads": [serialize_lead(lead, viewer) for lead in leads]}), 200


@leads_bp.get("/<lead_id>")
@require_auth
def get_lead(lead_id: str):
    viewer: User = g.current_user
    lead = db.session.get(Lead, lead_id)
    if lead is None:
        raise ApiError("not_found", "Lead not found", 404)
    return jsonify({"lead": serialize_lead(lead, viewer)}), 200


@leads_bp.post("")
@require_auth
def create_lead():
    viewer: User = g.current_user
    body = parse_json_body(CreateLeadRequest)

    has_phone = bool(body.phone and body.phone.strip())
    score = 45 if has_phone else 20
    band = "medium" if has_phone else "low"

    lead = Lead(
        name=body.name.strip() if body.name and body.name.strip() else None,
        phone=body.phone.strip() if has_phone and body.phone else None,
        email=body.email.strip() if body.email and body.email.strip() else None,
        source=body.source,
        interest=body.interest.strip() if body.interest and body.interest.strip() else None,
        intent=body.intent,
        status="New",
        priority_score=score,
        priority_band=band,
        priority_reason=[
            {
                "rule": "manual_entry",
                "label": "Manually added by staff",
                "points": score,
                "matched": True,
            }
        ],
        assigned_to=viewer.id if viewer.role == "staff" else None,
        consent_source=body.consentSource,
        retention_until=date.today() + timedelta(days=365),
    )
    db.session.add(lead)
    db.session.flush()

    record_audit_log(
        action="lead.created",
        entity_type="lead",
        entity_id=lead.id,
        details=f"Created lead via source={lead.source} status={lead.status}.",
    )
    db.session.commit()
    return jsonify({"lead": serialize_lead(lead, viewer)}), 201


@leads_bp.patch("/<lead_id>")
@require_auth
def update_lead(lead_id: str):
    viewer: User = g.current_user
    body = parse_json_body(UpdateLeadRequest)
    lead = db.session.get(Lead, lead_id)
    if lead is None:
        raise ApiError("not_found", "Lead not found", 404)

    changed_fields: list[str] = []
    if body.name is not None:
        lead.name = body.name.strip() or None
        changed_fields.append("name")
    if body.phone is not None:
        lead.phone = body.phone.strip() or None
        changed_fields.append("phone")
    if body.email is not None:
        lead.email = body.email.strip() or None
        changed_fields.append("email")
    if body.interest is not None:
        lead.interest = body.interest.strip() or None
        changed_fields.append("interest")
    if body.assignedTo is not None:
        lead.assigned_to = body.assignedTo or None
        changed_fields.append("assigned_to")
    if body.doNotContact is not None:
        lead.do_not_contact = body.doNotContact
        changed_fields.append("do_not_contact")
    if body.priorityScore is not None:
        if not body.priorityOverrideReason or not body.priorityOverrideReason.strip():
            raise ApiError(
                "validation_error",
                "An override reason is required when overriding priorityScore",
                422,
            )
        lead.priority_score = body.priorityScore
        lead.priority_band = (
            "high" if body.priorityScore >= 70 else "medium" if body.priorityScore >= 40 else "low"
        )
        lead.priority_overridden = True
        lead.priority_override_reason = body.priorityOverrideReason.strip()
        changed_fields.append("priority_score")

    record_audit_log(
        action="lead.updated",
        entity_type="lead",
        entity_id=lead.id,
        details=f"Updated lead fields: {', '.join(changed_fields) or 'none'}.",
    )
    db.session.commit()
    return jsonify({"lead": serialize_lead(lead, viewer)}), 200


@leads_bp.patch("/<lead_id>/stage")
@require_auth
def update_lead_stage(lead_id: str):
    viewer: User = g.current_user
    body = parse_json_body(UpdateLeadStageRequest)
    lead = db.session.get(Lead, lead_id)
    if lead is None:
        raise ApiError("not_found", "Lead not found", 404)

    old_status = lead.status
    lead.status = body.status
    record_audit_log(
        action="lead.stage_changed",
        entity_type="lead",
        entity_id=lead.id,
        details=f"Moved lead stage from {old_status} to {body.status}.",
    )
    db.session.commit()
    return jsonify({"lead": serialize_lead(lead, viewer)}), 200


@leads_bp.delete("/<lead_id>")
@require_roles("admin")
def delete_lead(lead_id: str):
    lead = db.session.get(Lead, lead_id)
    if lead is None:
        raise ApiError("not_found", "Lead not found", 404)

    db.session.delete(lead)
    record_audit_log(
        action="lead.deleted",
        entity_type="lead",
        entity_id=lead_id,
        details="Deleted lead and associated conversations/messages.",
    )
    db.session.commit()
    return jsonify({"status": "deleted", "id": lead_id}), 200
