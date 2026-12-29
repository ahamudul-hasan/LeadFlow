from __future__ import annotations

from datetime import date, timedelta
from sqlalchemy import func, select
from app.extensions import db
from app.models.base import utc_now
from app.models.crm import Conversation, KnowledgeDocument, Lead, Message, User
from app.models.responsible_ai import AIRun, AuditLog, ReviewerFeedback
from app.services.security import hash_password


def seed_synthetic_dev_data() -> bool:
    """Populate initial synthetic CRM records when users table is empty. Returns True if seeded."""
    user_count = db.session.scalar(select(func.count(User.id))) or 0
    if user_count > 0:
        return False

    now = utc_now()
    admin = User(
        name="Tariqul Islam",
        email="tariqul.admin@leadflow.local",
        password_hash=hash_password("AdminPass123!"),
        role="admin",
    )
    staff = User(
        name="Nadia Rahman",
        email="nadia.rahman@leadflow.local",
        password_hash=hash_password("StaffPass123!"),
        role="staff",
    )
    db.session.add_all([admin, staff])
    db.session.flush()

    lead_rafi = Lead(
        name="Rafi Ahmed",
        phone="01711000001",
        source="WhatsApp",
        interest="3-day AI Bootcamp",
        intent="fee_payment",
        status="Interested",
        priority_score=80,
        priority_band="high",
        priority_reason=[
            {"rule": "intent_fee_payment", "label": "Asked about fee & payment method", "points": 35, "matched": True},
            {"rule": "contact_phone_provided", "label": "Phone number provided", "points": 25, "matched": True},
            {"rule": "specific_program", "label": "Named specific program (3-day AI Bootcamp)", "points": 20, "matched": True},
        ],
        assigned_to=staff.id,
        consent_source="Synthetic WhatsApp seed",
        retention_until=date.today() + timedelta(days=365),
        last_contact_at=now,
    )
    lead_tahmina = Lead(
        name="Tahmina Akter",
        source="Facebook Messenger",
        interest="AI Fellowship",
        intent="enrollment",
        status="New",
        priority_score=55,
        priority_band="medium",
        priority_reason=[
            {"rule": "intent_enrollment", "label": "Explicit enrollment interest", "points": 35, "matched": True},
            {"rule": "specific_program", "label": "Named specific program (AI Fellowship)", "points": 20, "matched": True},
        ],
        assigned_to=None,
        consent_source="Synthetic Messenger seed",
        retention_until=date.today() + timedelta(days=365),
    )
    lead_mahmud = Lead(
        name="Mahmud Hasan",
        phone="01711000003",
        email="mahmud.textile@example.com",
        source="Website",
        interest="Corporate AI Training (40 staff)",
        intent="corporate_training",
        status="Contacted",
        priority_score=92,
        priority_band="high",
        priority_reason=[
            {"rule": "intent_corporate", "label": "Corporate training enquiry", "points": 30, "matched": True},
            {"rule": "callback_requested", "label": "Requested callback this week", "points": 15, "matched": True},
        ],
        priority_overridden=True,
        priority_override_reason="Enterprise 40-seat buyer requesting urgent call this week.",
        assigned_to=admin.id,
        consent_source="Website chat privacy notice accepted",
        retention_until=date.today() + timedelta(days=365),
        last_contact_at=now,
    )
    db.session.add_all([lead_rafi, lead_tahmina, lead_mahmud])
    db.session.flush()

    conv_rafi = Conversation(
        lead_id=lead_rafi.id,
        channel="WhatsApp",
        external_conversation_id="seed-wa-1",
        language="Banglish",
        needs_human_review=False,
        review_reasons=[],
    )
    conv_tahmina = Conversation(
        lead_id=lead_tahmina.id,
        channel="Facebook Messenger",
        external_conversation_id="seed-fb-2",
        language="Bangla",
        needs_human_review=True,
        review_reasons=["No KB match for Sylhet campus"],
    )
    conv_mahmud = Conversation(
        lead_id=lead_mahmud.id,
        channel="Website",
        external_conversation_id="seed-web-3",
        language="English",
        needs_human_review=True,
        review_reasons=["Enterprise quote requires human callback"],
    )
    db.session.add_all([conv_rafi, conv_tahmina, conv_mahmud])
    db.session.flush()

    msg_rafi = Message(
        conversation_id=conv_rafi.id,
        channel="WhatsApp",
        external_message_id="seed-wa-msg-1",
        sender_type="customer",
        text_original="Assalamualaikum, apnader 3 day bootcamp er price koto? Call 01711000001.",
        text_redacted="Assalamualaikum, apnader 3 day bootcamp er price koto? Call [PHONE_1].",
        detected_language="Banglish",
        processing_status="processed",
        pii_masked_tokens=["[PHONE_1]"],
    )
    msg_tahmina = Message(
        conversation_id=conv_tahmina.id,
        channel="Facebook Messenger",
        external_message_id="seed-fb-msg-2",
        sender_type="customer",
        text_original="আসসালামু আলাইকুম, আমি ডিসেম্বর ব্যাচে ৫০% স্কলারশিপ ও সিলেট ক্যাম্পাস সম্পর্কে জানতে চাই।",
        text_redacted="আসসালামু আলাইকুম, আমি ডিসেম্বর ব্যাচে ৫০% স্কলারশিপ ও সিলেট ক্যাম্পাস সম্পর্কে জানতে চাই।",
        detected_language="Bangla",
        processing_status="abstained",
        pii_masked_tokens=[],
    )
    msg_mahmud = Message(
        conversation_id=conv_mahmud.id,
        channel="Website",
        external_message_id="seed-web-msg-3",
        sender_type="customer",
        text_original="I run a 40-person textile company in Gazipur. Call 01711000003 or mahmud.textile@example.com.",
        text_redacted="I run a 40-person textile company in Gazipur. Call [PHONE_1] or [EMAIL_1].",
        detected_language="English",
        processing_status="processed",
        pii_masked_tokens=["[PHONE_1]", "[EMAIL_1]"],
    )
    db.session.add_all([msg_rafi, msg_tahmina, msg_mahmud])
    db.session.flush()

    doc = KnowledgeDocument(
        filename="bootcamp-2026-syllabus-fees-bn-en.pdf",
        title="3-Day AI Bootcamp Syllabus & Fees (v2.1)",
        source="Academic Team Catalog",
        version="2.1",
        effective_date=date(2026, 10, 15),
        language="Bilingual",
        processing_status="indexed",
        chunk_count=14,
        owner="Tariqul Islam",
    )
    db.session.add(doc)

    run = AIRun(
        workflow_thread_id="seed-thr-1",
        message_id=msg_rafi.id,
        task="extract",
        model_name="gemini-2.5-flash",
        prompt_version="v1.0",
        input_redacted=msg_rafi.text_redacted,
        output_json={"interest": "3-day AI Bootcamp", "language": "Banglish"},
        evidence_chunk_ids=[],
        confidence="high",
        abstained=False,
    )
    db.session.add(run)
    db.session.flush()

    fb = ReviewerFeedback(
        ai_run_id=run.id,
        reviewer_id=staff.id,
        decision="accepted",
        reason_code="correct",
        comment="Seeded baseline verification.",
    )
    audit = AuditLog(
        user_id=None,
        actor_name="System Seed",
        action="system.dev_seeded",
        entity_type="user",
        entity_id=admin.id,
        details="Seeded synthetic Phase 2 dev data.",
    )
    db.session.add_all([fb, audit])
    db.session.commit()
    return True
