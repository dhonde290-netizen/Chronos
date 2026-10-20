"""
Test suite for VideoForensicEngine.
Validates:
1. Video bitstream SHA-256 hash generation.
2. Container and stream metadata probing (resolution, fps, duration, fourcc).
3. Stream integrity and drop-frame / tampering detection.
4. IOU spatial-temporal entity tracking and trajectory construction.
5. End-to-end video analysis contract with synthetic MP4 video bitstreams.
"""
import pytest
import numpy as np
import cv2
from unittest.mock import MagicMock, patch

from backend.app.vision.video_engine import (
    VideoForensicEngine,
    VideoMetadata,
    TrackedEntityTrajectory,
)
from backend.app.vision.detector import DetectedObject


@pytest.fixture
def sample_video_path(tmp_path):
    """Creates a temporary synthetic 30-frame MP4 video."""
    video_path = str(tmp_path / "test_cctv.mp4")
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    writer = cv2.VideoWriter(video_path, fourcc, 30.0, (320, 240))
    for i in range(30):
        # Draw a moving square simulating a person moving across frames
        frame = np.zeros((240, 320, 3), dtype=np.uint8)
        x_offset = int(i * 5)
        cv2.rectangle(frame, (50 + x_offset, 60), (100 + x_offset, 180), (0, 0, 255), -1)
        writer.write(frame)
    writer.release()
    return video_path


def test_compute_sha256():
    """Validates deterministic SHA-256 computation."""
    import hashlib
    data = b"forensic_cctv_bitstream_test"
    hash_result = VideoForensicEngine.compute_sha256(data)
    assert len(hash_result) == 64
    assert hash_result == hashlib.sha256(data).hexdigest()


def test_probe_video_metadata(sample_video_path):
    """Validates probe_video_metadata extracts correct dimensions and FPS."""
    meta = VideoForensicEngine.probe_video_metadata(sample_video_path, file_size_bytes=1024, sha256_hash="dummy_hash")
    assert isinstance(meta, VideoMetadata)
    assert meta.width == 320
    assert meta.height == 240
    assert meta.total_frames == 30
    assert meta.fps == 30.0
    assert meta.duration_seconds == pytest.approx(1.0, 0.1)
    
    d = meta.to_dict()
    assert d["resolution"] == "320x240"
    assert d["total_frames"] == 30


def test_check_video_integrity(sample_video_path):
    """Validates integrity verification on clean video stream."""
    integrity = VideoForensicEngine.check_video_integrity(sample_video_path, sample_frames=10)
    assert integrity["is_valid"] is True
    assert integrity["drop_frame_rate"] == 0.0
    assert integrity["tampering_detected"] is False
    assert integrity["avg_frame_brightness"] > 0.0


def test_check_video_integrity_bad_path():
    """Validates fallback and tamper detection on nonexistent video."""
    integrity = VideoForensicEngine.check_video_integrity("nonexistent_stream.mp4")
    assert integrity["is_valid"] is False
    assert integrity["tampering_detected"] is True


def test_compute_iou():
    """Validates bounding box IOU calculation."""
    box_a = (0.1, 0.1, 0.5, 0.5)
    box_b = (0.1, 0.1, 0.5, 0.5)
    assert VideoForensicEngine._compute_iou(box_a, box_b) == pytest.approx(1.0, 1e-4)

    box_c = (0.6, 0.6, 0.9, 0.9)
    assert VideoForensicEngine._compute_iou(box_a, box_c) == 0.0

    box_d = (0.3, 0.3, 0.7, 0.7)
    iou = VideoForensicEngine._compute_iou(box_a, box_d)
    assert 0.0 < iou < 1.0


def test_track_entities():
    """Validates temporal entity tracking links detections into trajectories."""
    # Frame 1: Person at (0.1, 0.1, 0.3, 0.5)
    det1 = DetectedObject(label="person", confidence=0.92, bounding_box=(0.1, 0.1, 0.3, 0.5), color_attribute="red")
    # Frame 2: Person moved slightly to (0.12, 0.1, 0.32, 0.5)
    det2 = DetectedObject(label="person", confidence=0.94, bounding_box=(0.12, 0.1, 0.32, 0.5), color_attribute="red")
    # Frame 3: Person moved slightly to (0.15, 0.1, 0.35, 0.5)
    det3 = DetectedObject(label="person", confidence=0.91, bounding_box=(0.15, 0.1, 0.35, 0.5), color_attribute="red")

    frame_detections = [
        (0.0, 0, [det1]),
        (0.5, 15, [det2]),
        (1.0, 30, [det3]),
    ]

    tracks = VideoForensicEngine.track_entities(frame_detections, iou_threshold=0.3)
    assert len(tracks) == 1
    track = tracks[0]
    assert track.label == "person"
    assert track.dominant_color == "red"
    assert track.sightings_count == 3
    assert track.start_time_sec == 0.0
    assert track.end_time_sec == 1.0
    assert track.avg_confidence > 0.90


def test_analyze_video_end_to_end(sample_video_path):
    """Validates analyze_video end-to-end execution on real video bitstream."""
    with open(sample_video_path, "rb") as f:
        video_bytes = f.read()

    result = VideoForensicEngine.analyze_video(
        video_bytes=video_bytes,
        filename="test_cctv.mp4",
        n_keyframes=5,
        extract_gait=False,
    )

    assert result["status"] == "ANALYZED"
    assert len(result["sha256_hash"]) == 64
    assert result["metadata"]["resolution"] == "320x240"
    assert result["integrity"]["is_valid"] is True
    assert result["total_keyframes"] == 5
    assert isinstance(result["trajectories"], list)
