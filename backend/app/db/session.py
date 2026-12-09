"""
Async SQLAlchemy Engine & Session Factory for Project CHRONOS.
Supports SQLite (dev/test) and PostgreSQL (production) via DATABASE_URL.
"""
from collections.abc import AsyncGenerator
import logging
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy import inspect, text
from sqlalchemy.engine import Connection
from backend.app.config import settings
from backend.app.db.base import Base

logger = logging.getLogger(__name__)
FALLBACK_SQLITE_URL = "sqlite+aiosqlite:///./chronos_forensics.db"


def _build_sqlite_engine(url: str = FALLBACK_SQLITE_URL) -> AsyncEngine:
    return create_async_engine(
        url,
        echo=settings.DEBUG,
        connect_args={"check_same_thread": False},
    )


def _build_engine() -> AsyncEngine:
    """
    Creates the async engine with tuned pool settings.
    SQLite gets check_same_thread=False; PostgreSQL gets a pool of 10.
    """
    url = settings.DATABASE_URL
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql+asyncpg://", 1)
    elif url.startswith("postgresql://") and not url.startswith("postgresql+asyncpg://"):
        url = url.replace("postgresql://", "postgresql+asyncpg://", 1)

    if url.startswith("sqlite"):
        return _build_sqlite_engine(url)

    parsed = urlsplit(url)
    query_params = dict(parse_qsl(parsed.query, keep_blank_values=True))
    ssl_mode = (query_params.pop("sslmode", "") or query_params.pop("ssl", "")).lower()
    cleaned_url = urlunsplit(parsed._replace(query=urlencode(query_params)))

    connect_args: dict[str, Any] = {"timeout": 15}
    hostname = parsed.hostname or ""
    if ssl_mode in {"require", "verify-ca", "verify-full", "true", "1"} or (
        not ssl_mode and hostname.endswith(".render.com")
    ):
        connect_args["ssl"] = "require"

    return create_async_engine(
        cleaned_url,
        echo=settings.DEBUG,
        pool_size=10,
        max_overflow=20,
        pool_pre_ping=True,
        connect_args=connect_args,
    )


engine: AsyncEngine = _build_engine()

AsyncSessionLocal: async_sessionmaker[AsyncSession] = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
    autocommit=False,
)


async def create_all_tables() -> None:
    """
    Creates all ORM tables if they don't exist.
    Called on application startup. Falls back to local SQLite if the configured
    PostgreSQL host is unreachable (e.g., expired free-tier Render database) so
    the API server can still boot and serve requests.
    """
    global engine
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
            await conn.run_sync(_apply_compatibility_migrations)
    except Exception as exc:
        if settings.DATABASE_URL.startswith("sqlite"):
            raise
        parsed = urlsplit(settings.DATABASE_URL)
        logger.error(
            "PostgreSQL database host %r is unreachable (%s: %s). "
            "Falling back to local SQLite (%s) so the backend remains online. "
            "Update DATABASE_URL in Render Environment with an active PostgreSQL database for persistent storage.",
            parsed.hostname,
            type(exc).__name__,
            exc,
            FALLBACK_SQLITE_URL,
        )
        await engine.dispose()
        engine = _build_sqlite_engine()
        AsyncSessionLocal.configure(bind=engine)
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
            await conn.run_sync(_apply_compatibility_migrations)


def _apply_compatibility_migrations(connection: Connection) -> None:
    """Apply additive schema changes for databases created by earlier app versions."""
    inspector = inspect(connection)
    tables = set(inspector.get_table_names())

    if "cases" in tables:
        case_columns = {column["name"] for column in inspector.get_columns("cases")}
        if "assigned_team" not in case_columns:
            connection.execute(text("ALTER TABLE cases ADD COLUMN assigned_team JSON NOT NULL DEFAULT '[]'"))
        if "metadata" not in case_columns:
            connection.execute(text("ALTER TABLE cases ADD COLUMN metadata JSON NOT NULL DEFAULT '{}'"))

    if "evidence" in tables:
        evidence_columns = {column["name"] for column in inspector.get_columns("evidence")}
        if "storage_location" not in evidence_columns:
            connection.execute(text("ALTER TABLE evidence ADD COLUMN storage_location TEXT"))


async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    """
    FastAPI dependency: yields an async database session per request.
    Automatically commits on success or rolls back on exception.
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
