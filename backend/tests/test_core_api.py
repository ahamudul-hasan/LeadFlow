import sys
from pathlib import Path

from flask_migrate import upgrade

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app
from app.extensions import db
from app.models import AuditLog, Conversation, Lead, Message, User
from app.services.security import hash_password
from config import Config

MIGRATIONS_DIR = str(Path(__file__).resolve().parent.parent / "migrations")


def _make_api_test_app(tmp_path: Path):
    db_file = tmp_path / "core_api_test.db"

    class ApiTestConfig(Config):
        TESTING = True
        ENV_NAME = "testing"
        SECRET_KEY = "step16-test-secret"
        SQLALCHEMY_DATABASE_URI = f"sqlite:///{db_file.as_posix()}"
        DIRECT_SQLALCHEMY_DATABASE_URI = ""
        SQLALCHEMY_ENGINE_OPTIONS = {}
        RATE_LIMIT_ENABLED = False

    app = create_app(ApiTestConfig)
    with app.app_context():
        upgrade(directory=MIGRATIONS_DIR)
        admin = User(
            name="Admin Reviewer",
            email="admin@leadflow.local",
            password_hash=hash_password("AdminPass123!"),
            role="admin",
        )
        staff = User(
            name="Staff Reviewer",
            email="staff@leadflow.local",
            password_hash=hash_password("StaffPass123!"),
            role="staff",
        )
        db.session.add_all([admin, staff])
        db.session.flush()

        lead = Lead(
            name="Farzana Rahman",
            phone="01711000007",
            email="farzana@example.com",
            source="WhatsApp",
            interest="3-day AI Bootcamp",
            intent="support_issue",
            status="New",
            priority_score=75,
            priority_band="high",
            assigned_to=admin.id,
        )
        db.session.add(lead)
        db.session.flush()

        conv = Conversation(
            lead_id=lead.id,
            channel="WhatsApp",
            external_conversation_id="wa-conv-100",
            language="Bangla",
            needs_human_review=True,
            review_reasons=["Payment check"],
        )
        db.session.add(conv)
        db.session.flush()

        msg = Message(
            conversation_id=conv.id,
            channel="WhatsApp",
            external_message_id="wa-msg-100",
            sender_type="customer",
            text_original="নম্বর ০১৭১১০০০০০৭ বিকাশ TrxID BKS99887711",
            text_redacted="নম্বর [PHONE_1] বিকাশ TrxID [PAYMENT_ID_1]",
            detected_language="Bangla",
            pii_masked_tokens=["[PHONE_1]", "[PAYMENT_ID_1]"],
        )
        db.session.add(msg)
        db.session.commit()

    return app


def _auth_header(client, email: str, password: str) -> dict[str, str]:
    resp = client.post("/api/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200
    return {"Authorization": f"Bearer {resp.get_json()['token']}"}


def test_core_crm_crud_conversations_knowledge_and_audit_trail(tmp_path):
    app = _make_api_test_app(tmp_path)
    client = app.test_client()

    admin_hdr = _auth_header(client, "admin@leadflow.local", "AdminPass123!")
    staff_hdr = _auth_header(client, "staff@leadflow.local", "StaffPass123!")

    # Dashboard metrics
    metrics_resp = client.get("/api/dashboard/metrics", headers=staff_hdr)
    assert metrics_resp.status_code == 200
    assert metrics_resp.get_json()["metrics"]["totalEnquiries"] == 1

    # Staff creates lead, updates stage, overrides score with audit
    create_resp = client.post(
        "/api/leads",
        headers=staff_hdr,
        json={"name": "Rafi Ahmed", "phone": "01711000001", "source": "WhatsApp", "interest": "AI Bootcamp"},
    )
    assert create_resp.status_code == 201
    new_lead_id = create_resp.get_json()["lead"]["id"]

    stage_resp = client.patch(
        f"/api/leads/{new_lead_id}/stage",
        headers=staff_hdr,
        json={"status": "Interested"},
    )
    assert stage_resp.status_code == 200
    assert stage_resp.get_json()["lead"]["status"] == "Interested"

    patch_resp = client.patch(
        f"/api/leads/{new_lead_id}",
        headers=staff_hdr,
        json={"priorityScore": 90, "priorityOverrideReason": "Urgent callback requested"},
    )
    assert patch_resp.status_code == 200
    assert patch_resp.get_json()["lead"]["priorityOverridden"] is True

    # Staff cannot delete a lead (403)
    assert client.delete(f"/api/leads/{new_lead_id}", headers=staff_hdr).status_code == 403

    # Conversations & messages: Staff never gets textOriginal; Admin gets textOriginal
    convs_resp = client.get("/api/conversations", headers=staff_hdr)
    assert convs_resp.status_code == 200
    conv_id = convs_resp.get_json()["conversations"][0]["id"]

    staff_msgs = client.get(f"/api/conversations/{conv_id}/messages", headers=staff_hdr).get_json()["messages"]
    assert staff_msgs[0]["textOriginal"] is None
    assert "[PHONE_1]" in staff_msgs[0]["textRedacted"]

    admin_msgs = client.get(f"/api/conversations/{conv_id}/messages", headers=admin_hdr).get_json()["messages"]
    assert "BKS99887711" in admin_msgs[0]["textOriginal"]

    # Manual staff reply persisted
    manual_msg_resp = client.post(
        f"/api/conversations/{conv_id}/messages",
        headers=staff_hdr,
        json={"senderType": "staff", "text": "We verified your payment receipt.", "detectedLanguage": "English"},
    )
    assert manual_msg_resp.status_code == 201

    # Knowledge documents: Staff blocked from creating (403), Admin succeeds
    doc_payload = {"filename": "faq.pdf", "title": "Bootcamp FAQ", "version": "1.0", "language": "Bilingual"}
    assert client.post("/api/knowledge/documents", headers=staff_hdr, json=doc_payload).status_code == 403
    assert client.post("/api/knowledge/documents", headers=admin_hdr, json=doc_payload).status_code == 201
    assert len(client.get("/api/knowledge/documents", headers=staff_hdr).get_json()["documents"]) == 1

    # Baseline ai_runs & reviewer_feedback CRUD API
    assert (
        client.post(
            "/api/ai-runs",
            headers=staff_hdr,
            json={
                "workflowThreadId": "thr-1",
                "task": "extract",
                "modelName": "gemini-2.5-flash",
                "promptVersion": "v1.0",
                "inputRedacted": "hello",
            },
        ).status_code
        == 403
    )
    run_resp = client.post(
        "/api/ai-runs",
        headers=admin_hdr,
        json={
            "workflowThreadId": "thr-1",
            "task": "extract",
            "modelName": "gemini-2.5-flash",
            "promptVersion": "v1.0",
            "inputRedacted": "Bootcamp fee?",
            "outputJson": {"interest": "3-day AI Bootcamp"},
            "confidence": "high",
        },
    )
    assert run_resp.status_code == 201
    run_id = run_resp.get_json()["aiRun"]["id"]

    fb_resp = client.post(
        f"/api/ai-runs/{run_id}/feedback",
        headers=staff_hdr,
        json={"decision": "accepted", "reasonCode": "correct", "comment": "Spot on"},
    )
    assert fb_resp.status_code == 201
    assert len(client.get(f"/api/ai-runs/{run_id}/feedback", headers=staff_hdr).get_json()["feedback"]) == 1

    # Verify every mutation wrote to audit_logs
    with app.app_context():
        actions = {row.action for row in db.session.query(AuditLog).all()}
        for expected in (
            "lead.created",
            "lead.stage_changed",
            "lead.updated",
            "message.created",
            "knowledge_document.created",
            "ai_run.created",
            "ai_run.feedback_recorded",
        ):
            assert expected in actions
