import logging
import re
from urllib.parse import urlsplit, urlunsplit
from .config import get_settings

BEARER_RE = re.compile(r"(Bearer\s+)[A-Za-z0-9\-._~+/]+=*", re.IGNORECASE)
URL_CREDS_RE = re.compile(r"(https?|rtsp)://[^/@\s]+:[^/@\s]+@", re.IGNORECASE)


def redact_secrets(text: str) -> str:
    """Scrub API keys, JWT secrets, Bearer tokens, and URL credentials from any text."""
    if not text:
        return text

    settings = get_settings()
    candidates = [
        settings.camera_api_key.get_secret_value(),
        settings.camera_api_key_previous.get_secret_value() if settings.camera_api_key_previous else "",
        settings.jwt_secret_key.get_secret_value(),
        settings.jwt_secret_key_previous.get_secret_value() if settings.jwt_secret_key_previous else "",
    ]
    cleaned = text
    for secret in candidates:
        if secret and len(secret) >= 4:
            cleaned = cleaned.replace(secret, "[REDACTED]")

    cleaned = BEARER_RE.sub(r"\1[REDACTED]", cleaned)
    cleaned = URL_CREDS_RE.sub(r"\1://[REDACTED]@", cleaned)
    return cleaned


def strip_url_credentials(url: str) -> str:
    """Remove any embedded username:password from stream or API URLs before returning data."""
    parts = urlsplit(url)
    if not parts.username and not parts.password:
        return url
    host = parts.hostname or ""
    if parts.port:
        host = f"{host}:{parts.port}"
    return urlunsplit((parts.scheme, host, parts.path, parts.query, parts.fragment))


class RedactingFilter(logging.Filter):
    """Logging filter that guarantees secrets never reach log handlers."""

    def filter(self, record: logging.LogRecord) -> bool:
        if isinstance(record.msg, str):
            record.msg = redact_secrets(record.msg)
        if record.args:
            if isinstance(record.args, tuple):
                record.args = tuple(redact_secrets(str(a)) if isinstance(a, str) else a for a in record.args)
            elif isinstance(record.args, dict):
                record.args = {k: redact_secrets(str(v)) if isinstance(v, str) else v for k, v in record.args.items()}
        return True


def configure_logging() -> logging.Logger:
    logger = logging.getLogger("road_guardian")
    if not logger.handlers:
        handler = logging.StreamHandler()
        handler.setFormatter(logging.Formatter("%(asctime)s [%(levelname)s] %(name)s: %(message)s"))
        handler.addFilter(RedactingFilter())
        logger.addHandler(handler)
    logger.setLevel(logging.INFO)
    return logger
