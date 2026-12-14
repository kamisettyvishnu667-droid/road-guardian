from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

from .adapters import CameraOfflineError, get_camera_adapter
from .config import get_settings
from .database import SessionLocal, get_db
from .logging_utils import configure_logging, redact_secrets
from .models import Alert, BlackSpot, Camera, Road
from .schemas import AlertOut, BlackSpotOut, CameraOut, HealthOut, RoadOut
from .seed import seed_database

logger = configure_logging()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    with SessionLocal() as db:
        seed_database(db)
    logger.info("Road Guardian backend started (camera_provider=%s)", get_settings().camera_provider)
    yield


app = FastAPI(
    title="Road Guardian API",
    version="0.2.0",
    description="Phase 2 backend with database models, seed data, and secret-safe camera adapter.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def safe_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    logger.error("Unhandled backend error: %s", redact_secrets(str(exc)))
    return JSONResponse(status_code=500, content={"detail": "Something went wrong on our side. Please try again."})


@app.get("/health", response_model=HealthOut)
def health_check(db: Session = Depends(get_db)) -> HealthOut:
    db.execute(text("SELECT 1"))
    settings = get_settings()
    return HealthOut(
        status="ok",
        database="sqlite" if settings.database_url.startswith("sqlite") else "postgresql",
        camera_provider=settings.camera_provider,
        camera_key_configured=bool(settings.active_camera_keys()),
    )


def _road_to_schema(road: Road, open_alerts: int) -> RoadOut:
    return RoadOut(
        id=road.id,
        slug=road.slug,
        name=road.name,
        corridor=road.corridor,
        lat=road.lat,
        lng=road.lng,
        speed_limit_kmh=road.speed_limit_kmh,
        risk_level=road.risk_level,
        vehicles_now=road.vehicles_now,
        speeding_cars_last_hour=road.speeding_cars_last_hour,
        alerts_open=open_alerts,
        now_summary=road.now_summary,
        helmet_wear_rate_percent=road.helmet_wear_rate_percent,
        seatbelt_rate_percent=road.seatbelt_rate_percent,
        sudden_braking_count=road.sudden_braking_count,
        close_following_count=road.close_following_count,
        reasons_json=road.reasons_json,
        suggested_actions_json=road.suggested_actions_json,
        history_summary_sentence=road.history_summary_sentence,
        hourly_history_json=road.hourly_history_json,
        recent_events_json=road.recent_events_json,
        updated_at=road.updated_at,
    )


@app.get("/api/roads", response_model=list[RoadOut])
def list_roads(db: Session = Depends(get_db)) -> list[RoadOut]:
    roads = db.scalars(select(Road)).all()
    counts = dict(
        db.execute(select(Alert.road_id, func.count(Alert.id)).where(Alert.status == "open").group_by(Alert.road_id)).all()
    )
    return [_road_to_schema(r, counts.get(r.id, 0)) for r in roads]


@app.get("/api/roads/{slug}", response_model=RoadOut)
def get_road(slug: str, db: Session = Depends(get_db)) -> RoadOut:
    road = db.scalar(select(Road).where(Road.slug == slug))
    if not road:
        raise HTTPException(status_code=404, detail="Road not found.")
    open_count = db.scalar(select(func.count(Alert.id)).where(Alert.road_id == road.id, Alert.status == "open")) or 0
    return _road_to_schema(road, open_count)


@app.get("/api/alerts", response_model=list[AlertOut])
def list_alerts(db: Session = Depends(get_db)) -> list[AlertOut]:
    alerts = db.scalars(select(Alert).order_by(Alert.created_at.desc())).all()
    return [
        AlertOut(
            id=a.id,
            road_id=a.road_id,
            road_name=a.road.name,
            camera_id=a.camera_id,
            camera_name=a.camera.name if a.camera else None,
            risk_level=a.risk_level,
            title=a.title,
            plain_description=a.plain_description,
            status=a.status,
            has_privacy_blurred_clip=a.has_privacy_blurred_clip,
            created_at=a.created_at,
        )
        for a in alerts
    ]


@app.get("/api/black-spots", response_model=list[BlackSpotOut])
def list_black_spots(db: Session = Depends(get_db)) -> list[BlackSpotOut]:
    spots = db.scalars(select(BlackSpot).order_by(BlackSpot.accidents_in_three_years.desc())).all()
    return [
        BlackSpotOut(
            id=s.id,
            name=s.name,
            road_id=s.road_id,
            road_name=s.road.name,
            lat=s.lat,
            lng=s.lng,
            radius_metres=s.radius_metres,
            accidents_in_three_years=s.accidents_in_three_years,
            severity_summary=s.severity_summary,
            plain_summary=s.plain_summary,
            top_causes_json=s.top_causes_json,
            recommended_fix=s.recommended_fix,
            scene_layout=s.scene_layout,
            gi_star_z_score=s.gi_star_z_score,
            empirical_bayes_index=s.empirical_bayes_index,
        )
        for s in spots
    ]


@app.get("/api/cameras", response_model=list[CameraOut])
def list_cameras(db: Session = Depends(get_db)) -> list[CameraOut]:
    adapter = get_camera_adapter()
    adapter.list_cameras()
    cameras = db.scalars(select(Camera)).all()
    return [CameraOut.model_validate(c) for c in cameras]


@app.get("/api/cameras/{external_id}/snapshot")
def get_camera_snapshot(external_id: str) -> Response:
    adapter = get_camera_adapter()
    try:
        frame = adapter.fetch_snapshot(external_id)
    except CameraOfflineError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return Response(content=frame, media_type="image/svg+xml")
