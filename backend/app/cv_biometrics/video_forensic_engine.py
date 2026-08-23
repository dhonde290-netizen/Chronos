"""
Convenience alias mapping to backend.app.vision.
"""
from backend.app.vision import (
    VideoFrameExtractor,
    ForensicObjectDetector,
    BiometricGaitEngine,
)

__all__ = [
    "VideoFrameExtractor",
    "ForensicObjectDetector",
    "BiometricGaitEngine",
]
