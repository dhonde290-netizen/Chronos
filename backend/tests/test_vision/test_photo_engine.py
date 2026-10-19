"""
Unit and Integration Tests for PhotoForensicEngine.
Validates SHA-256 calculation, blur assessment, low-light enhancement, and EXIF extraction.
"""
import numpy as np
import cv2
from backend.app.vision.photo_engine import PhotoForensicEngine, PhotoMetadata


def test_photo_sha256_calculation() -> None:
    data = b"FORENSIC_CRIME_SCENE_TEST_BITSTREAM"
    digest = PhotoForensicEngine.calculate_sha256(data)
    assert len(digest) == 64
    assert isinstance(digest, str)


def test_photo_sharpness_evaluation() -> None:
    # 1. Perfectly flat image (zero variance -> blurry)
    flat_frame = np.ones((200, 200, 3), dtype=np.uint8) * 128
    score_flat, is_blurry_flat = PhotoForensicEngine.evaluate_sharpness(flat_frame)
    assert score_flat < 10.0
    assert is_blurry_flat is True

    # 2. High-frequency checkerboard (high variance -> sharp)
    sharp_frame = np.zeros((200, 200, 3), dtype=np.uint8)
    sharp_frame[::2, ::2] = 255
    sharp_frame[1::2, 1::2] = 255
    score_sharp, is_blurry_sharp = PhotoForensicEngine.evaluate_sharpness(sharp_frame)
    assert score_sharp > PhotoForensicEngine.BLUR_THRESHOLD
    assert is_blurry_sharp is False


def test_photo_low_light_enhancement() -> None:
    dark_frame = np.ones((100, 100, 3), dtype=np.uint8) * 20
    enhanced = PhotoForensicEngine.enhance_low_light(dark_frame)
    assert enhanced.shape == dark_frame.shape
    # CLAHE on dark frame should increase mean luminance
    assert np.mean(enhanced) >= np.mean(dark_frame)


def test_photo_metadata_extraction_synthetic() -> None:
    dummy_img = np.ones((300, 400, 3), dtype=np.uint8) * 100
    _, enc = cv2.imencode(".jpg", dummy_img)
    meta = PhotoForensicEngine.extract_metadata(enc.tobytes())

    assert meta.width == 400
    assert meta.height == 300
    assert len(meta.sha256_hash) == 64
    assert meta.to_dict()["resolution"] == "400x300"


def test_photo_analyze_photo_contract() -> None:
    dummy_img = np.ones((480, 640, 3), dtype=np.uint8) * 100
    _, enc = cv2.imencode(".jpg", dummy_img)
    result = PhotoForensicEngine.analyze_photo(enc.tobytes(), min_confidence=0.5)

    assert result["success"] is True
    assert "metadata" in result
    assert "detections" in result
    assert isinstance(result["detections"], list)
