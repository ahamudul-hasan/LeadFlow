import logging
import sys
from pathlib import Path

from pydantic import BaseModel, Field

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app import create_app
from app.utils.logging_config import scrub_sensitive_text
from app.utils.validation import parse_json_body
from config import TestingConfig


class _SamplePayload(BaseModel):
    name: str = Field(min_length=2)
    channel: str = Field(min_length=2)


def _create_test_app():
    app = create_app(TestingConfig)

    @app.post("/api/_test/validate")
    def _validate_route():
        parsed = parse_json_body(_SamplePayload)
        return {"ok": True, "name": parsed.name}, 200

    @app.get("/api/_test/boom")
    def _boom_route():
        raise RuntimeError("secret-db-password-01711000099")

    return app


def test_feature_blueprints_and_cors_registered():
    app = _create_test_app()
    client = app.test_client()

    for path in (
        "/api/auth/status",
        "/api/leads/status",
        "/api/conversations/status",
        "/api/drafts/status",
        "/api/follow-ups/status",
        "/api/knowledge/status",
        "/api/reports/status",
        "/api/ai-quality/status",
        "/api/audit-logs/status",
    ):
        resp = client.get(path, headers={"Origin": "http://localhost:5173"})
        assert resp.status_code == 200
        assert resp.headers.get("Access-Control-Allow-Origin") == "http://localhost:5173"
        assert "X-Request-ID" in resp.headers


def test_consistent_error_envelope_and_no_pii_in_validation_or_500_errors():
    app = _create_test_app()
    app.config["PROPAGATE_EXCEPTIONS"] = False
    client = app.test_client()

    # 404 JSON envelope
    r404 = client.get("/api/does-not-exist")
    assert r404.status_code == 404
    assert r404.get_json()["error"]["code"] == "not_found"
    assert r404.get_json()["request_id"]

    # 415 non-JSON body
    r415 = client.post("/api/_test/validate", data="plain text")
    assert r415.status_code == 415
    assert r415.get_json()["error"]["code"] == "invalid_content_type"

    # 400 malformed JSON
    r400 = client.post(
        "/api/_test/validate",
        data="{broken",
        content_type="application/json",
    )
    assert r400.status_code == 400
    assert r400.get_json()["error"]["code"] == "invalid_json"

    # 422 validation error must NOT echo raw input / PII back in details
    r422 = client.post(
        "/api/_test/validate",
        json={"name": "A", "raw_secret": "01711000099 private message"},
    )
    assert r422.status_code == 422
    raw_body = r422.get_data(as_text=True)
    assert r422.get_json()["error"]["code"] == "validation_error"
    assert "01711000099" not in raw_body
    assert "private message" not in raw_body

    # 500 internal error must NOT leak internal exception text
    r500 = client.get("/api/_test/boom")
    assert r500.status_code == 500
    body_500 = r500.get_data(as_text=True)
    assert r500.get_json()["error"]["code"] == "internal_error"
    assert "secret-db-password" not in body_500
    assert "01711000099" not in body_500


def test_logging_filter_scrubs_secrets_and_pii(caplog):
    app = _create_test_app()
    scrubbed = scrub_sensitive_text(
        "url=postgresql://user:pass@host/db key=AIzaSyDummyKey123456789012345 "
        "token=Bearer abc.def.ghi phone=01711000099 email=test.user@example.com"
    )
    assert "pass@" not in scrubbed
    assert "AIzaSy" not in scrubbed
    assert "abc.def.ghi" not in scrubbed
    assert "01711000099" not in scrubbed
    assert "test.user@example.com" not in scrubbed

    with caplog.at_level(logging.INFO):
        app.logger.info("Attempt with phone 01711000099 and email a@example.com")

    assert "01711000099" not in caplog.text
    assert "a@example.com" not in caplog.text
