from __future__ import annotations

import uuid
from datetime import datetime, timezone


def generate_uuid() -> str:
    """Return a compact string UUID primary key."""
    return str(uuid.uuid4())


def utc_now() -> datetime:
    """Return timezone-aware UTC timestamp."""
    return datetime.now(timezone.utc)
