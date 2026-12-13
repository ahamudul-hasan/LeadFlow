import time
from flask import Blueprint, current_app, jsonify
from sqlalchemy import text
from sqlalchemy.exc import OperationalError
from app.extensions import db

health_bp = Blueprint("health", __name__, url_prefix="/api")


def _check_database() -> str:
    """Ping the database with one brief retry to handle idle Neon wakeups."""
    if not current_app.config.get("SQLALCHEMY_DATABASE_URI"):
        return "unconfigured"

    for attempt in range(2):
        try:
            db.session.execute(text("SELECT 1"))
            return "ok"
        except OperationalError:
            db.session.rollback()
            if attempt == 0:
                time.sleep(0.4)
                continue
            return "error"
        except Exception:
            db.session.rollback()
            return "error"
    return "error"


@health_bp.get("/health")
def health_check():
    """Return service and database connectivity status without exposing secrets."""
    db_status = _check_database()
    status_code = 200 if db_status == "ok" else 503
    return (
        jsonify(
            {
                "service": "leadflow-api",
                "environment": current_app.config.get("ENV_NAME", "development"),
                "status": "ok" if db_status == "ok" else "degraded",
                "database": db_status,
            }
        ),
        status_code,
    )
