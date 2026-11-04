"""
SQLAlchemy ORM Models for Project CHRONOS.
Provides durable, queryable persistence for officer accounts, authentication
events, cases, evidence, custody transfers, and timeline events.
"""
import uuid
from datetime import datetime, timezone
from typing import Any, Optional
from sqlalchemy import (
    String,
    Text,
    Float,
    Boolean,
    DateTime,
    ForeignKey,
    JSON,
    Index,
    UniqueConstraint,
    TypeDecorator,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from backend.app.db.base import Base


class UTCDateTime(TypeDecorator[datetime]):
    """Store timestamps in UTC and always return timezone-aware UTC datetimes."""

    impl = DateTime
    cache_ok = True

    def load_dialect_impl(self, dialect: Any) -> Any:
        return dialect.type_descriptor(DateTime(timezone=True))

    def process_bind_param(self, value: Optional[datetime], dialect: Any) -> Optional[datetime]:
        if value is None:
            return None
        normalized = value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value.astimezone(timezone.utc)
        # SQLite's DATETIME type drops timezone information; persist UTC wall time
        # and restore the explicit UTC offset in process_result_value.
        if dialect.name == "sqlite":
            return normalized.replace(tzinfo=None)
        return normalized

    def process_result_value(self, value: Optional[datetime], dialect: Any) -> Optional[datetime]:
        if value is None:
            return None
        return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value.astimezone(timezone.utc)


# ---------------------------------------------------------------------------
# Helper: portable UUID primary key (works for both SQLite & PostgreSQL)
# ---------------------------------------------------------------------------
def _uuid_pk() -> Mapped[str]:
    return mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )


# ---------------------------------------------------------------------------
# Case
# ---------------------------------------------------------------------------
class CaseORM(Base):
    __tablename__ = "cases"

    id: Mapped[str] = _uuid_pk()
    case_number: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    title: Mapped[str] = mapped_column(String(256), nullable=False)
    incident_type: Mapped[str] = mapped_column(String(64), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="OPEN")
    lead_investigator_id: Mapped[str] = mapped_column(String(128), nullable=False)
    assigned_team: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    case_metadata: Mapped[dict[str, Any]] = mapped_column("metadata", JSON, nullable=False, default=dict)
    incident_location: Mapped[Optional[dict[str, Any]]] = mapped_column(JSON, nullable=True)
    incident_datetime: Mapped[Optional[datetime]] = mapped_column(UTCDateTime(), nullable=True)
    merkle_root_hash: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    court_attestation_signature: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_court_sealed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        UTCDateTime(),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        UTCDateTime(),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationships
    evidence_items: Mapped[list["EvidenceORM"]] = relationship(
        "EvidenceORM", back_populates="case", cascade="all, delete-orphan"
    )
    custody_transfers: Mapped[list["CustodyTransferORM"]] = relationship(
        "CustodyTransferORM", back_populates="case", cascade="all, delete-orphan"
    )
    timeline_events: Mapped[list["TimelineEventORM"]] = relationship(
        "TimelineEventORM", back_populates="case", cascade="all, delete-orphan"
    )
    suspects: Mapped[list["SuspectORM"]] = relationship(
        "SuspectORM", back_populates="case", cascade="all, delete-orphan"
    )

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "case_number": self.case_number,
            "title": self.title,
            "incident_type": self.incident_type,
            "description": self.description,
            "status": self.status,
            "lead_investigator_id": self.lead_investigator_id,
            "assigned_team": self.assigned_team,
            "metadata": self.case_metadata,
            "incident_location": self.incident_location,
            "incident_datetime": self.incident_datetime.isoformat() if self.incident_datetime else None,
            "merkle_root_hash": self.merkle_root_hash,
            "is_court_sealed": self.is_court_sealed,
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
        }


# ---------------------------------------------------------------------------
# Suspects / Persons of Interest
# ---------------------------------------------------------------------------
class SuspectORM(Base):
    __tablename__ = "suspects"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    case_id: Mapped[str] = mapped_column(String(36), ForeignKey("cases.id", ondelete="CASCADE"), nullable=False, index=True)
    profile: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False, default=dict)
    created_at: Mapped[datetime] = mapped_column(
        UTCDateTime(), default=lambda: datetime.now(timezone.utc), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        UTCDateTime(), default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc), nullable=False
    )

    case: Mapped["CaseORM"] = relationship("CaseORM", back_populates="suspects")

    def to_dict(self) -> dict[str, Any]:
        return {**self.profile, "id": self.id}


# ---------------------------------------------------------------------------
# Evidence
# ---------------------------------------------------------------------------
class EvidenceORM(Base):
    __tablename__ = "evidence"

    id: Mapped[str] = _uuid_pk()
    evidence_tag: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    case_id: Mapped[str] = mapped_column(String(36), ForeignKey("cases.id"), nullable=False, index=True)
    evidence_type: Mapped[str] = mapped_column(String(64), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    collected_by: Mapped[str] = mapped_column(String(128), nullable=False)
    collected_at: Mapped[datetime] = mapped_column(
        UTCDateTime(),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    gps_latitude: Mapped[float] = mapped_column(Float, default=0.0)
    gps_longitude: Mapped[float] = mapped_column(Float, default=0.0)
    sha256_hash: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    sha3_256_hash: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    storage_location: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    vault_path: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    custody_state: Mapped[str] = mapped_column(String(64), nullable=False, default="SCENE_COLLECTED")
    tamper_seal_broken: Mapped[bool] = mapped_column(Boolean, default=False)
    tamper_bag_barcode: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    # Flexible extra metadata stored as JSON (weapon caliber, DNA STR loci, etc.)
    extra_metadata: Mapped[Optional[dict[str, Any]]] = mapped_column(JSON, nullable=True)

    # Relationships
    case: Mapped["CaseORM"] = relationship("CaseORM", back_populates="evidence_items")
    custody_transfers: Mapped[list["CustodyTransferORM"]] = relationship(
        "CustodyTransferORM", back_populates="evidence", cascade="all, delete-orphan"
    )

    __table_args__ = (
        UniqueConstraint("case_id", "evidence_tag", name="uq_case_evidence_tag"),
    )

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "evidence_tag": self.evidence_tag,
            "case_id": self.case_id,
            "evidence_type": self.evidence_type,
            "description": self.description,
            "collected_by": self.collected_by,
            "collected_at": self.collected_at.isoformat(),
            "gps_latitude": self.gps_latitude,
            "gps_longitude": self.gps_longitude,
            "sha256_hash": self.sha256_hash,
            "sha3_256_hash": self.sha3_256_hash,
            "storage_location": self.storage_location,
            "vault_path": self.vault_path,
            "custody_state": self.custody_state,
            "tamper_seal_broken": self.tamper_seal_broken,
            "tamper_bag_barcode": self.tamper_bag_barcode,
            "extra_metadata": self.extra_metadata,
        }


# ---------------------------------------------------------------------------
# Chain of Custody Transfer Log
# ---------------------------------------------------------------------------
class CustodyTransferORM(Base):
    __tablename__ = "custody_transfers"

    id: Mapped[str] = _uuid_pk()
    evidence_id: Mapped[str] = mapped_column(String(36), ForeignKey("evidence.id"), nullable=False, index=True)
    case_id: Mapped[str] = mapped_column(String(36), ForeignKey("cases.id"), nullable=False, index=True)
    from_state: Mapped[str] = mapped_column(String(64), nullable=False)
    to_state: Mapped[str] = mapped_column(String(64), nullable=False)
    transferred_by: Mapped[str] = mapped_column(String(128), nullable=False)
    transferred_at: Mapped[datetime] = mapped_column(
        UTCDateTime(),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    destination: Mapped[Optional[str]] = mapped_column(String(256), nullable=True)
    court_order_reference: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    ecdsa_signature: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    evidence: Mapped["EvidenceORM"] = relationship("EvidenceORM", back_populates="custody_transfers")
    case: Mapped["CaseORM"] = relationship("CaseORM", back_populates="custody_transfers")

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "evidence_id": self.evidence_id,
            "from_state": self.from_state,
            "to_state": self.to_state,
            "transferred_by": self.transferred_by,
            "transferred_at": self.transferred_at.isoformat(),
            "destination": self.destination,
            "court_order_reference": self.court_order_reference,
            "ecdsa_signature": self.ecdsa_signature,
            "notes": self.notes,
        }


# ---------------------------------------------------------------------------
# Timeline Events
# ---------------------------------------------------------------------------
class TimelineEventORM(Base):
    __tablename__ = "timeline_events"

    id: Mapped[str] = _uuid_pk()
    case_id: Mapped[str] = mapped_column(String(36), ForeignKey("cases.id"), nullable=False, index=True)
    event_id: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    timestamp_epoch: Mapped[float] = mapped_column(Float, nullable=False, index=True)
    event_type: Mapped[str] = mapped_column(String(64), nullable=False)
    title: Mapped[str] = mapped_column(String(256), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    source_ref: Mapped[Optional[str]] = mapped_column(String(128), nullable=True)
    sha256_hash: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    location: Mapped[Optional[dict[str, Any]]] = mapped_column(JSON, nullable=True)
    confidence: Mapped[float] = mapped_column(Float, default=1.0)
    created_at: Mapped[datetime] = mapped_column(
        UTCDateTime(),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    case: Mapped["CaseORM"] = relationship("CaseORM", back_populates="timeline_events")

    __table_args__ = (
        Index("ix_timeline_events_case_timestamp", "case_id", "timestamp_epoch"),
    )

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "case_id": self.case_id,
            "event_id": self.event_id,
            "timestamp_epoch": self.timestamp_epoch,
            "timestamp_utc": datetime.fromtimestamp(self.timestamp_epoch, timezone.utc).isoformat(),
            "event_type": self.event_type,
            "title": self.title,
            "description": self.description,
            "source_ref": self.source_ref,
            "sha256_hash": self.sha256_hash,
            "location": self.location,
            "confidence": self.confidence,
            "created_at": self.created_at.isoformat(),
        }


class OfficerORM(Base):
    """Configured officer identity with a salted, non-reversible passcode hash."""

    __tablename__ = "officers"

    officer_id: Mapped[str] = mapped_column(String(128), primary_key=True)
    badge_number: Mapped[str] = mapped_column(String(64), unique=True, nullable=False, index=True)
    role: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    passcode_hash: Mapped[str] = mapped_column(String(256), nullable=False)
    credential_fingerprint: Mapped[str] = mapped_column(String(64), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(UTCDateTime(), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        UTCDateTime(),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def to_dict(self) -> dict[str, Any]:
        return {
            "officer_id": self.officer_id,
            "badge_number": self.badge_number,
            "role": self.role,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
        }


class AuthenticationEventORM(Base):
    """Append-only audit record for authentication and logout activity."""

    __tablename__ = "authentication_events"

    id: Mapped[str] = _uuid_pk()
    officer_id: Mapped[Optional[str]] = mapped_column(String(128), nullable=True, index=True)
    badge_number: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    assigned_role: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    requested_role: Mapped[Optional[str]] = mapped_column(String(32), nullable=True)
    event_type: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
    failure_reason: Mapped[Optional[str]] = mapped_column(String(64), nullable=True)
    session_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True, index=True)
    client_ip: Mapped[Optional[str]] = mapped_column(String(45), nullable=True)
    user_agent: Mapped[Optional[str]] = mapped_column(String(512), nullable=True)
    occurred_at: Mapped[datetime] = mapped_column(
        UTCDateTime(),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
        index=True,
    )

    __table_args__ = (
        Index("ix_auth_events_officer_time", "officer_id", "occurred_at"),
        Index("ix_auth_events_type_time", "event_type", "occurred_at"),
    )

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "officer_id": self.officer_id,
            "badge_number": self.badge_number,
            "assigned_role": self.assigned_role,
            "requested_role": self.requested_role,
            "event_type": self.event_type,
            "failure_reason": self.failure_reason,
            "session_id": self.session_id,
            "client_ip": self.client_ip,
            "user_agent": self.user_agent,
            "occurred_at": self.occurred_at.isoformat(),
        }
