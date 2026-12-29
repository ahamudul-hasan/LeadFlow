import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
ROOT_DIR = BASE_DIR.parent
load_dotenv(ROOT_DIR / ".env")


def _sqlalchemy_uri(raw_url: str) -> str:
    """Ensure SQLAlchemy uses the installed psycopg v3 driver."""
    if raw_url.startswith("postgresql://"):
        return raw_url.replace("postgresql://", "postgresql+psycopg://", 1)
    if raw_url.startswith("postgres://"):
        return raw_url.replace("postgres://", "postgresql+psycopg://", 1)
    return raw_url


class Config:
    ENV_NAME = os.getenv("FLASK_ENV", "development")
    LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-change-me")
    AUTH_TOKEN_TTL_SECONDS = int(os.getenv("AUTH_TOKEN_TTL_SECONDS", "86400"))
    RATE_LIMIT_ENABLED = os.getenv("RATE_LIMIT_ENABLED", "true").lower() == "true"
    SQLALCHEMY_DATABASE_URI = _sqlalchemy_uri(os.getenv("DATABASE_URL", ""))
    DIRECT_DATABASE_URL = os.getenv("DIRECT_DATABASE_URL", "")
    DIRECT_SQLALCHEMY_DATABASE_URI = _sqlalchemy_uri(DIRECT_DATABASE_URL) if DIRECT_DATABASE_URL else SQLALCHEMY_DATABASE_URI
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,
        "pool_recycle": 300,
        "connect_args": {"connect_timeout": 10},
    }
    CORS_ORIGINS = [
        origin.strip()
        for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")
        if origin.strip()
    ]
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    EMBEDDING_MODEL = os.getenv(
        "EMBEDDING_MODEL",
        "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2",
    )
    FAISS_INDEX_PATH = str(
        (BASE_DIR / os.getenv("FAISS_INDEX_PATH", "../knowledge_base/faiss_index")).resolve()
    )


class TestingConfig(Config):
    TESTING = True
    ENV_NAME = "testing"
