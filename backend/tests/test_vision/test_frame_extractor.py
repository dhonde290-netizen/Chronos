"""
Unit Tests for Video Frame Extractor & Temporal Decimator.
"""
from backend.app.vision import VideoFrameExtractor


def test_uniform_keyframe_extraction() -> None:
    keyframes = VideoFrameExtractor.generate_uniform_keyframes(
        duration_seconds=10.0,
        fps=30.0,
        sample_interval_sec=2.0,
        resolution=(1920, 1080),
    )

    # Intervals: 0.0, 2.0, 4.0, 6.0, 8.0, 10.0 -> 6 frames
    assert len(keyframes) == 6
    assert keyframes[0].timestamp_sec == 0.0
    assert keyframes[1].timestamp_sec == 2.0
    assert keyframes[-1].timestamp_sec == 10.0
    assert keyframes[0].width == 1920
    assert keyframes[0].height == 1080
    assert len(keyframes[0].frame_hash) == 64
