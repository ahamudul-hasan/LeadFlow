from flask import Flask
from app.routes.ai_quality import ai_quality_bp
from app.routes.ai_runs import ai_runs_bp
from app.routes.audit import audit_bp
from app.routes.auth import auth_bp
from app.routes.conversations import conversations_bp
from app.routes.dashboard import dashboard_bp
from app.routes.drafts import drafts_bp
from app.routes.follow_ups import follow_ups_bp
from app.routes.health import health_bp
from app.routes.knowledge import knowledge_bp
from app.routes.leads import leads_bp
from app.routes.reports import reports_bp


def register_blueprints(app: Flask) -> None:
    """Register all feature-area Flask blueprints."""
    for bp in (
        health_bp,
        auth_bp,
        dashboard_bp,
        leads_bp,
        conversations_bp,
        drafts_bp,
        follow_ups_bp,
        knowledge_bp,
        reports_bp,
        ai_quality_bp,
        ai_runs_bp,
        audit_bp,
    ):
        app.register_blueprint(bp)
