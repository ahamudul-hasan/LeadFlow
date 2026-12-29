from __future__ import annotations

import uuid
from typing import Literal
from flask import Blueprint, g, jsonify
from pydantic import BaseModel, Field
from sqlalchemy import select
from app.extensions import db
from app.models.base import utc_now
from app.models.crm import Conversation, Lead, Message, User
from app.services.audit import record_audit_log
from app.services.serializers import serialize_conversation, serialize_message
from app.utils.auth_guard import require_auth
from app.utils.errors import ApiError
from app.utils.validation import parse_json_body

conversations_bp = Blueprint("conversations", __name__, url_prefix="/api/conversations")


class CreateManualMessageRequest(BaseModel):
    senderType: Literal["customer", "staff"] = "staff"
    text: str = Field(min_length=1, max_length=4000)
    detectedLanguage: Literal["Bangla", "Banglish", "English", "mixed", "unclear"] = "English"


@conversations_bp.get("/status")
def conversations_status():
    return jsonify({"feature": "conversations", "status": "configured"}), 200


@conversations_bp.get("")
@require_auth
def list_conversations():
    convs = (
        db.session.execute(select(Conversation).order_by(Conversation.updated_at.desc()))
        .scalars()
        .all()
    )
    return jsonify({"conversations": [serialize_conversation(c) for c in convs]}), 200


@conversations_bp.get("/<conversation_id>/messages")
@require_auth
def list_conversation_messages(conversation_id: str):
    viewer: User = g.current_user
    conv = db.session.get(Conversation, conversation_id)
    if conv is None:
        raise ApiError("not_found", "Conversation not found", 404)

    msgs = (
        db.session.execute(
            select(Message)
            .where(Message.conversation_id == conversation_id)
            .order_by(Message.received_at.asc())
        )
        .scalars()
        .all()
    )
    return jsonify({"messages": [serialize_message(m, viewer) for m in msgs]}), 200


@conversations_bp.post("/<conversation_id>/messages")
@require_auth
def create_manual_message(conversation_id: str):
    viewer: User = g.current_user
    body = parse_json_body(CreateManualMessageRequest)
    conv = db.session.get(Conversation, conversation_id)
    if conv is None:
        raise ApiError("not_found", "Conversation not found", 404)

    now = utc_now()
    msg = Message(
        conversation_id=conv.id,
        channel=conv.channel,
        external_message_id=f"manual-{uuid.uuid4().hex[:12]}",
        sender_type=body.senderType,
        text_original=body.text.strip(),
        text_redacted=body.text.strip(),
        detected_language=body.detectedLanguage,
        received_at=now,
        processing_status="processed",
        injection_flagged=False,
        pii_masked_tokens=[],
    )
    db.session.add(msg)
    conv.updated_at = now

    lead = db.session.get(Lead, conv.lead_id)
    if lead is not None and body.senderType == "staff":
        lead.last_contact_at = now

    db.session.flush()
    record_audit_log(
        action="message.created",
        entity_type="message",
        entity_id=msg.id,
        details=f"Recorded manual {body.senderType} message in conversation {conv.id}.",
    )
    db.session.commit()
    return jsonify({"message": serialize_message(msg, viewer)}), 201
