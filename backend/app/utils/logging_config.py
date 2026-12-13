from __future__ import annotations

import logging
import re
from flask import Flask

_SECRET_PATTERNS = [
    (re.compile(r"postgresql(?:\+\w+)?://[^\s]+", re.IGNORECASE), "[REDACTED_DB_URL]"),
    (re.compile(r"Bearer\s+[A-Za-z0-9\-._~+/]+=*", re.IGNORECASE), "Bearer [REDACTED_TOKEN]"),
    (re.compile(r"AIza[0-9A-Za-z\-_]{20,}"), "[REDACTED_API_KEY]"),
    (re.compile(r"(?:\+?88)?01[3-9]\d{8}"), "[REDACTED_PHONE]"),
    (re.compile(r"[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}"), "[REDACTED_EMAIL]"),
]


def scrub_sensitive_text(text: str) -> str:
    """Redact common secrets, URLs, phones, and emails before writing to logs."""
    cleaned = text
    for pattern, replacement in _SECRET_PATTERNS:
        cleaned = pattern.sub(replacement, cleaned)
    return cleaned


class SafeLogFilter(logging.Filter):
    """Logging filter that strips secrets and raw PII from log messages."""

    def filter(self, record: logging.LogRecord) -> bool:
        if isinstance(record.msg, str):
            record.msg = scrub_sensitive_text(record.msg)
        if record.args:
            if isinstance(record.args, tuple):
                record.args = tuple(
                    scrub_sensitive_text(a) if isinstance(a, str) else a for a in record.args
                )
            elif isinstance(record.args, dict):
                record.args = {
                    k: scrub_sensitive_text(v) if isinstance(v, str) else v
                    for k, v in record.args.items()
                }
        return True


def configure_logging(app: Flask) -> None:
    """Attach safe formatting and redaction filters to Flask and Werkzeug loggers."""
    log_level_name = str(app.config.get("LOG_LEVEL", "INFO")).upper()
    log_level = getattr(logging, log_level_name, logging.INFO)

    safe_filter = SafeLogFilter()
    formatter = logging.Formatter(
        fmt="%(asctime)s %(levelname)s [%(name)s] %(message)s",
        datefmt="%Y-%m-%dT%H:%M:%S%z",
    )

    if not app.logger.handlers:
        handler = logging.StreamHandler()
        app.logger.addHandler(handler)

    for handler in app.logger.handlers:
        handler.setFormatter(formatter)
        if not any(isinstance(f, SafeLogFilter) for f in handler.filters):
            handler.addFilter(safe_filter)

    app.logger.setLevel(log_level)

    werkzeug_logger = logging.getLogger("werkzeug")
    for handler in werkzeug_logger.handlers:
        if not any(isinstance(f, SafeLogFilter) for f in handler.filters):
            handler.addFilter(safe_filter)
