from datetime import datetime
from pydantic import BaseModel, ConfigDict


class HealthOut(BaseModel):
    status: str
    database: str
    camera_provider: str
    camera_key_configured: bool


class RoadOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    slug: str
    name: str
    corridor: str
    lat: float
    lng: float
    speed_limit_kmh: int
    risk_level: str
    vehicles_now: int
    speeding_cars_last_hour: int
    alerts_open: int
    now_summary: str
    helmet_wear_rate_percent: int
    seatbelt_rate_percent: int
    sudden_braking_count: int
    close_following_count: int
    reasons_json: list
    suggested_actions_json: list
    history_summary_sentence: str
    hourly_history_json: list
    recent_events_json: list
    updated_at: datetime


class CameraOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    external_id: str
    name: str
    road_id: int
    provider: str
    is_online: bool
    is_calibrated: bool
    privacy_blur_active: bool
    last_frame_at: datetime | None


class AlertOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    road_id: int
    road_name: str
    camera_id: int | None
    camera_name: str | None
    risk_level: str
    title: str
    plain_description: str
    status: str
    has_privacy_blurred_clip: bool
    created_at: datetime


class BlackSpotOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    road_id: int
    road_name: str
    lat: float
    lng: float
    radius_metres: int
    accidents_in_three_years: int
    severity_summary: str
    plain_summary: str
    top_causes_json: list
    recommended_fix: str
    scene_layout: str
    gi_star_z_score: str
    empirical_bayes_index: str
