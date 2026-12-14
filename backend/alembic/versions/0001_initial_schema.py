"""Initial Phase 2 schema

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-14
"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = "0001_initial_schema"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("hashed_password", sa.String(length=255), nullable=False),
        sa.Column("role", sa.String(length=32), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_users_id", "users", ["id"])
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    op.create_table(
        "roads",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("slug", sa.String(length=100), nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("corridor", sa.String(length=255), nullable=False),
        sa.Column("lat", sa.Float(), nullable=False),
        sa.Column("lng", sa.Float(), nullable=False),
        sa.Column("speed_limit_kmh", sa.Integer(), nullable=False),
        sa.Column("risk_level", sa.String(length=32), nullable=False),
        sa.Column("vehicles_now", sa.Integer(), nullable=False),
        sa.Column("speeding_cars_last_hour", sa.Integer(), nullable=False),
        sa.Column("now_summary", sa.Text(), nullable=False),
        sa.Column("helmet_wear_rate_percent", sa.Integer(), nullable=False),
        sa.Column("seatbelt_rate_percent", sa.Integer(), nullable=False),
        sa.Column("sudden_braking_count", sa.Integer(), nullable=False),
        sa.Column("close_following_count", sa.Integer(), nullable=False),
        sa.Column("reasons_json", sa.JSON(), nullable=False),
        sa.Column("suggested_actions_json", sa.JSON(), nullable=False),
        sa.Column("history_summary_sentence", sa.Text(), nullable=False),
        sa.Column("hourly_history_json", sa.JSON(), nullable=False),
        sa.Column("recent_events_json", sa.JSON(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_roads_id", "roads", ["id"])
    op.create_index("ix_roads_slug", "roads", ["slug"], unique=True)

    op.create_table(
        "cameras",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("external_id", sa.String(length=120), nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("road_id", sa.Integer(), sa.ForeignKey("roads.id", ondelete="CASCADE"), nullable=False),
        sa.Column("provider", sa.String(length=64), nullable=False),
        sa.Column("is_online", sa.Boolean(), nullable=False),
        sa.Column("is_calibrated", sa.Boolean(), nullable=False),
        sa.Column("privacy_blur_active", sa.Boolean(), nullable=False),
        sa.Column("last_frame_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_cameras_id", "cameras", ["id"])
    op.create_index("ix_cameras_external_id", "cameras", ["external_id"], unique=True)

    op.create_table(
        "alerts",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("road_id", sa.Integer(), sa.ForeignKey("roads.id", ondelete="CASCADE"), nullable=False),
        sa.Column("camera_id", sa.Integer(), sa.ForeignKey("cameras.id", ondelete="SET NULL"), nullable=True),
        sa.Column("risk_level", sa.String(length=32), nullable=False),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("plain_description", sa.Text(), nullable=False),
        sa.Column("status", sa.String(length=32), nullable=False),
        sa.Column("has_privacy_blurred_clip", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_alerts_id", "alerts", ["id"])

    op.create_table(
        "black_spots",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("road_id", sa.Integer(), sa.ForeignKey("roads.id", ondelete="CASCADE"), nullable=False),
        sa.Column("lat", sa.Float(), nullable=False),
        sa.Column("lng", sa.Float(), nullable=False),
        sa.Column("radius_metres", sa.Integer(), nullable=False),
        sa.Column("accidents_in_three_years", sa.Integer(), nullable=False),
        sa.Column("severity_summary", sa.String(length=255), nullable=False),
        sa.Column("plain_summary", sa.String(length=255), nullable=False),
        sa.Column("top_causes_json", sa.JSON(), nullable=False),
        sa.Column("recommended_fix", sa.Text(), nullable=False),
        sa.Column("scene_layout", sa.String(length=32), nullable=False),
        sa.Column("gi_star_z_score", sa.String(length=120), nullable=False),
        sa.Column("empirical_bayes_index", sa.String(length=160), nullable=False),
    )
    op.create_index("ix_black_spots_id", "black_spots", ["id"])


def downgrade() -> None:
    op.drop_table("black_spots")
    op.drop_table("alerts")
    op.drop_table("cameras")
    op.drop_table("roads")
    op.drop_table("users")
