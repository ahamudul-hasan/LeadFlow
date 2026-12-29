from __future__ import annotations

import threading
import time
from collections import defaultdict, deque
from functools import wraps
from flask import current_app, g, jsonify, request


class InMemoryRateLimiter:
    """Thread-safe sliding-window rate limiter scoped per Flask app instance."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._buckets: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str, max_requests: int, window_seconds: int) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            bucket = self._buckets[key]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) >= max_requests:
                retry_after = max(1, int(bucket[0] + window_seconds - now) + 1)
                return False, retry_after
            bucket.append(now)
            return True, 0

    def reset(self) -> None:
        with self._lock:
            self._buckets.clear()


def get_rate_limiter() -> InMemoryRateLimiter:
    limiter = current_app.extensions.get("leadflow_rate_limiter")
    if limiter is None:
        limiter = InMemoryRateLimiter()
        current_app.extensions["leadflow_rate_limiter"] = limiter
    return limiter


def rate_limit(max_requests: int, window_seconds: int, key_prefix: str):
    """Enforce per-IP sliding-window rate limits on sensitive endpoints."""

    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if current_app.config.get("RATE_LIMIT_ENABLED", True):
                client_ip = request.remote_addr or "unknown"
                key = f"{key_prefix}:{client_ip}"
                allowed, retry_after = get_rate_limiter().check(
                    key, max_requests=max_requests, window_seconds=window_seconds
                )
                if not allowed:
                    resp = jsonify(
                        {
                            "error": {
                                "code": "rate_limit_exceeded",
                                "message": "Too many requests. Please try again later.",
                            },
                            "request_id": getattr(g, "request_id", None),
                        }
                    )
                    resp.status_code = 429
                    resp.headers["Retry-After"] = str(retry_after)
                    return resp
            return fn(*args, **kwargs)

        return wrapper

    return decorator
