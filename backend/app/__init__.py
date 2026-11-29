from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from app.extensions import db, migrate
from app.routes.health import health_bp


def create_app(config_class: type[Config] = Config) -> Flask:
    app = Flask(__name__)
    app.config.from_object(config_class)

    CORS(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})

    if app.config.get("SQLALCHEMY_DATABASE_URI"):
        db.init_app(app)
        migrate.init_app(app, db)

    app.register_blueprint(health_bp)

    @app.errorhandler(404)
    def not_found(_err):
        return jsonify({"error": "not_found", "message": "Resource not found"}), 404

    @app.errorhandler(500)
    def server_error(_err):
        return jsonify({"error": "internal_error", "message": "An unexpected error occurred"}), 500

    return app
