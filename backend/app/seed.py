import hashlib
import os
from datetime import datetime, timezone
from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import Alert, BlackSpot, Camera, Road, User


def _hash_placeholder(password: str) -> str:
    salt = os.urandom(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100_000)
    return f"pbkdf2_sha256${salt.hex()}${digest.hex()}"


def seed_database(db: Session) -> None:
    """Populate initial mock roads, cameras, alerts, black spots, and demo users idempotently."""
    if db.scalar(select(Road.id).limit(1)) is not None:
        return

    now = datetime.now(timezone.utc)

    users = [
        User(name="Samira Patel", email="operator@roadguardian.local", hashed_password=_hash_placeholder("demo"), role="operator"),
        User(name="Alex Rivera", email="admin@roadguardian.local", hashed_password=_hash_placeholder("demo"), role="admin"),
        User(name="Jordan Lee", email="viewer@roadguardian.local", hashed_password=_hash_placeholder("demo"), role="viewer"),
    ]
    db.add_all(users)

    road_rows = [
        Road(
            slug="central-avenue-school-crossing",
            name="Central Avenue — School Crossing",
            corridor="Northbound near St. Jude Primary",
            lat=51.5145,
            lng=-0.1165,
            speed_limit_kmh=40,
            risk_level="high_risk",
            vehicles_now=48,
            speeding_cars_last_hour=31,
            now_summary="Heavy afternoon traffic with many cars moving well above the 40 km/h school zone limit and frequent sudden braking near the pedestrian lights.",
            helmet_wear_rate_percent=74,
            seatbelt_rate_percent=86,
            sudden_braking_count=9,
            close_following_count=14,
            reasons_json=[
                {"id": "r1", "text": "Many cars are going over the 40 km/h limit (31 speeding cars in the last hour)", "impact": "high"},
                {"id": "r2", "text": "Drivers are following too closely before the pedestrian crossing", "impact": "high"},
                {"id": "r3", "text": "9 sudden braking events happened in the last 60 minutes", "impact": "medium"},
            ],
            suggested_actions_json=[
                {"id": "a1", "title": "Assign a traffic officer to the crossing", "detail": "Visible presence slows approaching traffic during the 3:00–4:30 PM school pickup window.", "priority": "urgent"},
                {"id": "a2", "title": "Turn on the flashing 40 km/h warning sign", "detail": "Remind drivers of the active school zone limit 150 metres before the lights.", "priority": "urgent"},
            ],
            history_summary_sentence="Speeding cars climbed sharply after 2:00 PM as school dismissal traffic arrived, raising the estimated risk level from Watch to High risk.",
            hourly_history_json=[
                {"hour": "10:00", "speedingCars": 7, "vehicles": 24},
                {"hour": "12:00", "speedingCars": 14, "vehicles": 36},
                {"hour": "15:00", "speedingCars": 31, "vehicles": 48},
            ],
            recent_events_json=[
                {"id": "e1", "timeAgo": "4 mins ago", "summary": "Cluster of 6 cars going 58–66 km/h in a 40 km/h zone", "type": "speeding"},
            ],
        ),
        Road(
            slug="harbor-ring-east-curve",
            name="Harbor Ring Road — East Curve",
            corridor="Freight & commuter merge before Pier 3",
            lat=51.5092,
            lng=-0.0985,
            speed_limit_kmh=60,
            risk_level="watch",
            vehicles_now=34,
            speeding_cars_last_hour=14,
            now_summary="Steady freight and car flow. Some drivers are taking the bend faster than 60 km/h and following heavy trucks too closely.",
            helmet_wear_rate_percent=89,
            seatbelt_rate_percent=91,
            sudden_braking_count=4,
            close_following_count=11,
            reasons_json=[
                {"id": "hr1", "text": "Several cars are going over the 60 km/h limit entering the curve", "impact": "high"},
                {"id": "hr2", "text": "Cars are following large trucks too closely in the merge lane", "impact": "medium"},
            ],
            suggested_actions_json=[
                {"id": "ha1", "title": "Keep watching the East Curve merge", "detail": "Traffic is flowing, but afternoon container trucks increase braking distance.", "priority": "recommended"},
            ],
            history_summary_sentence="Speeding cars stayed moderate all day, with a slight rise around noon when freight deliveries peaked.",
            hourly_history_json=[{"hour": "10:00", "speedingCars": 6, "vehicles": 22}, {"hour": "15:00", "speedingCars": 14, "vehicles": 34}],
            recent_events_json=[{"id": "he1", "timeAgo": "8 mins ago", "summary": "Close following detected behind slow freight truck", "type": "close_following"}],
        ),
        Road(
            slug="riverview-bridge-southbound",
            name="Riverview Bridge — Southbound",
            corridor="Main 2-lane bridge approach",
            lat=51.5048,
            lng=-0.1112,
            speed_limit_kmh=50,
            risk_level="watch",
            vehicles_now=29,
            speeding_cars_last_hour=11,
            now_summary="Traffic is moving smoothly, though speeds are estimated as approximate until this camera is calibrated.",
            helmet_wear_rate_percent=81,
            seatbelt_rate_percent=90,
            sudden_braking_count=2,
            close_following_count=5,
            reasons_json=[
                {"id": "rb1", "text": "One brief wrong-way scooter movement was seen on the side shoulder", "impact": "high"},
                {"id": "rb2", "text": "Approximately 11 speeding cars in the last hour (camera not yet calibrated)", "impact": "medium"},
            ],
            suggested_actions_json=[
                {"id": "ra1", "title": "Calibrate this camera with known road marks", "detail": "Speeds are currently marked approximate until two road distances are set.", "priority": "recommended"},
            ],
            history_summary_sentence="Traffic volume remained steady since morning, with risk moving to Watch after a wrong-way shoulder event.",
            hourly_history_json=[{"hour": "10:00", "speedingCars": 4, "vehicles": 19}, {"hour": "15:00", "speedingCars": 11, "vehicles": 29}],
            recent_events_json=[{"id": "re1", "timeAgo": "14 mins ago", "summary": "Wrong-way movement detected on south shoulder for 6 seconds", "type": "wrong_way"}],
        ),
        Road(
            slug="oakwood-parkway-civic-square",
            name="Oakwood Parkway — Civic Square",
            corridor="Tree-lined 2-way avenue with cycle lane",
            lat=51.5122,
            lng=-0.1255,
            speed_limit_kmh=50,
            risk_level="safe",
            vehicles_now=19,
            speeding_cars_last_hour=2,
            now_summary="Calm and orderly traffic. Almost all drivers are staying below 50 km/h.",
            helmet_wear_rate_percent=97,
            seatbelt_rate_percent=96,
            sudden_braking_count=0,
            close_following_count=1,
            reasons_json=[{"id": "op1", "text": "Very few cars are going over the 50 km/h limit (only 2 in the last hour)", "impact": "low"}],
            suggested_actions_json=[{"id": "oa1", "title": "No action needed right now", "detail": "Continue standard monitoring.", "priority": "recommended"}],
            history_summary_sentence="Traffic remained calm and below the speed limit throughout the day with zero open alerts.",
            hourly_history_json=[{"hour": "10:00", "speedingCars": 1, "vehicles": 14}, {"hour": "15:00", "speedingCars": 2, "vehicles": 19}],
            recent_events_json=[],
        ),
        Road(
            slug="market-station-bypass",
            name="Market Station Bypass",
            corridor="Westbound commuter lane",
            lat=51.5162,
            lng=-0.1045,
            speed_limit_kmh=50,
            risk_level="safe",
            vehicles_now=22,
            speeding_cars_last_hour=3,
            now_summary="Normal mid-afternoon flow with good spacing between vehicles.",
            helmet_wear_rate_percent=95,
            seatbelt_rate_percent=94,
            sudden_braking_count=1,
            close_following_count=2,
            reasons_json=[{"id": "sb1", "text": "Only 3 cars went over the 50 km/h limit in the last hour", "impact": "low"}],
            suggested_actions_json=[{"id": "sa1", "title": "No action needed right now", "detail": "Conditions are stable.", "priority": "recommended"}],
            history_summary_sentence="Speeding cars stayed low all day after morning commuter traffic cleared out.",
            hourly_history_json=[{"hour": "10:00", "speedingCars": 4, "vehicles": 24}, {"hour": "15:00", "speedingCars": 3, "vehicles": 22}],
            recent_events_json=[],
        ),
    ]
    db.add_all(road_rows)
    db.flush()

    by_slug = {r.slug: r for r in road_rows}

    cameras = [
        Camera(external_id="CAM-MOCK-01", name="North Gate Overpass Cam", road_id=by_slug["central-avenue-school-crossing"].id, provider="mock", is_online=True, is_calibrated=True, last_frame_at=now),
        Camera(external_id="CAM-MOCK-02", name="East Curve Mast Cam", road_id=by_slug["harbor-ring-east-curve"].id, provider="mock", is_online=True, is_calibrated=True, last_frame_at=now),
        Camera(external_id="CAM-MOCK-03", name="Bridge Toll Gantry Cam", road_id=by_slug["riverview-bridge-southbound"].id, provider="mock", is_online=True, is_calibrated=False, last_frame_at=now),
        Camera(external_id="CAM-MOCK-04", name="Civic Square Pole Cam", road_id=by_slug["oakwood-parkway-civic-square"].id, provider="mock", is_online=True, is_calibrated=True, last_frame_at=now),
        Camera(external_id="CAM-MOCK-05", name="Station West Cam", road_id=by_slug["market-station-bypass"].id, provider="mock", is_online=True, is_calibrated=True, last_frame_at=now),
    ]
    db.add_all(cameras)
    db.flush()

    alerts = [
        Alert(road_id=by_slug["central-avenue-school-crossing"].id, camera_id=cameras[0].id, risk_level="high_risk", title="Many cars going over the 40 km/h limit", plain_description="31 cars passed above the 40 km/h school zone limit in the last hour.", status="open"),
        Alert(road_id=by_slug["central-avenue-school-crossing"].id, camera_id=cameras[0].id, risk_level="high_risk", title="Repeated sudden braking near crosswalk", plain_description="9 sharp braking events happened before the school pedestrian lights.", status="open"),
        Alert(road_id=by_slug["riverview-bridge-southbound"].id, camera_id=cameras[2].id, risk_level="watch", title="Wrong-way movement on side shoulder", plain_description="A two-wheeler travelled against traffic along the south bridge shoulder.", status="open"),
        Alert(road_id=by_slug["harbor-ring-east-curve"].id, camera_id=cameras[1].id, risk_level="watch", title="Drivers following freight trucks too closely", plain_description="11 vehicles left less than a 1-second gap behind heavy trucks.", status="open"),
        Alert(road_id=by_slug["oakwood-parkway-civic-square"].id, camera_id=cameras[3].id, risk_level="safe", title="Lunchtime speeding brief spike resolved", plain_description="Traffic returned below 50 km/h after a short lunchtime rush.", status="acknowledged", has_privacy_blurred_clip=False),
    ]
    db.add_all(alerts)

    black_spots = [
        BlackSpot(
            name="St. Jude School Crossing",
            road_id=by_slug["central-avenue-school-crossing"].id,
            lat=51.5145,
            lng=-0.1165,
            radius_metres=100,
            accidents_in_three_years=12,
            severity_summary="3 serious, 9 minor collisions",
            plain_summary="12 accidents in 3 years within 100 metres",
            top_causes_json=["Speeding cars during afternoon school pickup", "Drivers braking late for the pedestrian signal"],
            recommended_fix="Add raised crosswalk markings and keep flashing 40 km/h signs active on weekdays.",
            scene_layout="crossing",
            gi_star_z_score="z = +3.42 (p < 0.001)",
            empirical_bayes_index="EB Expected: 11.4 vs Statewide Avg: 3.1",
        ),
        BlackSpot(
            name="East Curve Freight Merge",
            road_id=by_slug["harbor-ring-east-curve"].id,
            lat=51.5092,
            lng=-0.0985,
            radius_metres=100,
            accidents_in_three_years=9,
            severity_summary="2 serious, 7 minor collisions",
            plain_summary="9 accidents in 3 years within 100 metres",
            top_causes_json=["Cars cutting into truck braking space on the bend", "Wet road surface glare in late afternoon"],
            recommended_fix="Repaint chevron bend signs and add high-friction road surfacing before the merge.",
            scene_layout="curve",
            gi_star_z_score="z = +2.78 (p = 0.005)",
            empirical_bayes_index="EB Expected: 8.6 vs Statewide Avg: 2.9",
        ),
        BlackSpot(
            name="Riverview South Ramp",
            road_id=by_slug["riverview-bridge-southbound"].id,
            lat=51.5048,
            lng=-0.1112,
            radius_metres=100,
            accidents_in_three_years=6,
            severity_summary="1 serious, 5 minor collisions",
            plain_summary="6 accidents in 3 years within 100 metres",
            top_causes_json=["Two-wheelers riding the wrong way on the narrow shoulder", "Sudden lane changes before the bridge exit"],
            recommended_fix="Install flexible divider bollards along the south ramp shoulder.",
            scene_layout="bridge",
            gi_star_z_score="z = +2.11 (p = 0.035)",
            empirical_bayes_index="EB Expected: 5.8 vs Statewide Avg: 2.5",
        ),
    ]
    db.add_all(black_spots)
    db.commit()
