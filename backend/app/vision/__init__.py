"""
Computer Vision & Biometrics Package for Project CHRONOS.
Exports VideoFrameExtractor, ForensicObjectDetector, BiometricGaitEngine, and SkeletalKeypoints3D.
"""
from backend.app.vision.frame_extractor import VideoFrameExtractor, VideoKeyframe
from backend.app.vision.detector import ForensicObjectDetector, DetectedObject
from backend.app.vision.gait_engine import (
    BiometricGaitEngine,
    GaitKinematicProfile,
    SkeletalKeypoints3D,
)

from backend.app.vision.photo_engine import PhotoForensicEngine, PhotoMetadata
from backend.app.vision.video_engine import VideoForensicEngine, VideoMetadata, TrackedEntityTrajectory

__all__ = [
    "VideoFrameExtractor",
    "VideoKeyframe",
    "ForensicObjectDetector",
    "DetectedObject",
    "BiometricGaitEngine",
    "GaitKinematicProfile",
    "SkeletalKeypoints3D",
    "PhotoForensicEngine",
    "PhotoMetadata",
    "VideoForensicEngine",
    "VideoMetadata",
    "TrackedEntityTrajectory",
]
