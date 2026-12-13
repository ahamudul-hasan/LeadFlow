from app.routes.blueprint_factory import make_feature_blueprint

conversations_bp = make_feature_blueprint("conversations", "/api/conversations")
