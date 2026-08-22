"""
Unit Tests for Forensic Object Detector and NL Query Matching.
"""
from backend.app.vision import ForensicObjectDetector, DetectedObject


def test_detector_filtering_and_grounding() -> None:
    detections = [
        DetectedObject("person", 0.95, (0.1, 0.2, 0.4, 0.8), "black hoodie"),
        DetectedObject("car", 0.88, (0.5, 0.3, 0.9, 0.7), "red sedan"),
        DetectedObject("handgun", 0.45, (0.2, 0.3, 0.25, 0.35)),  # low confidence
    ]

    # Filter with default threshold (0.65)
    filtered = ForensicObjectDetector.filter_detections(detections, min_confidence=0.65)
    assert len(filtered) == 2
    assert "handgun" not in [d.label for d in filtered]

    # Natural Language Query Matching
    matches = ForensicObjectDetector.match_natural_language_query(filtered, "red sedan")
    assert len(matches) == 1
    assert matches[0].label == "car"
    assert matches[0].color_attribute == "red sedan"
