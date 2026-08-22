"""
Forensic Object Detector & Visual Attribute Grounding Module.
Extracts grounded bounding boxes, entity classifications (persons, vehicles, weapons),
and color histograms from video keyframes.
"""
from typing import Any, Optional
from backend.app.config import settings


class DetectedObject:
    """
    Forensic detection value object.
    """

    def __init__(
        self,
        label: str,
        confidence: float,
        bounding_box: tuple[float, float, float, float],  # x1, y1, x2, y2 (normalized 0.0 - 1.0)
        color_attribute: Optional[str] = None,
        attributes: Optional[dict[str, Any]] = None,
    ) -> None:
        self.label: str = label
        self.confidence: float = confidence
        self.bounding_box: tuple[float, float, float, float] = bounding_box
        self.color_attribute: Optional[str] = color_attribute
        self.attributes: dict[str, Any] = attributes or {}

    def to_dict(self) -> dict[str, Any]:
        return {
            "label": self.label,
            "confidence": self.confidence,
            "bounding_box": self.bounding_box,
            "color_attribute": self.color_attribute,
            "attributes": self.attributes,
        }


class ForensicObjectDetector:
    """
    Simulates and wraps forensic visual object detection with confidence thresholding.
    """

    SUPPORTED_CLASSES: set[str] = {
        "person", "car", "suv", "truck", "motorcycle", "handgun", "knife",
        "backpack", "duffel_bag", "license_plate", "crowbar"
    }

    @classmethod
    def filter_detections(
        cls,
        detections: list[DetectedObject],
        min_confidence: Optional[float] = None,
    ) -> list[DetectedObject]:
        """
        Filters detections by minimum confidence threshold.
        """
        threshold = min_confidence or settings.MIN_VIDEO_DETECTION_CONFIDENCE
        return [d for d in detections if d.confidence >= threshold]

    @classmethod
    def match_natural_language_query(
        cls,
        detections: list[DetectedObject],
        query: str,
    ) -> list[DetectedObject]:
        """
        Matches detected objects against query terms (e.g. 'black hoodie', 'red car').
        """
        q_tokens = query.lower().split()
        results: list[DetectedObject] = []

        for d in detections:
            combined = f"{d.color_attribute or ''} {d.label} {' '.join(str(v) for v in d.attributes.values())}".lower()
            if any(token in combined for token in q_tokens):
                results.append(d)

        return results
