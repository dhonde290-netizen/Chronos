"""
Centralized Configuration Module for Project CHRONOS Backend.
Adheres to 12-factor application methodology using Pydantic Settings.
"""
import json
import os
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import field_validator, model_validator


class Settings(BaseSettings):
    # App General Settings
    APP_NAME: str = "Project CHRONOS Forensic Intelligence"
    APP_VERSION: str = "0.1.0"
    DEBUG: bool = False
    ENVIRONMENT: str = "development"
    ALLOW_DEMO_ACCOUNTS: bool = False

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
    OFFICER_ACCOUNTS: dict[str, dict[str, str]] = {
        "OFF-8821": {
            "badge_number": "7749",
            "passcode": "chronos2026",
            "role": "LEAD_DETECTIVE",
        }
    }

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

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: object) -> object:
        if isinstance(value, str):
            stripped = value.strip()
            if not stripped:
                return ["*"]
            if stripped.startswith("["):
                return json.loads(stripped)
            return [origin.strip() for origin in stripped.split(",") if origin.strip()]
        return value

    @model_validator(mode="after")
    def validate_security_settings(self) -> "Settings":
        valid_roles = {"FIRST_RESPONDER", "LEAD_DETECTIVE", "LAB_EXAMINER", "PROSECUTOR", "VAULT_CUSTODIAN"}
        normalized_accounts = {officer_id.strip().upper(): account for officer_id, account in self.OFFICER_ACCOUNTS.items()}
        if len(normalized_accounts) != len(self.OFFICER_ACCOUNTS):
            raise ValueError("Officer account IDs must be unique, ignoring case and surrounding whitespace.")
        self.OFFICER_ACCOUNTS = normalized_accounts
        for officer_id, account in self.OFFICER_ACCOUNTS.items():
            if not officer_id.strip() or not account.get("badge_number") or not account.get("passcode"):
                raise ValueError("Every officer account must include an ID, badge number, and passcode.")
            if len(account["passcode"]) < 8:
                raise ValueError("Officer passcodes must contain at least 8 characters.")
            if account.get("role") not in valid_roles:
                raise ValueError(f"Officer account {officer_id!r} has an invalid role.")

        is_cloud_demo = (
            os.environ.get("RENDER", "").lower() in {"true", "1"}
            or os.environ.get("ALLOW_DEMO_ACCOUNTS", "").lower() in {"true", "1"}
            or self.ALLOW_DEMO_ACCOUNTS
        )
        if self.ENVIRONMENT.lower() in {"production", "prod"} and not is_cloud_demo:
            if self.SECRET_KEY == "chronos-super-secret-default-change-in-production-0987654321":
                raise ValueError("SECRET_KEY must be set to a unique value in production.")
            if len(self.SECRET_KEY) < 32:
                raise ValueError("SECRET_KEY must contain at least 32 characters in production.")
            default_accounts = {
                "OFF-8821": {
                    "badge_number": "7749",
                    "passcode": "chronos2026",
                    "role": "LEAD_DETECTIVE",
                }
            }
            if self.OFFICER_ACCOUNTS.get("OFF-8821") == default_accounts["OFF-8821"]:
                raise ValueError("Configure unique OFFICER_ACCOUNTS before running in production.")
        return self


settings = Settings()

# Ensure directories exist
settings.VAULT_DIR.mkdir(parents=True, exist_ok=True)
settings.EVIDENCE_DIR.mkdir(parents=True, exist_ok=True)
settings.REPORTS_DIR.mkdir(parents=True, exist_ok=True)
