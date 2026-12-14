from abc import ABC, abstractmethod
from dataclasses import dataclass
import threading
import time
from typing import Callable, TypeVar

from ..config import Settings, get_settings
from ..logging_utils import configure_logging, redact_secrets, strip_url_credentials

logger = configure_logging()
T = TypeVar("T")


class CameraOfflineError(Exception):
    """Plain-language exception raised when a camera cannot be reached."""

    def __init__(self, message: str = "This camera is currently offline. Please try again shortly.") -> None:
        super().__init__(redact_secrets(message))


@dataclass(frozen=True)
class CameraInfo:
    external_id: str
    name: str
    road_slug: str
    is_online: bool
    is_calibrated: bool
    sanitized_stream_hint: str


class RateLimiter:
    """Thread-safe sliding interval limiter for outbound camera API calls."""

    def __init__(self, max_per_minute: int) -> None:
        self._min_interval = 60.0 / max(1, max_per_minute)
        self._lock = threading.Lock()
        self._last_call = 0.0

    def wait_turn(self) -> None:
        with self._lock:
            now = time.monotonic()
            wait = self._min_interval - (now - self._last_call)
            if wait > 0:
                time.sleep(wait)
            self._last_call = time.monotonic()


class CameraProviderAdapter(ABC):
    """Vendor-agnostic interface so new camera providers plug in cleanly."""

    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self._rate_limiter = RateLimiter(settings.camera_rate_limit_per_min)

    def _run_with_resilience(self, operation_name: str, fn: Callable[[], T], max_retries: int = 2) -> T:
        delay = 0.25
        for attempt in range(max_retries + 1):
            self._rate_limiter.wait_turn()
            try:
                return fn()
            except CameraOfflineError:
                raise
            except Exception as exc:
                logger.warning("Camera provider %s failed (attempt %d): %s", operation_name, attempt + 1, redact_secrets(str(exc)))
                if attempt >= max_retries:
                    raise CameraOfflineError() from exc
                time.sleep(delay)
                delay *= 2
        raise CameraOfflineError()

    @abstractmethod
    def list_cameras(self) -> list[CameraInfo]:
        """Return camera metadata without exposing provider keys or stream credentials."""

    @abstractmethod
    def fetch_snapshot(self, external_id: str) -> bytes:
        """Fetch a single privacy-safe snapshot frame from the backend adapter."""


class MockCameraProvider(CameraProviderAdapter):
    """Deterministic mock camera provider for Phase 2 development and testing."""

    _MOCK_CAMERAS = [
        CameraInfo("CAM-MOCK-01", "North Gate Overpass Cam", "central-avenue-school-crossing", True, True, strip_url_credentials("https://mock.camera.local/streams/cam-01")),
        CameraInfo("CAM-MOCK-02", "East Curve Mast Cam", "harbor-ring-east-curve", True, True, strip_url_credentials("https://mock.camera.local/streams/cam-02")),
        CameraInfo("CAM-MOCK-03", "Bridge Toll Gantry Cam", "riverview-bridge-southbound", True, False, strip_url_credentials("https://mock.camera.local/streams/cam-03")),
        CameraInfo("CAM-MOCK-04", "Civic Square Pole Cam", "oakwood-parkway-civic-square", True, True, strip_url_credentials("https://mock.camera.local/streams/cam-04")),
        CameraInfo("CAM-MOCK-05", "Station West Cam", "market-station-bypass", True, True, strip_url_credentials("https://mock.camera.local/streams/cam-05")),
    ]

    def list_cameras(self) -> list[CameraInfo]:
        keys = self._settings.active_camera_keys()
        logger.info("Listing %d mock cameras (backend key configured: %s)", len(self._MOCK_CAMERAS), bool(keys))
        return self._run_with_resilience("list_cameras", lambda: list(self._MOCK_CAMERAS))

    def fetch_snapshot(self, external_id: str) -> bytes:
        def _build_svg() -> bytes:
            cam = next((c for c in self._MOCK_CAMERAS if c.external_id == external_id), None)
            if not cam or not cam.is_online:
                raise CameraOfflineError()
            svg = (
                f'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">'
                f'<rect width="640" height="360" fill="#1e293b"/>'
                f'<polygon points="150,120 490,120 620,360 20,360" fill="#475569"/>'
                f'<text x="24" y="36" fill="#f8fafc" font-size="18" font-family="sans-serif">{cam.name} (Mock)</text>'
                f'<text x="24" y="62" fill="#94a3b8" font-size="13" font-family="sans-serif">Faces &amp; plates blurred by default</text>'
                f"</svg>"
            )
            return svg.encode("utf-8")

        return self._run_with_resilience(f"fetch_snapshot:{external_id}", _build_svg)


def get_camera_adapter(settings: Settings | None = None) -> CameraProviderAdapter:
    cfg = settings or get_settings()
    provider = cfg.camera_provider.strip().lower()
    if provider == "mock":
        return MockCameraProvider(cfg)
    # Real vendor adapters plug in here in Phase 4 after mock verification.
    logger.warning("Unknown camera provider '%s'; falling back to mock provider.", provider)
    return MockCameraProvider(cfg)
