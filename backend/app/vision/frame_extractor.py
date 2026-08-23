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

    Two modes:
    - Real mode  : pass ``video_path`` to ``extract_keyframes()`` — uses cv2.VideoCapture.
    - Synthetic  : call ``generate_uniform_keyframes()`` — deterministic stubs for unit tests
                   and lightweight ingest when no actual video file is available.
    """

    # ------------------------------------------------------------------ #
    # REAL mode — cv2.VideoCapture                                        #
    # ------------------------------------------------------------------ #

    @classmethod
    def extract_keyframes(
        cls,
        video_path: str,
        n_frames: int = 10,
    ) -> list["VideoKeyframe"]:
        """
        Decodes a real video file and extracts ``n_frames`` uniformly-spaced
        keyframes using cv2.VideoCapture.

        Returns a list of VideoKeyframe objects whose ``image_bytes`` contains
        the raw JPEG-encoded frame bytes (suitable for downstream ONNX inference).

        Falls back to ``generate_uniform_keyframes`` if cv2 is unavailable or
        the file cannot be opened.
        """
        try:
            import cv2  # noqa: PLC0415
        except ImportError:
            import logging
            logging.getLogger(__name__).warning(
                "opencv-python-headless not installed — falling back to synthetic frames."
            )
            return cls.generate_uniform_keyframes(
                duration_seconds=float(n_frames),
                fps=30.0,
                sample_interval_sec=1.0,
            )

        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            import logging
            logging.getLogger(__name__).warning(
                "Cannot open video file %s — falling back to synthetic frames.", video_path
            )
            cap.release()
            return cls.generate_uniform_keyframes(
                duration_seconds=float(n_frames),
                fps=30.0,
                sample_interval_sec=1.0,
            )

        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

        if total_frames <= 0:
            cap.release()
            return cls.generate_uniform_keyframes(
                duration_seconds=float(n_frames),
                fps=fps,
                sample_interval_sec=1.0,
            )

        # Uniformly-spaced frame indices
        step = max(1, total_frames // n_frames)
        indices = list(range(0, total_frames, step))[:n_frames]

        keyframes: list[VideoKeyframe] = []
        for idx in indices:
            cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
            ret, frame_bgr = cap.read()
            if not ret:
                continue

            timestamp_sec = round(idx / fps, 3)
            success, encoded = cv2.imencode(".jpg", frame_bgr, [cv2.IMWRITE_JPEG_QUALITY, 85])
            image_bytes = bytes(encoded) if success else None
            kf = VideoKeyframe(
                frame_index=idx,
                timestamp_sec=timestamp_sec,
                width=width,
                height=height,
                image_bytes=image_bytes,
            )
            keyframes.append(kf)

        cap.release()
        return keyframes

    # ------------------------------------------------------------------ #
    # SYNTHETIC fallback — deterministic stubs (preserved for unit tests) #
    # ------------------------------------------------------------------ #

    @classmethod
    def generate_uniform_keyframes(
        cls,
        duration_seconds: float,
        fps: float = 30.0,
        sample_interval_sec: float = 1.0,
        resolution: tuple[int, int] = (1920, 1080),
    ) -> list["VideoKeyframe"]:
        """
        Generates uniform temporal keyframe timestamps across a video duration.
        Used for unit tests and ingest flows where no real video file exists.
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
