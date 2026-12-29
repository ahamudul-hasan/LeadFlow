import sys
from pathlib import Path

from flask_migrate import upgrade

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app
from app.extensions import db
from app.models import AuditLog, Lead, Message, User
from app.services.audit import record_audit_log
from app.services.security import hash_password, verify_password
from app.services.serializers import serialize_lead, serialize_message
from config import Config

MIGRATIONS_DIR = str(Path(__file__).resolve().parent.parent / "migrations")


def _make_auth_test_app(tmp_path: Path):
    db_file = tmp_path / "auth_rbac_test.db"

    class AuthTestConfig(Config):
        TESTING = True
        ENV_NAME = "testing"
        SECRET_KEY = "test-secret-key-for-auth-suite"
        SQLALCHEMY_DATABASE_URI = f"sqlite:///{db_file.as_posix()}"
        DIRECT_SQLALCHEMY_DATABASE_URI = ""
        SQLALCHEMY_ENGINE_OPTIONS = {}
        RATE_LIMIT_ENABLED = True

    app = create_app(AuthTestConfig)
    with app.app_context():
        upgrade(directory=MIGRATIONS_DIR)
        admin = User(
            name="Tariqul Admin",
            email="admin@leadflow.local",
            password_hash=hash_password("AdminPass123!"),
            role="admin",
        )
        staff = User(
            name="Nadia Staff",
            email="staff@leadflow.local",
            password_hash=hash_password("StaffPass123!"),
            role="staff",
        )
        db.session.add_all([admin, staff])
        db.session.commit()
    return app


def _login_token(client, email: str, password: str) -> str:
    resp = client.post("/api/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200
    return resp.get_json()["token"]


def test_argon2_hashing_and_verification():
    hashed = hash_password("StrongPassword99!")
    assert hashed.startswith("$argon2")
    assert verify_password(hashed, "StrongPassword99!") is True
    assert verify_password(hashed, "WrongPassword") is False


def test_login_logout_and_audit_logging(tmp_path):
    app = _make_auth_test_app(tmp_path)
    client = app.test_client()

    # Unauthenticated blocked
    assert client.get("/api/auth/me").status_code == 401

    # Bad password logs failure and returns 401
    bad_resp = client.post(
        "/api/auth/login",
        json={"email": "admin@leadflow.local", "password": "wrong-password"},
    )
    assert bad_resp.status_code == 401
    assert "wrong-password" not in bad_resp.get_data(as_text=True)

    # Valid login returns token and user without password_hash
    ok_resp = client.post(
        "/api/auth/login",
        json={"email": "admin@leadflow.local", "password": "AdminPass123!"},
    )
    assert ok_resp.status_code == 200
    payload = ok_resp.get_json()
    assert "password_hash" not in payload["user"]
    token = payload["token"]

    me_resp = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_resp.status_code == 200
    assert me_resp.get_json()["user"]["role"] == "admin"

    logout_resp = client.post("/api/auth/logout", headers={"Authorization": f"Bearer {token}"})
    assert logout_resp.status_code == 200

    with app.app_context():
        actions = [a.action for a in db.session.query(AuditLog).all()]
        assert "user.login_failed" in actions
        assert "user.login" in actions
        assert "user.logout" in actions


def test_staff_cannot_access_admin_endpoints_or_audit_logs(tmp_path):
    app = _make_auth_test_app(tmp_path)
    client = app.test_client()

    staff_token = _login_token(client, "staff@leadflow.local", "StaffPass123!")
    staff_headers = {"Authorization": f"Bearer {staff_token}"}

    assert client.get("/api/auth/users", headers=staff_headers).status_code == 403
    assert client.get("/api/audit-logs", headers=staff_headers).status_code == 403
    assert (
        client.post(
            "/api/auth/users",
            headers=staff_headers,
            json={
                "name": "Hacker",
                "email": "hacker@leadflow.local",
                "password": "Password123!",
                "role": "admin",
            },
        ).status_code
        == 403
    )

    admin_token = _login_token(client, "admin@leadflow.local", "AdminPass123!")
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    create_resp = client.post(
        "/api/auth/users",
        headers=admin_headers,
        json={
            "name": "Sajib Staff",
            "email": "sajib@leadflow.local",
            "password": "SajibPass123!",
            "role": "staff",
        },
    )
    assert create_resp.status_code == 201
    new_user_id = create_resp.get_json()["user"]["id"]

    role_resp = client.patch(
        f"/api/auth/users/{new_user_id}/role",
        headers=admin_headers,
        json={"role": "admin"},
    )
    assert role_resp.status_code == 200
    assert role_resp.get_json()["user"]["role"] == "admin"

    audit_resp = client.get("/api/audit-logs", headers=admin_headers)
    assert audit_resp.status_code == 200
    actions = [entry["action"] for entry in audit_resp.get_json()["auditLogs"]]
    assert "user.created" in actions
    assert "user.role_updated" in actions


def test_login_rate_limiting_enforced(tmp_path):
    app = _make_auth_test_app(tmp_path)
    client = app.test_client()

    for _ in range(5):
        resp = client.post(
            "/api/auth/login",
            json={"email": "staff@leadflow.local", "password": "bad-password"},
        )
        assert resp.status_code == 401

    limited = client.post(
        "/api/auth/login",
        json={"email": "staff@leadflow.local", "password": "bad-password"},
    )
    assert limited.status_code == 429
    assert limited.get_json()["error"]["code"] == "rate_limit_exceeded"
    assert "Retry-After" in limited.headers


def test_restricted_pii_fields_and_audit_scrubbing(tmp_path):
    app = _make_auth_test_app(tmp_path)
    with app.app_context():
        admin = db.session.query(User).filter_by(role="admin").one()
        staff = db.session.query(User).filter_by(role="staff").one()

        unassigned_lead = Lead(
            name="Rafi Ahmed",
            phone="01711000001",
            email="rafi@example.com",
            source="WhatsApp",
            assigned_to=admin.id,
        )
        assigned_lead = Lead(
            name="Tahmina Akter",
            phone="01811000002",
            email="tahmina@example.com",
            source="Website",
            assigned_to=staff.id,
        )
        msg = Message(
            conversation_id="conv-1",
            channel="WhatsApp",
            sender_type="customer",
            text_original="Call 01711000001 or rafi@example.com",
            text_redacted="Call [PHONE_1] or [EMAIL_1]",
            detected_language="English",
            pii_masked_tokens=["[PHONE_1]", "[EMAIL_1]"],
        )

        # Staff cannot view textOriginal or unassigned contact details
        staff_msg = serialize_message(msg, staff)
        assert staff_msg["textOriginal"] is None
        assert staff_msg["textRedacted"] == "Call [PHONE_1] or [EMAIL_1]"

        staff_unassigned = serialize_lead(unassigned_lead, staff)
        assert staff_unassigned["phone"] != "01711000001"
        assert staff_unassigned["email"] != "rafi@example.com"
        assert staff_unassigned["contactRestricted"] is True

        # Assigned staff sees their assigned lead contact, Admin sees all
        staff_assigned = serialize_lead(assigned_lead, staff)
        assert staff_assigned["phone"] == "01811000002"

        admin_msg = serialize_message(msg, admin)
        assert admin_msg["textOriginal"] == "Call 01711000001 or rafi@example.com"
        admin_lead = serialize_lead(unassigned_lead, admin)
        assert admin_lead["phone"] == "01711000001"

        # Audit log helper scrubs accidental PII
        entry = record_audit_log(
            action="lead.updated",
            entity_type="lead",
            entity_id="lead-1",
            details="Updated phone 01711000001 and email rafi@example.com",
            user_id=admin.id,
            actor_name=admin.name,
            commit=True,
        )
        assert "01711000001" not in entry.details
        assert "rafi@example.com" not in entry.details
        assert "[REDACTED_PHONE]" in entry.details
        assert "[REDACTED_EMAIL]" in entry.details
