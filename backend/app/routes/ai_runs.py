from __future__ import annotations

from typing import Any, Literal
from flask import Blueprint, g, jsonify
from pydantic import BaseModel, Field
from sqlalchemy import select
from app.extensions import db
from app.models.crm import User
from app.models.responsible_ai import AIRun, ReviewerFeedback
from app.services.audit import record_audit_log
from app.services.serializers import serialize_ai_run, serialize_reviewer_feedback
from app.utils.auth_guard import require_auth, require_roles
from app.utils.errors import ApiError
from app.utils.validation import parse_json_body

ai_runs_bp = Blueprint("ai_runs", __name__, url_prefix="/api/ai-runs")


class CreateAIRunRequest(BaseModel):
    workflowThreadId: str = Field(min_length=2, max_length=128)
    messageId: str | None = Field(default=None, max_length=36)
    task: Literal["extract", "score", "retrieve", "draft"]
    modelName: str = Field(min_length=2, max_length=80)
    promptVersion: str = Field(min_length=1, max_length=32)
    inputRedacted: str = Field(min_length=1, max_length=8000)
    outputJson: dict[str, Any] = Field(default_factory=dict)
    evidenceChunkIds: list[str] = Field(default_factory=list)
    confidence: Literal["high", "medium", "low"] = "medium"
    abstained: bool = False
    error: str | None = Field(default=None, max_length=500)


class CreateFeedbackRequest(BaseModel):
    decision: Literal["accepted", "edited", "rejected"]
    correctedValue: str | None = Field(default=None, max_length=2000)
    reasonCode: Literal[
        "correct",
        "wrong_field",
        "wrong_language",
        "hallucinated_field",
        "missed_field",
        "unsafe",
        "score_override",
        "other",
    ]
    comment: str | None = Field(default=None, max_length=1000)


@ai_runs_bp.get("/status")
def ai_runs_status():
    return jsonify({"feature": "ai_runs", "status": "configured"}), 200


@ai_runs_bp.get("")
@require_auth
def list_ai_runs():
    runs = db.session.execute(select(AIRun).order_by(AIRun.created_at.desc())).scalars().all()
    return jsonify({"aiRuns": [serialize_ai_run(r) for r in runs]}), 200


@ai_runs_bp.post("")
@require_roles("admin")
def create_ai_run():
    body = parse_json_body(CreateAIRunRequest)
    run = AIRun(
        workflow_thread_id=body.workflowThreadId.strip(),
        message_id=body.messageId,
        task=body.task,
        model_name=body.modelName.strip(),
        prompt_version=body.promptVersion.strip(),
        input_redacted=body.inputRedacted,
        output_json=body.outputJson,
        evidence_chunk_ids=body.evidenceChunkIds,
        confidence=body.confidence,
        abstained=body.abstained,
        error=body.error,
    )
    db.session.add(run)
    db.session.flush()

    record_audit_log(
        action="ai_run.created",
        entity_type="ai_run",
        entity_id=run.id,
        details=f"Recorded ai_run task={run.task} thread={run.workflow_thread_id}.",
    )
    db.session.commit()
    return jsonify({"aiRun": serialize_ai_run(run)}), 201


@ai_runs_bp.get("/<ai_run_id>/feedback")
@require_auth
def list_run_feedback(ai_run_id: str):
    run = db.session.get(AIRun, ai_run_id)
    if run is None:
        raise ApiError("not_found", "AI run not found", 404)

    rows = (
        db.session.execute(
            select(ReviewerFeedback)
            .where(ReviewerFeedback.ai_run_id == ai_run_id)
            .order_by(ReviewerFeedback.created_at.desc())
        )
        .scalars()
        .all()
    )
    return jsonify({"feedback": [serialize_reviewer_feedback(f) for f in rows]}), 200


@ai_runs_bp.post("/<ai_run_id>/feedback")
@require_auth
def create_run_feedback(ai_run_id: str):
    viewer: User = g.current_user
    body = parse_json_body(CreateFeedbackRequest)
    run = db.session.get(AIRun, ai_run_id)
    if run is None:
        raise ApiError("not_found", "AI run not found", 404)

    fb = ReviewerFeedback(
        ai_run_id=ai_run_id,
        reviewer_id=viewer.id,
        decision=body.decision,
        corrected_value=body.correctedValue,
        reason_code=body.reasonCode,
        comment=body.comment,
    )
    db.session.add(fb)
    db.session.flush()

    record_audit_log(
        action="ai_run.feedback_recorded",
        entity_type="ai_run",
        entity_id=ai_run_id,
        details=f"Recorded reviewer feedback decision={body.decision} reason={body.reasonCode}.",
    )
    db.session.commit()
    return jsonify({"feedback": serialize_reviewer_feedback(fb)}), 201
