from __future__ import annotations

from datetime import date
from typing import Literal
from flask import Blueprint, g, jsonify
from pydantic import BaseModel, Field
from sqlalchemy import select
from app.extensions import db
from app.models.crm import KnowledgeDocument, User
from app.services.audit import record_audit_log
from app.services.serializers import serialize_knowledge_document
from app.utils.auth_guard import require_auth, require_roles
from app.utils.validation import parse_json_body

knowledge_bp = Blueprint("knowledge", __name__, url_prefix="/api/knowledge")


class CreateKnowledgeDocRequest(BaseModel):
    filename: str = Field(min_length=2, max_length=255)
    title: str = Field(min_length=2, max_length=255)
    source: str = Field(default="Admin Upload", max_length=255)
    version: str = Field(default="1.0", max_length=32)
    effectiveDate: date | None = None
    language: Literal["Bangla", "English", "Bilingual"] = "Bilingual"


@knowledge_bp.get("/status")
def knowledge_status():
    return jsonify({"feature": "knowledge", "status": "configured"}), 200


@knowledge_bp.get("/documents")
@require_auth
def list_knowledge_documents():
    docs = (
        db.session.execute(
            select(KnowledgeDocument).order_by(KnowledgeDocument.created_at.desc())
        )
        .scalars()
        .all()
    )
    return jsonify({"documents": [serialize_knowledge_document(d) for d in docs]}), 200


@knowledge_bp.post("/documents")
@require_roles("admin")
def create_knowledge_document():
    viewer: User = g.current_user
    body = parse_json_body(CreateKnowledgeDocRequest)

    doc = KnowledgeDocument(
        filename=body.filename.strip(),
        title=body.title.strip(),
        source=body.source.strip(),
        version=body.version.strip(),
        effective_date=body.effectiveDate or date.today(),
        language=body.language,
        processing_status="processing",
        chunk_count=0,
        owner=viewer.name,
    )
    db.session.add(doc)
    db.session.flush()

    record_audit_log(
        action="knowledge_document.created",
        entity_type="knowledge_document",
        entity_id=doc.id,
        details=f"Registered knowledge document {doc.filename} v{doc.version}.",
    )
    db.session.commit()
    return jsonify({"document": serialize_knowledge_document(doc)}), 201
