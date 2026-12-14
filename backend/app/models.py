from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[str] = mapped_column(String(32), default="viewer", nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)


class Road(Base):
    __tablename__ = "roads"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    corridor: Mapped[str] = mapped_column(String(255), nullable=False)
    lat: Mapped[float] = mapped_column(Float, nullable=False)
    lng: Mapped[float] = mapped_column(Float, nullable=False)
    speed_limit_kmh: Mapped[int] = mapped_column(Integer, nullable=False)
    risk_level: Mapped[str] = mapped_column(String(32), default="safe", nullable=False)
    vehicles_now: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    speeding_cars_last_hour: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    now_summary: Mapped[str] = mapped_column(Text, nullable=False)
    helmet_wear_rate_percent: Mapped[int] = mapped_column(Integer, default=100, nullable=False)
    seatbelt_rate_percent: Mapped[int] = mapped_column(Integer, default=100, nullable=False)
    sudden_braking_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    close_following_count: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    reasons_json: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    suggested_actions_json: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    history_summary_sentence: Mapped[str] = mapped_column(Text, default="", nullable=False)
    hourly_history_json: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    recent_events_json: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    cameras: Mapped[list["Camera"]] = relationship(back_populates="road", cascade="all, delete-orphan")
    alerts: Mapped[list["Alert"]] = relationship(back_populates="road", cascade="all, delete-orphan")
    black_spots: Mapped[list["BlackSpot"]] = relationship(back_populates="road", cascade="all, delete-orphan")


class Camera(Base):
    __tablename__ = "cameras"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    external_id: Mapped[str] = mapped_column(String(120), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    road_id: Mapped[int] = mapped_column(ForeignKey("roads.id", ondelete="CASCADE"), nullable=False)
    provider: Mapped[str] = mapped_column(String(64), default="mock", nullable=False)
    is_online: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_calibrated: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    privacy_blur_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    last_frame_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    road: Mapped["Road"] = relationship(back_populates="cameras")
    alerts: Mapped[list["Alert"]] = relationship(back_populates="camera")


class Alert(Base):
    __tablename__ = "alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    road_id: Mapped[int] = mapped_column(ForeignKey("roads.id", ondelete="CASCADE"), nullable=False)
    camera_id: Mapped[int | None] = mapped_column(ForeignKey("cameras.id", ondelete="SET NULL"), nullable=True)
    risk_level: Mapped[str] = mapped_column(String(32), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    plain_description: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[str] = mapped_column(String(32), default="open", nullable=False)
    has_privacy_blurred_clip: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)

    road: Mapped["Road"] = relationship(back_populates="alerts")
    camera: Mapped["Camera | None"] = relationship(back_populates="alerts")


class BlackSpot(Base):
    __tablename__ = "black_spots"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    road_id: Mapped[int] = mapped_column(ForeignKey("roads.id", ondelete="CASCADE"), nullable=False)
    lat: Mapped[float] = mapped_column(Float, nullable=False)
    lng: Mapped[float] = mapped_column(Float, nullable=False)
    radius_metres: Mapped[int] = mapped_column(Integer, default=100, nullable=False)
    accidents_in_three_years: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    severity_summary: Mapped[str] = mapped_column(String(255), nullable=False)
    plain_summary: Mapped[str] = mapped_column(String(255), nullable=False)
    top_causes_json: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    recommended_fix: Mapped[str] = mapped_column(Text, nullable=False)
    scene_layout: Mapped[str] = mapped_column(String(32), default="crossing", nullable=False)
    gi_star_z_score: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    empirical_bayes_index: Mapped[str] = mapped_column(String(160), default="", nullable=False)

    road: Mapped["Road"] = relationship(back_populates="black_spots")
