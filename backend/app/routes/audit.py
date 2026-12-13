from app.routes.blueprint_factory import make_feature_blueprint

audit_bp = make_feature_blueprint("audit", "/api/audit-logs")
