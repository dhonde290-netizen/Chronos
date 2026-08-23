"""
Centralized Configuration Module for Project CHRONOS Backend.
Adheres to 12-factor application methodology using Pydantic Settings.
"""
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # App General Settings
    APP_NAME: str = "Project CHRONOS Forensic Intelligence"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = False
    ENVIRONMENT: str = "development"

    # API & Networking
    API_V1_STR: str = "/api/v1"
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    CORS_ORIGINS: list[str] = ["*"]

    # Storage Paths
    BASE_DIR: Path = Path(__file__).resolve().parent.parent.parent
    VAULT_DIR: Path = BASE_DIR / "vault"
    EVIDENCE_DIR: Path = VAULT_DIR / "evidence"
    REPORTS_DIR: Path = VAULT_DIR / "reports"

    # Cryptography & Security
    SECRET_KEY: str = "chronos-super-secret-default-change-in-production-0987654321"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./chronos_forensics.db"

    # Redis / Celery (optional — leave empty for in-memory fallback)
    # Set to e.g. "redis://localhost:6379/0" to enable Redis EventBus + Celery workers
    REDIS_URL: str = ""

    # Forensic Accuracy Thresholds
    MAX_COLD_CHAIN_TEMP_CELSIUS: float = -20.0
    MIN_VIDEO_DETECTION_CONFIDENCE: float = 0.65
    SMT_SOLVER_TIMEOUT_MS: int = 250

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )


settings = Settings()

# Ensure directories exist
settings.VAULT_DIR.mkdir(parents=True, exist_ok=True)
settings.EVIDENCE_DIR.mkdir(parents=True, exist_ok=True)
settings.REPORTS_DIR.mkdir(parents=True, exist_ok=True)
