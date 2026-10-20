"""
Forensic Object Detector & Visual Attribute Grounding Module.
Extracts grounded bounding boxes, entity classifications (persons, vehicles, weapons),
and color histograms from video keyframes using YOLO11n ONNX via onnxruntime.
Falls back to mock detections when the ONNX model is unavailable.
"""
from typing import Any, Optional
from backend.app.config import settings


# YOLO11n COCO class names (80 classes, indices 0-79)
_COCO_CLASSES: list[str] = [
    "person", "bicycle", "car", "motorcycle", "airplane", "bus", "train", "truck",
    "boat", "traffic light", "fire hydrant", "stop sign", "parking meter", "bench",
    "bird", "cat", "dog", "horse", "sheep", "cow", "elephant", "bear", "zebra",
    "giraffe", "backpack", "umbrella", "handbag", "tie", "suitcase", "frisbee",
    "skis", "snowboard", "sports ball", "kite", "baseball bat", "baseball glove",
    "skateboard", "surfboard", "tennis racket", "bottle", "wine glass", "cup",
    "fork", "knife", "spoon", "bowl", "banana", "apple", "sandwich", "orange",
    "broccoli", "carrot", "hot dog", "pizza", "donut", "cake", "chair", "couch",
    "potted plant", "bed", "dining table", "toilet", "tv", "laptop", "mouse",
    "remote", "keyboard", "cell phone", "microwave", "oven", "toaster", "sink",
    "refrigerator", "book", "clock", "vase", "scissors", "teddy bear", "hair drier",
    "toothbrush",
]

# Forensic-relevant COCO class indices
_FORENSIC_CLASS_IDS: set[int] = {
    0,   # person
    1,   # bicycle
    2,   # car
    3,   # motorcycle
    5,   # bus
    7,   # truck
    24,  # backpack
    26,  # handbag
    28,  # suitcase
    43,  # knife
}

# HSV-based dominant color labels
_COLOR_RANGES: list[tuple[str, tuple[int, int], tuple[int, int]]] = [
    ("red",    (0, 10),   (160, 180)),
    ("orange", (10, 25),  (10, 25)),
    ("yellow", (25, 35),  (25, 35)),
    ("green",  (35, 85),  (35, 85)),
    ("blue",   (85, 130), (85, 130)),
    ("purple", (130, 160),(130, 160)),
    ("white",  (-1, -1),  (-1, -1)),
    ("black",  (-1, -1),  (-1, -1)),
]


def _dominant_color_from_bgr(bgr_crop: "Any", label: Optional[str] = None) -> str:
    """
    Returns a human-readable dominant color string from a BGR numpy crop.
    Uses HSV histogram peak bin analysis with foreground region weighting
    to avoid circular hue averaging errors (where red wraps around 0/180)
    and background color contamination.
    """
    try:
        import cv2
        import numpy as np

        if bgr_crop is None or bgr_crop.size == 0:
            return "unknown"

        h_crop, w_crop = bgr_crop.shape[:2]
        if h_crop < 4 or w_crop < 4:
            return "unknown"

        # Region-of-interest focus:
        # If detecting a person, sample upper-torso (20% to 55% of height, 20% to 80% of width)
        # to isolate clothing rather than background, shoes, or road.
        target_patch = bgr_crop
        if label == "person" and h_crop >= 20 and w_crop >= 10:
            roi = bgr_crop[int(0.20 * h_crop):int(0.55 * h_crop), int(0.20 * w_crop):int(0.80 * w_crop)]
            if roi.size > 0:
                target_patch = roi
        elif h_crop >= 20 and w_crop >= 20:
            # Sample central 60% for vehicles/objects to avoid border bleed
            roi = bgr_crop[int(0.20 * h_crop):int(0.80 * h_crop), int(0.20 * w_crop):int(0.80 * w_crop)]
            if roi.size > 0:
                target_patch = roi

        hsv = cv2.cvtColor(target_patch, cv2.COLOR_BGR2HSV)
        h, s, v = hsv[:, :, 0], hsv[:, :, 1], hsv[:, :, 2]

        median_v = float(np.median(v))
        median_s = float(np.median(s))

        # Check achromatic extremes (black / white / gray)
        if median_v < 45:
            return "black"
        if median_s < 38:
            return "white" if median_v > 180 else "gray"

        # Filter out unsaturated or dark background pixels for hue peak detection
        chromatic_mask = (s > 35) & (v > 45)
        valid_hues = h[chromatic_mask]

        if len(valid_hues) < 10:
            return "white" if median_v > 180 else ("black" if median_v < 55 else "gray")

        # 18 bins of 10 degrees each (OpenCV hue is 0 to 180)
        hist, bin_edges = np.histogram(valid_hues, bins=18, range=(0, 180))

        # Wrap-around support for red: bin 0 (0-10 deg) and bin 17 (170-180 deg)
        red_votes = int(hist[0] + hist[17])
        inner_peak_bin = int(np.argmax(hist[1:17])) + 1
        inner_peak_votes = int(hist[inner_peak_bin])

        if red_votes > inner_peak_votes:
            dominant_hue = 5.0
        else:
            dominant_hue = float((bin_edges[inner_peak_bin] + bin_edges[inner_peak_bin + 1]) / 2.0)

        if dominant_hue < 10 or dominant_hue >= 165:
            return "red"
        if dominant_hue < 25:
            return "orange"
        if dominant_hue < 38:
            return "yellow"
        if dominant_hue < 85:
            return "green"
        if dominant_hue < 130:
            return "blue"
        return "purple"
    except Exception:
        return "unknown"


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
    Forensic visual object detector backed by YOLO11n ONNX via onnxruntime.

    Inference pipeline:
    1. Resize input frame to 640×640 (letterbox).
    2. Run YOLO11n ONNX session → raw predictions (1, 84, 8400).
    3. Transpose + filter by forensic classes + confidence threshold.
    4. Apply Non-Maximum Suppression (IoU ≥ 0.45).
    5. Extract dominant HSV color from each bounding box crop.
    6. Return list of DetectedObject value objects.

    Falls back to mock detections if the model is unavailable.
    """

    SUPPORTED_CLASSES: set[str] = {
        "person", "car", "suv", "truck", "motorcycle", "handgun", "knife",
        "backpack", "duffel_bag", "license_plate", "crowbar",
    }

    # ------------------------------------------------------------------ #
    # REAL ONNX inference                                                 #
    # ------------------------------------------------------------------ #

    @classmethod
    def detect_from_frame(
        cls,
        frame_bgr: "Any",  # np.ndarray BGR frame
        min_confidence: Optional[float] = None,
        onnx_session: Optional[object] = None,
    ) -> list[DetectedObject]:
        """
        Runs YOLO11n ONNX inference on a BGR numpy frame.
        Returns filtered, NMS-suppressed DetectedObject list.
        If onnx_session is None, returns an empty list (caller decides fallback).
        """
        if onnx_session is None:
            return []

        threshold = min_confidence or settings.MIN_VIDEO_DETECTION_CONFIDENCE

        try:
            import cv2
            import numpy as np

            h_orig, w_orig = frame_bgr.shape[:2]

            # --- Preprocess: letterbox to 640×640 with aspect ratio preservation ---
            scale = min(640.0 / w_orig, 640.0 / h_orig)
            nw, nh = int(round(w_orig * scale)), int(round(h_orig * scale))
            pad_w = (640 - nw) // 2
            pad_h = (640 - nh) // 2

            resized = cv2.resize(frame_bgr, (nw, nh), interpolation=cv2.INTER_LINEAR)
            canvas = np.full((640, 640, 3), 114, dtype=np.uint8)
            canvas[pad_h:pad_h + nh, pad_w:pad_w + nw] = resized

            img_rgb = cv2.cvtColor(canvas, cv2.COLOR_BGR2RGB)
            blob = img_rgb.astype(np.float32) / 255.0
            blob = np.transpose(blob, (2, 0, 1))[np.newaxis, ...]  # (1, 3, 640, 640)

            # --- ONNX forward pass ---
            input_name = onnx_session.get_inputs()[0].name
            outputs = onnx_session.run(None, {input_name: blob})
            raw = outputs[0]  # shape: (1, 84, 8400)

            preds = raw[0].T  # (8400, 84)
            boxes_xywh = preds[:, :4]
            class_scores = preds[:, 4:]  # (8400, 80)

            class_ids = np.argmax(class_scores, axis=1)
            confidences = class_scores[np.arange(len(class_ids)), class_ids]

            # --- Filter by confidence + forensic class ---
            mask = (confidences >= threshold) & np.isin(class_ids, list(_FORENSIC_CLASS_IDS))
            boxes_xywh = boxes_xywh[mask]
            confidences = confidences[mask]
            class_ids = class_ids[mask]

            if len(boxes_xywh) == 0:
                return []

            # --- Convert xywh (centre) → xyxy ---
            x1 = boxes_xywh[:, 0] - boxes_xywh[:, 2] / 2
            y1 = boxes_xywh[:, 1] - boxes_xywh[:, 3] / 2
            x2 = boxes_xywh[:, 0] + boxes_xywh[:, 2] / 2
            y2 = boxes_xywh[:, 1] + boxes_xywh[:, 3] / 2
            boxes_xyxy = np.stack([x1, y1, x2, y2], axis=1)

            # --- NMS ---
            indices = cv2.dnn.NMSBoxes(
                bboxes=boxes_xyxy.tolist(),
                scores=confidences.tolist(),
                score_threshold=threshold,
                nms_threshold=0.45,
            )
            if indices is None or len(indices) == 0:
                return []
            indices = indices.flatten()

            detections: list[DetectedObject] = []
            for i in indices:
                # Map coordinates from letterboxed canvas back to original image space
                orig_x1 = (float(x1[i]) - pad_w) / scale
                orig_y1 = (float(y1[i]) - pad_h) / scale
                orig_x2 = (float(x2[i]) - pad_w) / scale
                orig_y2 = (float(y2[i]) - pad_h) / scale

                # Normalize to [0.0, 1.0] relative to original image dimensions
                cx1 = max(0.0, min(1.0, orig_x1 / w_orig))
                cy1 = max(0.0, min(1.0, orig_y1 / h_orig))
                cx2 = max(0.0, min(1.0, orig_x2 / w_orig))
                cy2 = max(0.0, min(1.0, orig_y2 / h_orig))

                # Extract dominant color from original-resolution crop
                px1 = int(cx1 * w_orig)
                py1 = int(cy1 * h_orig)
                px2 = int(cx2 * w_orig)
                py2 = int(cy2 * h_orig)
                crop = frame_bgr[py1:py2, px1:px2]

                label = _COCO_CLASSES[int(class_ids[i])] if int(class_ids[i]) < len(_COCO_CLASSES) else "object"
                color = _dominant_color_from_bgr(crop, label=label) if crop.size > 0 else "unknown"

                detections.append(DetectedObject(
                    label=label,
                    confidence=float(confidences[i]),
                    bounding_box=(cx1, cy1, cx2, cy2),
                    color_attribute=color,
                ))

            return detections

        except Exception as exc:
            import logging
            logging.getLogger(__name__).warning(
                "YOLO11n inference error: %s — returning empty detection list.", exc
            )
            return []

    # ------------------------------------------------------------------ #
    # Utility class methods (unchanged — used by existing tests & routes) #
    # ------------------------------------------------------------------ #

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
