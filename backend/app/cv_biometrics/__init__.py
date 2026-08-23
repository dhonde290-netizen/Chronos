"""
CV & Biometrics Package (Aliases to backend.app.vision).
"""
from backend.app.cv_biometrics.keyframe_extractor import VideoFrameExtractor, VideoKeyframe
from backend.app.cv_biometrics.object_detector import ForensicObjectDetector, DetectedObject
from backend.app.cv_biometrics.gait_analysis_engine import (
    BiometricGaitEngine,
    GaitKinematicProfile,
    SkeletalKeypoints3D,
)

__all__ = [
    "VideoFrameExtractor",
    "VideoKeyframe",
    "ForensicObjectDetector",
    "DetectedObject",
    "BiometricGaitEngine",
    "GaitKinematicProfile",
    "SkeletalKeypoints3D",
]
