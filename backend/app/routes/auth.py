from app.routes.blueprint_factory import make_feature_blueprint

auth_bp = make_feature_blueprint("auth", "/api/auth")
