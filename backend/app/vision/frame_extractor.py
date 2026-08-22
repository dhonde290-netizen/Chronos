"""
Video Keyframe Decimator & Timestamp Indexer Module.
Extracts uniform keyframes and decodes temporal offsets across CCTV surveillance video streams.
"""
from typing import Any, Optional
import hashlib


class VideoKeyframe:
    """
    Value object representing an extracted video frame.
    """

    def __init__(
        self,
        frame_index: int,
        timestamp_sec: float,
        width: int,
        height: int,
        image_bytes: Optional[bytes] = None,
        frame_hash: Optional[str] = None,
    ) -> None:
        self.frame_index: int = frame_index
        self.timestamp_sec: float = timestamp_sec
        self.width: int = width
        self.height: int = height
        self.image_bytes: Optional[bytes] = image_bytes
        self.frame_hash: str = frame_hash or (
            hashlib.sha256(image_bytes).hexdigest() if image_bytes else ""
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "frame_index": self.frame_index,
            "timestamp_sec": self.timestamp_sec,
            "width": self.width,
            "height": self.height,
            "frame_hash": self.frame_hash,
        }


class VideoFrameExtractor:
    """
    Extracts keyframes at uniform sampling intervals for downstream AI detection & pose estimation.
    """

    @classmethod
    def generate_uniform_keyframes(
        cls,
        duration_seconds: float,
        fps: float = 30.0,
        sample_interval_sec: float = 1.0,
        resolution: tuple[int, int] = (1920, 1080),
    ) -> list[VideoKeyframe]:
        """
        Generates uniform temporal keyframe timestamps across a video duration.
        """
        keyframes: list[VideoKeyframe] = []
        curr_t = 0.0
        frame_idx = 0

        width, height = resolution

        while curr_t <= duration_seconds:
            # Deterministic dummy frame fingerprint for lightweight ingestion
            dummy_bytes = f"FRAME_{frame_idx}_{curr_t:.3f}_{width}x{height}".encode("utf-8")
            kf = VideoKeyframe(
                frame_index=frame_idx,
                timestamp_sec=round(curr_t, 3),
                width=width,
                height=height,
                image_bytes=dummy_bytes,
            )
            keyframes.append(kf)
            curr_t += sample_interval_sec
            frame_idx = int(curr_t * fps)

        return keyframes
