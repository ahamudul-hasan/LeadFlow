import time
import uuid
from flask import Flask, g, request
from flask_cors import CORS
from config import Config
from app.extensions import db, migrate
from app.routes import register_blueprints
from app.utils.errors import register_error_handlers
from app.utils.logging_config import configure_logging


def create_app(config_class: type[Config] = Config) -> Flask:
    app = Flask(__name__)
    app.config.from_object(config_class)

    configure_logging(app)

    CORS(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )

    if app.config.get("SQLALCHEMY_DATABASE_URI"):
        from app import models  # noqa: F401 — ensure all models register with SQLAlchemy metadata

        db.init_app(app)
        migrate.init_app(app, db)

    register_blueprints(app)
    register_error_handlers(app)

    @app.before_request
    def _start_request_tracking():
        g.request_id = request.headers.get("X-Request-ID") or uuid.uuid4().hex[:12]
        g.request_started_at = time.monotonic()

    @app.after_request
    def _log_request_summary(response):
        started = getattr(g, "request_started_at", None)
        elapsed_ms = round((time.monotonic() - started) * 1000, 1) if started else 0.0
        request_id = getattr(g, "request_id", "-")
        response.headers["X-Request-ID"] = request_id
        # Log only safe metadata: never request bodies, raw message text, or secrets.
        app.logger.info(
            "http_request method=%s path=%s status=%s duration_ms=%s request_id=%s",
            request.method,
            request.path,
            response.status_code,
            elapsed_ms,
            request_id,
        )
        return response

    return app
