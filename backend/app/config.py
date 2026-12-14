from functools import lru_cache
from pathlib import Path
from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT_ENV_PATH = Path(__file__).resolve().parents[2] / ".env"


class Settings(BaseSettings):
    """Backend configuration loaded from environment variables or root .env file."""

    app_env: str = Field(default="development", alias="APP_ENV")
    database_url: str = Field(default="sqlite:///./road_guardian.db", alias="DATABASE_URL")

    # Secrets are stored as SecretStr so they are masked in repr/str/debug output.
    jwt_secret_key: SecretStr = Field(default=SecretStr("dev-only-change-me"), alias="JWT_SECRET_KEY")
    jwt_secret_key_previous: SecretStr | None = Field(default=None, alias="JWT_SECRET_KEY_PREVIOUS")
    jwt_access_token_expire_minutes: int = Field(default=60, alias="JWT_ACCESS_TOKEN_EXPIRE_MINUTES")

    camera_provider: str = Field(default="mock", alias="CAMERA_PROVIDER")
    camera_api_key: SecretStr = Field(default=SecretStr(""), alias="CAMERA_API_KEY")
    camera_api_key_previous: SecretStr | None = Field(default=None, alias="CAMERA_API_KEY_PREVIOUS")
    camera_api_base_url: str = Field(default="https://api.example-camera-provider.local", alias="CAMERA_API_BASE_URL")
    camera_rate_limit_per_min: int = Field(default=60, alias="CAMERA_RATE_LIMIT_PER_MIN")

    model_config = SettingsConfigDict(
        env_file=str(ROOT_ENV_PATH),
        env_file_encoding="utf-8",
        extra="ignore",
        populate_by_name=True,
    )

    def active_camera_keys(self) -> list[str]:
        """Return primary and optional previous key for zero-downtime key rotation."""
        keys: list[str] = []
        primary = self.camera_api_key.get_secret_value().strip()
        if primary:
            keys.append(primary)
        if self.camera_api_key_previous:
            prev = self.camera_api_key_previous.get_secret_value().strip()
            if prev and prev != primary:
                keys.append(prev)
        return keys


@lru_cache
def get_settings() -> Settings:
    return Settings()


def reload_settings() -> Settings:
    """Clear cached settings so rotated environment keys take effect without restart."""
    get_settings.cache_clear()
    return get_settings()
