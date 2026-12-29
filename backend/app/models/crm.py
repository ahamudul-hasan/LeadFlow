from __future__ import annotations

from sqlalchemy import (
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.extensions import db
from app.models.base import generate_uuid, utc_now


class User(db.Model):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(20), nullable=False, default="staff")
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now
    )

    assigned_leads: Mapped[list["Lead"]] = relationship(
        "Lead", back_populates="assignee", foreign_keys="Lead.assigned_to"
    )


class Lead(db.Model):
    __tablename__ = "leads"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    name: Mapped[str | None] = mapped_column(String(160), nullable=True)
    phone: Mapped[str | None] = mapped_column(String(32), nullable=True, index=True)
    email: Mapped[str | None] = mapped_column(String(255), nullable=True, index=True)
    source: Mapped[str] = mapped_column(String(40), nullable=False, index=True)
    interest: Mapped[str | None] = mapped_column(String(160), nullable=True)
    intent: Mapped[str] = mapped_column(String(40), nullable=False, default="unclear")
    is_non_sales: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    status: Mapped[str] = mapped_column(String(20), nullable=False, default="New", index=True)
    priority_score: Mapped[int] = mapped_column(Integer, nullable=False, default=0, index=True)
    priority_band: Mapped[str] = mapped_column(String(20), nullable=False, default="low")
    priority_reason: Mapped[list[dict[str, object]]] = mapped_column(
        JSON, nullable=False, default=list
    )
    priority_overridden: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    priority_override_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    assigned_to: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True
    )
    do_not_contact: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False, index=True)
    consent_source: Mapped[str] = mapped_column(String(255), nullable=False, default="unspecified")
    retention_until: Mapped[Date | None] = mapped_column(Date, nullable=True, index=True)
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now
    )
    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now, onupdate=utc_now
    )
    last_contact_at: Mapped[DateTime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    assignee: Mapped["User | None"] = relationship(
        "User", back_populates="assigned_leads", foreign_keys=[assigned_to]
    )
    conversations: Mapped[list["Conversation"]] = relationship(
        "Conversation", back_populates="lead", cascade="all, delete-orphan"
    )
    follow_ups: Mapped[list["FollowUp"]] = relationship(
        "FollowUp", back_populates="lead", cascade="all, delete-orphan"
    )


class Conversation(db.Model):
    __tablename__ = "conversations"
    __table_args__ = (
        UniqueConstraint(
            "channel", "external_conversation_id", name="uq_conversations_channel_ext_id"
        ),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    lead_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("leads.id", ondelete="CASCADE"), nullable=False, index=True
    )
    channel: Mapped[str] = mapped_column(String(40), nullable=False, index=True)
    external_conversation_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    language: Mapped[str] = mapped_column(String(20), nullable=False, default="unclear")
    needs_human_review: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    review_reasons: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now
    )
    updated_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now, onupdate=utc_now
    )

    lead: Mapped["Lead"] = relationship("Lead", back_populates="conversations")
    messages: Mapped[list["Message"]] = relationship(
        "Message", back_populates="conversation", cascade="all, delete-orphan"
    )
    reply_drafts: Mapped[list["ReplyDraft"]] = relationship(
        "ReplyDraft", back_populates="conversation", cascade="all, delete-orphan"
    )


class Message(db.Model):
    __tablename__ = "messages"
    __table_args__ = (
        UniqueConstraint(
            "channel", "external_message_id", name="uq_messages_channel_external_id"
        ),
    )

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    conversation_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("conversations.id", ondelete="CASCADE"), nullable=False, index=True
    )
    channel: Mapped[str] = mapped_column(String(40), nullable=False)
    external_message_id: Mapped[str | None] = mapped_column(String(128), nullable=True)
    sender_type: Mapped[str] = mapped_column(String(20), nullable=False, default="customer")
    text_original: Mapped[str | None] = mapped_column(Text, nullable=True)
    text_redacted: Mapped[str] = mapped_column(Text, nullable=False)
    detected_language: Mapped[str] = mapped_column(String(20), nullable=False, default="unclear")
    received_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now, index=True
    )
    processing_status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="processed", index=True
    )
    injection_flagged: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    pii_masked_tokens: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)

    conversation: Mapped["Conversation"] = relationship("Conversation", back_populates="messages")


class FollowUp(db.Model):
    __tablename__ = "follow_ups"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    lead_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("leads.id", ondelete="CASCADE"), nullable=False, index=True
    )
    due_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(30), nullable=False, default="due", index=True)
    reason: Mapped[str] = mapped_column(Text, nullable=False)
    follow_up_category: Mapped[str] = mapped_column(
        String(30), nullable=False, default="customer_quiet"
    )
    suggested_draft: Mapped[str | None] = mapped_column(Text, nullable=True)
    completed_at: Mapped[DateTime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    attempt_number: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    max_attempts: Mapped[int] = mapped_column(Integer, nullable=False, default=3)
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now
    )

    lead: Mapped["Lead"] = relationship("Lead", back_populates="follow_ups")


class ReplyDraft(db.Model):
    __tablename__ = "reply_drafts"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    conversation_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("conversations.id", ondelete="CASCADE"), nullable=False, index=True
    )
    message_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("messages.id", ondelete="CASCADE"), nullable=False, index=True
    )
    draft_text: Mapped[str] = mapped_column(Text, nullable=False)
    language: Mapped[str] = mapped_column(String(20), nullable=False, default="English")
    approval_status: Mapped[str] = mapped_column(
        String(30), nullable=False, default="pending", index=True
    )
    approved_by: Mapped[str | None] = mapped_column(
        String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    edited_by_human: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    abstained: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    abstention_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    confidence: Mapped[str] = mapped_column(String(16), nullable=False, default="medium")
    evidence_chunk_ids: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now
    )

    conversation: Mapped["Conversation"] = relationship(
        "Conversation", back_populates="reply_drafts"
    )


class KnowledgeDocument(db.Model):
    __tablename__ = "knowledge_documents"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    filename: Mapped[str] = mapped_column(String(255), nullable=False)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    source: Mapped[str] = mapped_column(String(255), nullable=False)
    version: Mapped[str] = mapped_column(String(32), nullable=False)
    effective_date: Mapped[Date] = mapped_column(Date, nullable=False)
    language: Mapped[str] = mapped_column(String(20), nullable=False, default="Bilingual")
    processing_status: Mapped[str] = mapped_column(
        String(20), nullable=False, default="processing", index=True
    )
    chunk_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    owner: Mapped[str] = mapped_column(String(120), nullable=False)
    created_at: Mapped[DateTime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utc_now
    )

    chunks: Mapped[list["KnowledgeChunk"]] = relationship(
        "KnowledgeChunk", back_populates="document", cascade="all, delete-orphan"
    )
