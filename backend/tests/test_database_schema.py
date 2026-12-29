import sys
from datetime import date
from pathlib import Path

import pytest
from flask_migrate import downgrade, upgrade
from sqlalchemy import inspect
from sqlalchemy.exc import IntegrityError

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app
from app.extensions import db
from app.models import (
    AIRun,
    AuditLog,
    Conversation,
    FollowUp,
    KnowledgeChunk,
    KnowledgeDocument,
    Lead,
    Message,
    ReplyDraft,
    ReviewerFeedback,
    User,
)
from config import Config

MIGRATIONS_DIR = str(Path(__file__).resolve().parent.parent / "migrations")


def _make_isolated_app(tmp_path: Path):
    db_file = tmp_path / "clean_migration_test.db"

    class IsolatedMigrationConfig(Config):
        TESTING = True
        ENV_NAME = "testing"
        SQLALCHEMY_DATABASE_URI = f"sqlite:///{db_file.as_posix()}"
        DIRECT_SQLALCHEMY_DATABASE_URI = ""
        SQLALCHEMY_ENGINE_OPTIONS = {}

    return create_app(IsolatedMigrationConfig)


def test_migrations_run_cleanly_from_scratch_and_support_downgrade(tmp_path):
    app = _make_isolated_app(tmp_path)

    with app.app_context():
        upgrade(directory=MIGRATIONS_DIR)
        tables = set(inspect(db.engine).get_table_names())
        expected = {
            "users",
            "leads",
            "conversations",
            "messages",
            "follow_ups",
            "reply_drafts",
            "knowledge_documents",
            "knowledge_chunks",
            "ai_runs",
            "reviewer_feedback",
            "audit_logs",
            "alembic_version",
        }
        assert expected.issubset(tables)

        downgrade(directory=MIGRATIONS_DIR, revision="base")
        assert set(inspect(db.engine).get_table_names()) == {"alembic_version"}

        upgrade(directory=MIGRATIONS_DIR)
        assert expected.issubset(set(inspect(db.engine).get_table_names()))


def test_relationships_uniqueness_and_append_only_audit_log(tmp_path):
    app = _make_isolated_app(tmp_path)

    with app.app_context():
        upgrade(directory=MIGRATIONS_DIR)

        user = User(name="Admin", email="admin@leadflow.local", password_hash="hash", role="admin")
        db.session.add(user)
        db.session.flush()

        lead = Lead(
            name="Rafi Ahmed",
            phone="01711000001",
            source="WhatsApp",
            interest="3-day AI Bootcamp",
            intent="fee_payment",
            status="New",
            priority_score=80,
            priority_band="high",
            priority_reason=[{"rule": "intent_fee", "points": 35}],
            assigned_to=user.id,
            consent_source="WhatsApp inbound",
            retention_until=date(2027, 12, 26),
        )
        db.session.add(lead)
        db.session.flush()

        conv = Conversation(
            lead_id=lead.id,
            channel="WhatsApp",
            external_conversation_id="wa-conv-1",
            language="Banglish",
        )
        db.session.add(conv)
        db.session.flush()

        msg = Message(
            conversation_id=conv.id,
            channel="WhatsApp",
            external_message_id="wa-msg-1",
            sender_type="customer",
            text_original="Phone 01711000001 bootcamp fee?",
            text_redacted="Phone [PHONE_1] bootcamp fee?",
            detected_language="Banglish",
            pii_masked_tokens=["[PHONE_1]"],
        )
        db.session.add(msg)
        db.session.flush()

        doc = KnowledgeDocument(
            filename="bootcamp.pdf",
            title="Bootcamp Guide",
            source="Catalog",
            version="2.1",
            effective_date=date(2026, 10, 15),
            language="Bilingual",
            processing_status="indexed",
            chunk_count=1,
            owner="Admin",
        )
        db.session.add(doc)
        db.session.flush()

        chunk = KnowledgeChunk(
            document_id=doc.id,
            chunk_index=0,
            page=1,
            text="Bootcamp fee is 4,500 BDT.",
            embedding_model="paraphrase-multilingual-MiniLM-L12-v2",
            faiss_position=0,
        )
        db.session.add(chunk)
        db.session.flush()

        ai_run = AIRun(
            workflow_thread_id="thr-1",
            message_id=msg.id,
            task="draft",
            model_name="gemini-2.5-flash",
            prompt_version="v1.0",
            input_redacted=msg.text_redacted,
            output_json={"draft": "4,500 BDT"},
            evidence_chunk_ids=[chunk.id],
            confidence="high",
            abstained=False,
        )
        db.session.add(ai_run)
        db.session.flush()

        feedback = ReviewerFeedback(
            ai_run_id=ai_run.id,
            reviewer_id=user.id,
            decision="accepted",
            reason_code="correct",
        )
        draft = ReplyDraft(
            conversation_id=conv.id,
            message_id=msg.id,
            draft_text="Bootcamp fee is 4,500 BDT.",
            language="Banglish",
            approval_status="approved",
            approved_by=user.id,
            evidence_chunk_ids=[chunk.id],
            confidence="high",
        )
        follow_up = FollowUp(
            lead_id=lead.id,
            due_at=msg.received_at,
            status="due",
            reason="48h reminder",
        )
        db.session.add_all([feedback, draft, follow_up])
        db.session.flush()

        audit = AuditLog(
            user_id=user.id,
            actor_name=user.name,
            action="reply_draft.approved",
            entity_type="reply_draft",
            entity_id=draft.id,
            details="Approved grounded Banglish draft.",
        )
        db.session.add(audit)
        db.session.commit()

        # Duplicate external_message_id on the same channel must be rejected
        dup_msg = Message(
            conversation_id=conv.id,
            channel="WhatsApp",
            external_message_id="wa-msg-1",
            sender_type="customer",
            text_redacted="Duplicate webhook",
            detected_language="English",
        )
        db.session.add(dup_msg)
        with pytest.raises(IntegrityError):
            db.session.commit()
        db.session.rollback()

        # Audit logs are append-only: update and delete must raise
        saved_audit = db.session.get(AuditLog, audit.id)
        assert saved_audit is not None
        saved_audit.details = "tampered"
        with pytest.raises(ValueError, match="append-only"):
            db.session.commit()
        db.session.rollback()

        saved_audit = db.session.get(AuditLog, audit.id)
        db.session.delete(saved_audit)
        with pytest.raises(ValueError, match="append-only"):
            db.session.commit()
        db.session.rollback()
