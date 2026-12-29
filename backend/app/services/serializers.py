from __future__ import annotations

from typing import Any
from app.models.crm import (
    Conversation,
    FollowUp,
    KnowledgeDocument,
    Lead,
    Message,
    ReplyDraft,
    User,
)
from app.models.responsible_ai import AIRun, AuditLog, ReviewerFeedback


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


def serialize_conversation(conv: Conversation) -> dict[str, Any]:
    return {
        "id": conv.id,
        "leadId": conv.lead_id,
        "channel": conv.channel,
        "externalConversationId": conv.external_conversation_id,
        "language": conv.language,
        "needsHumanReview": conv.needs_human_review,
        "reviewReasons": conv.review_reasons,
        "createdAt": conv.created_at.isoformat() if conv.created_at else None,
        "updatedAt": conv.updated_at.isoformat() if conv.updated_at else None,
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


def serialize_reply_draft(draft: ReplyDraft) -> dict[str, Any]:
    return {
        "id": draft.id,
        "conversationId": draft.conversation_id,
        "messageId": draft.message_id,
        "draftText": draft.draft_text,
        "language": draft.language,
        "approvalStatus": draft.approval_status,
        "approvedBy": draft.approved_by,
        "editedByHuman": draft.edited_by_human,
        "abstained": draft.abstained,
        "abstentionReason": draft.abstention_reason,
        "evidenceChunks": [],
        "confidence": draft.confidence,
        "createdAt": draft.created_at.isoformat() if draft.created_at else None,
    }


def serialize_follow_up(fu: FollowUp) -> dict[str, Any]:
    return {
        "id": fu.id,
        "leadId": fu.lead_id,
        "dueAt": fu.due_at.isoformat() if fu.due_at else None,
        "status": fu.status,
        "reason": fu.reason,
        "followUpCategory": fu.follow_up_category,
        "suggestedDraft": fu.suggested_draft,
        "completedAt": fu.completed_at.isoformat() if fu.completed_at else None,
        "attemptNumber": fu.attempt_number,
        "maxAttempts": fu.max_attempts,
    }


def serialize_knowledge_document(doc: KnowledgeDocument) -> dict[str, Any]:
    return {
        "id": doc.id,
        "filename": doc.filename,
        "title": doc.title,
        "source": doc.source,
        "version": doc.version,
        "effectiveDate": doc.effective_date.isoformat() if doc.effective_date else None,
        "language": doc.language,
        "processingStatus": doc.processing_status,
        "chunkCount": doc.chunk_count,
        "owner": doc.owner,
        "createdAt": doc.created_at.isoformat() if doc.created_at else None,
    }


def serialize_ai_run(run: AIRun) -> dict[str, Any]:
    return {
        "id": run.id,
        "workflowThreadId": run.workflow_thread_id,
        "messageId": run.message_id,
        "task": run.task,
        "modelName": run.model_name,
        "promptVersion": run.prompt_version,
        "inputRedacted": run.input_redacted,
        "outputJson": run.output_json,
        "evidenceChunkIds": run.evidence_chunk_ids,
        "confidence": run.confidence,
        "abstained": run.abstained,
        "error": run.error,
        "createdAt": run.created_at.isoformat() if run.created_at else None,
    }


def serialize_reviewer_feedback(fb: ReviewerFeedback) -> dict[str, Any]:
    return {
        "id": fb.id,
        "aiRunId": fb.ai_run_id,
        "reviewerId": fb.reviewer_id,
        "decision": fb.decision,
        "correctedValue": fb.corrected_value,
        "reasonCode": fb.reason_code,
        "comment": fb.comment,
        "createdAt": fb.created_at.isoformat() if fb.created_at else None,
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
