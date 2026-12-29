from __future__ import annotations

from typing import Any
from app.models.crm import Lead, Message, User
from app.models.responsible_ai import AuditLog


def _mask_phone(phone: str | None) -> str | None:
    if not phone:
        return None
    if len(phone) <= 5:
        return "***"
    return f"{phone[:3]}{'*' * (len(phone) - 5)}{phone[-2:]}"


def _mask_email(email: str | None) -> str | None:
    if not email or "@" not in email:
        return None
    local, domain = email.split("@", 1)
    prefix = local[0] if local else "*"
    return f"{prefix}***@{domain}"


def serialize_user(user: User) -> dict[str, Any]:
    """Serialize user without ever exposing password_hash."""
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "createdAt": user.created_at.isoformat() if user.created_at else None,
    }


def serialize_lead(lead: Lead, viewer: User) -> dict[str, Any]:
    """Restrict unmasked phone/email to admins or the assigned staff reviewer."""
    can_view_contact = viewer.role == "admin" or (
        lead.assigned_to is not None and lead.assigned_to == viewer.id
    )
    return {
        "id": lead.id,
        "name": lead.name,
        "phone": lead.phone if can_view_contact else _mask_phone(lead.phone),
        "email": lead.email if can_view_contact else _mask_email(lead.email),
        "contactRestricted": not can_view_contact,
        "source": lead.source,
        "interest": lead.interest,
        "intent": lead.intent,
        "isNonSales": lead.is_non_sales,
        "status": lead.status,
        "priorityScore": lead.priority_score,
        "priorityBand": lead.priority_band,
        "priorityReason": lead.priority_reason,
        "priorityOverridden": lead.priority_overridden,
        "priorityOverrideReason": lead.priority_override_reason,
        "assignedTo": lead.assigned_to,
        "doNotContact": lead.do_not_contact,
        "consentSource": lead.consent_source,
        "retentionUntil": lead.retention_until.isoformat() if lead.retention_until else None,
        "createdAt": lead.created_at.isoformat() if lead.created_at else None,
        "updatedAt": lead.updated_at.isoformat() if lead.updated_at else None,
        "lastContactAt": lead.last_contact_at.isoformat() if lead.last_contact_at else None,
    }


def serialize_message(message: Message, viewer: User) -> dict[str, Any]:
    """Restrict text_original exclusively to Admin role; Staff see text_redacted only."""
    can_reveal_original = viewer.role == "admin"
    return {
        "id": message.id,
        "conversationId": message.conversation_id,
        "externalMessageId": message.external_message_id,
        "senderType": message.sender_type,
        "textOriginal": message.text_original if can_reveal_original else None,
        "textRedacted": message.text_redacted,
        "detectedLanguage": message.detected_language,
        "receivedAt": message.received_at.isoformat() if message.received_at else None,
        "processingStatus": message.processing_status,
        "injectionFlagged": message.injection_flagged,
        "piiMaskedTokens": message.pii_masked_tokens,
    }


def serialize_audit_log(entry: AuditLog) -> dict[str, Any]:
    return {
        "id": entry.id,
        "userId": entry.user_id,
        "actorName": entry.actor_name,
        "action": entry.action,
        "entityType": entry.entity_type,
        "entityId": entry.entity_id,
        "details": entry.details,
        "createdAt": entry.created_at.isoformat() if entry.created_at else None,
    }
