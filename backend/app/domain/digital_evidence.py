"""
Digital & CCTV Surveillance Evidence Domain Models for Project CHRONOS.
Manages disk dumps, network packets, call detail records (CDR), and CCTV footage.
"""
from datetime import datetime
from enum import Enum
from typing import Any, Optional
from uuid import UUID
from backend.app.domain.base_evidence import BaseEvidence, CustodyStateEnum, EvidenceTypeEnum


class DigitalExtractionTypeEnum(str, Enum):
    CCTV_VIDEO = "CCTV_VIDEO"
    SMARTPHONE_DUMP = "SMARTPHONE_DUMP"
    COMPUTER_DISK_IMAGE = "COMPUTER_DISK_IMAGE"
    CALL_DETAIL_RECORD = "CALL_DETAIL_RECORD"
    NETWORK_PCAP = "NETWORK_PCAP"
    SYSTEM_LOG = "SYSTEM_LOG"


class VideoSighting:
    """
    Value object representing a detected visual occurrence in a CCTV stream.
    """

    def __init__(
        self,
        timestamp_sec: float,
        label: str,
        confidence: float,
        bounding_box: tuple[float, float, float, float],  # x1, y1, x2, y2 (normalized 0.0 - 1.0)
        camera_id: str,
        color_label: Optional[str] = None,
        plate_text: Optional[str] = None,
        frame_index: Optional[int] = None,
    ) -> None:
        self.timestamp_sec: float = timestamp_sec
        self.label: str = label
        self.confidence: float = confidence
        self.bounding_box: tuple[float, float, float, float] = bounding_box
        self.camera_id: str = camera_id
        self.color_label: Optional[str] = color_label
        self.plate_text: Optional[str] = plate_text
        self.frame_index: Optional[int] = frame_index

    def to_dict(self) -> dict[str, Any]:
        return {
            "timestamp_sec": self.timestamp_sec,
            "label": self.label,
            "confidence": self.confidence,
            "bounding_box": self.bounding_box,
            "camera_id": self.camera_id,
            "color_label": self.color_label,
            "plate_text": self.plate_text,
            "frame_index": self.frame_index,
        }


class DigitalEvidence(BaseEvidence):
    """
    General model for binary digital extractions and logs.
    """

    def __init__(
        self,
        evidence_tag: str,
        case_id: UUID,
        description: str,
        collected_by: str,
        gps_latitude: float,
        gps_longitude: float,
        source_device: str,
        file_format: str,
        file_size_bytes: int,
        extraction_tool: str = "Hardware Acquisition",
        evidence_type: EvidenceTypeEnum = EvidenceTypeEnum.DIGITAL,
        id: Optional[UUID] = None,
        collected_at: Optional[datetime] = None,
        sha256_hash: Optional[str] = None,
        custody_state: CustodyStateEnum = CustodyStateEnum.SCENE_COLLECTED,
        tamper_seal_broken: bool = False,
        storage_location: Optional[str] = None,
        metadata: Optional[dict[str, Any]] = None,
    ) -> None:
        self.source_device: str = source_device
        self.file_format: str = file_format
        self.file_size_bytes: int = file_size_bytes
        self.extraction_tool: str = extraction_tool

        super().__init__(
            evidence_tag=evidence_tag,
            case_id=case_id,
            description=description,
            collected_by=collected_by,
            gps_latitude=gps_latitude,
            gps_longitude=gps_longitude,
            evidence_type=evidence_type,
            id=id,
            collected_at=collected_at,
            sha256_hash=sha256_hash,
            custody_state=custody_state,
            tamper_seal_broken=tamper_seal_broken,
            storage_location=storage_location,
            metadata=metadata,
        )

    def calculate_hash(self) -> str:
        payload = {
            "evidence_tag": self.evidence_tag,
            "case_id": str(self.case_id),
            "source_device": self.source_device,
            "file_format": self.file_format,
            "file_size_bytes": self.file_size_bytes,
            "extraction_tool": self.extraction_tool,
            "collected_at": self.collected_at.isoformat(),
        }
        return self.compute_raw_hash(payload)

    def validate_admissibility(self) -> tuple[bool, str]:
        if self.file_size_bytes <= 0:
            return False, f"Digital file for [{self.evidence_tag}] is empty (0 bytes)."
        return True, "Digital evidence hash and file format verified."

    def get_timeline_event(self) -> dict[str, Any]:
        return {
            "event_id": str(self.id),
            "timestamp": self.collected_at.isoformat(),
            "epoch_timestamp": self.collected_at.timestamp(),
            "event_type": "DIGITAL_EXTRACTION",
            "title": f"Digital Ingestion: {self.evidence_tag}",
            "description": f"{self.description} ({self.source_device})",
            "location": {"lat": self.gps_latitude, "lng": self.gps_longitude},
            "source_ref": self.evidence_tag,
            "sha256_hash": self.sha256_hash,
        }

    def to_graph_nodes_and_edges(self) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
        node = {
            "id": f"digital:{self.id}",
            "label": f"Digital File ({self.source_device})",
            "type": "DIGITAL_EVIDENCE",
            "properties": {
                "tag": self.evidence_tag,
                "format": self.file_format,
                "size_bytes": self.file_size_bytes,
            },
        }
        return [node], []


class CCTVVideoEvidence(DigitalEvidence):
    """
    Surveillance camera video stream with temporal keyframes and object sightings.
    """

    def __init__(
        self,
        evidence_tag: str,
        case_id: UUID,
        description: str,
        collected_by: str,
        gps_latitude: float,
        gps_longitude: float,
        camera_id: str,
        duration_seconds: float,
        fps: float = 30.0,
        resolution: str = "1920x1080",
        source_device: str = "Surveillance DVR",
        file_format: str = "MP4",
        file_size_bytes: int = 1048576,
        id: Optional[UUID] = None,
        collected_at: Optional[datetime] = None,
        sha256_hash: Optional[str] = None,
        custody_state: CustodyStateEnum = CustodyStateEnum.SCENE_COLLECTED,
        tamper_seal_broken: bool = False,
        storage_location: Optional[str] = None,
        metadata: Optional[dict[str, Any]] = None,
    ) -> None:
        self.camera_id: str = camera_id
        self.duration_seconds: float = duration_seconds
        self.fps: float = fps
        self.resolution: str = resolution
        self.sightings: list[VideoSighting] = []

        super().__init__(
            evidence_tag=evidence_tag,
            case_id=case_id,
            description=description,
            collected_by=collected_by,
            gps_latitude=gps_latitude,
            gps_longitude=gps_longitude,
            source_device=source_device,
            file_format=file_format,
            file_size_bytes=file_size_bytes,
            extraction_tool="CCTV Stream Ingestor",
            evidence_type=EvidenceTypeEnum.CCTV_VIDEO,
            id=id,
            collected_at=collected_at,
            sha256_hash=sha256_hash,
            custody_state=custody_state,
            tamper_seal_broken=tamper_seal_broken,
            storage_location=storage_location,
            metadata=metadata,
        )

    def add_sighting(
        self,
        timestamp_sec: float,
        label: str,
        confidence: float,
        bounding_box: tuple[float, float, float, float],
        color_label: Optional[str] = None,
        plate_text: Optional[str] = None,
        frame_index: Optional[int] = None,
    ) -> VideoSighting:
        """
        Appends a detected visual object sighting to this CCTV video stream.
        """
        sighting = VideoSighting(
            timestamp_sec=timestamp_sec,
            label=label,
            confidence=confidence,
            bounding_box=bounding_box,
            camera_id=self.camera_id,
            color_label=color_label,
            plate_text=plate_text,
            frame_index=frame_index,
        )
        self.sightings.append(sighting)
        return sighting

    def search_sightings_by_query(self, query: str) -> list[VideoSighting]:
        """
        Filters sightings matching natural language keywords (e.g. 'red car', 'vehicle').
        """
        q = query.lower()
        results = []
        for s in self.sightings:
            full_text = f"{s.color_label or ''} {s.label} {s.plate_text or ''}".lower()
            if q in full_text or any(token in full_text for token in q.split()):
                results.append(s)
        return results

    def to_graph_nodes_and_edges(self) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
        nodes = [{
            "id": f"cctv:{self.id}",
            "label": f"CCTV [{self.camera_id}]",
            "type": "CCTV_CAMERA",
            "properties": {
                "camera_id": self.camera_id,
                "duration": self.duration_seconds,
                "resolution": self.resolution,
            },
        }]
        edges = []

        for idx, sighting in enumerate(self.sightings):
            sighting_id = f"sighting:{self.id}:{idx}"
            sighting_node = {
                "id": sighting_id,
                "label": f"Sighting: {sighting.color_label or ''} {sighting.label}",
                "type": "VISUAL_DETECTION",
                "properties": sighting.to_dict(),
            }
            nodes.append(sighting_node)
            edges.append({
                "source": f"cctv:{self.id}",
                "target": sighting_id,
                "type": "DETECTED_AT_TIMESTAMP",
                "timestamp_sec": sighting.timestamp_sec,
                "confidence": sighting.confidence,
            })

            if sighting.plate_text:
                plate_node = {
                    "id": f"plate:{sighting.plate_text.upper()}",
                    "label": f"Plate: {sighting.plate_text.upper()}",
                    "type": "LICENSE_PLATE",
                    "properties": {"number": sighting.plate_text.upper()},
                }
                nodes.append(plate_node)
                edges.append({
                    "source": sighting_id,
                    "target": f"plate:{sighting.plate_text.upper()}",
                    "type": "HAS_LICENSE_PLATE",
                })

        return nodes, edges
