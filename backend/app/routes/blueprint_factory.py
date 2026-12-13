from flask import Blueprint, jsonify


def make_feature_blueprint(name: str, url_prefix: str) -> Blueprint:
    """Create a feature blueprint with a uniform baseline status endpoint."""
    bp = Blueprint(name, __name__, url_prefix=url_prefix)

    @bp.get("/status")
    def blueprint_status():
        return jsonify({"feature": name, "status": "configured"}), 200

    return bp
