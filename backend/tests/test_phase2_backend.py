import os
from fastapi.testclient import TestClient

os.environ.setdefault("DATABASE_URL", "sqlite:///./test_road_guardian.db")

from app.config import get_settings, reload_settings  # noqa: E402
from app.database import Base, engine  # noqa: E402
from app.logging_utils import redact_secrets, strip_url_credentials  # noqa: E402
from app.main import app  # noqa: E402


def setup_module():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)


def teardown_module():
    Base.metadata.drop_all(bind=engine)
    engine.dispose()
    if os.path.exists("test_road_guardian.db"):
        os.remove("test_road_guardian.db")


def test_health_and_seeded_endpoints():
    with TestClient(app) as client:
        health = client.get("/health")
        assert health.status_code == 200
        assert health.json()["status"] == "ok"

        roads = client.get("/api/roads")
        assert roads.status_code == 200
        assert len(roads.json()) == 5

        alerts = client.get("/api/alerts")
        assert alerts.status_code == 200
        assert len(alerts.json()) == 5

        spots = client.get("/api/black-spots")
        assert spots.status_code == 200
        assert len(spots.json()) == 3

        cams = client.get("/api/cameras")
        assert cams.status_code == 200
        assert len(cams.json()) == 5

        snap = client.get("/api/cameras/CAM-MOCK-01/snapshot")
        assert snap.status_code == 200
        assert b"Faces &amp; plates blurred" in snap.content


def test_offline_camera_plain_error():
    with TestClient(app) as client:
        resp = client.get("/api/cameras/NONEXISTENT/snapshot")
        assert resp.status_code == 503
        assert "offline" in resp.json()["detail"].lower()


def test_secrets_redacted_and_never_in_responses():
    settings = get_settings()
    cam_key = settings.camera_api_key.get_secret_value()
    jwt_key = settings.jwt_secret_key.get_secret_value()

    assert strip_url_credentials("rtsp://admin:superpass@10.0.0.5:554/live") == "rtsp://10.0.0.5:554/live"
    assert "[REDACTED]" in redact_secrets("Authorization: Bearer abc123secrettoken")
    if cam_key:
        assert cam_key not in redact_secrets(f"failed with {cam_key}")

    with TestClient(app) as client:
        for path in ("/health", "/api/roads", "/api/alerts", "/api/black-spots", "/api/cameras"):
            body = client.get(path).text
            if cam_key:
                assert cam_key not in body
            if jwt_key and len(jwt_key) >= 4:
                assert jwt_key not in body


def test_zero_downtime_key_rotation_helper(monkeypatch):
    monkeypatch.setenv("CAMERA_API_KEY", "new-primary-key")
    monkeypatch.setenv("CAMERA_API_KEY_PREVIOUS", "old-fallback-key")
    rotated = reload_settings()
    assert rotated.active_camera_keys() == ["new-primary-key", "old-fallback-key"]
    reload_settings()
