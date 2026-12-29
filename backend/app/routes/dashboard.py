from __future__ import annotations

from flask import Blueprint, jsonify
from sqlalchemy import func, select
from app.extensions import db
from app.models.crm import Conversation, FollowUp, Lead
from app.utils.auth_guard import require_auth

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


@dashboard_bp.get("/status")
def dashboard_status():
    return jsonify({"feature": "dashboard", "status": "configured"}), 200


@dashboard_bp.get("/metrics")
@require_auth
def get_dashboard_metrics():
    total_enquiries = db.session.scalar(select(func.count(Lead.id))) or 0
    stage_rows = db.session.execute(
        select(Lead.status, func.count(Lead.id)).group_by(Lead.status)
    ).all()
    stage_counts = {status: count for status, count in stage_rows}

    channel_rows = db.session.execute(
        select(Lead.source, func.count(Lead.id)).group_by(Lead.source)
    ).all()
    channel_counts = {source: count for source, count in channel_rows}

    follow_ups_due = (
        db.session.scalar(select(func.count(FollowUp.id)).where(FollowUp.status == "due")) or 0
    )
    needs_review_count = (
        db.session.scalar(
            select(func.count(Conversation.id)).where(Conversation.needs_human_review.is_(True))
        )
        or 0
    )

    return (
        jsonify(
            {
                "metrics": {
                    "totalEnquiries": total_enquiries,
                    "newLeads": stage_counts.get("New", 0),
                    "contactedLeads": stage_counts.get("Contacted", 0),
                    "interestedLeads": stage_counts.get("Interested", 0),
                    "paidCustomers": stage_counts.get("Paid", 0),
                    "lostLeads": stage_counts.get("Lost", 0),
                    "followUpsDue": follow_ups_due,
                    "needsReviewCount": needs_review_count,
                    "byChannel": channel_counts,
                }
            }
        ),
        200,
    )
