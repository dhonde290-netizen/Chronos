"""
YOLO11n ONNX Model Loader for Project CHRONOS.
Downloads the pre-exported yolo11n.onnx from Ultralytics GitHub releases on
first startup (~6MB) and caches it in backend/models/. All subsequent
inference uses the cached file — no network access required after first run.
"""
import logging
import urllib.request
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)

# Ultralytics official pre-exported ONNX release
YOLO11N_ONNX_URL = (
    "https://github.com/ultralytics/assets/releases/download/v8.3.0/yolo11n.onnx"
)
_root_models = Path(__file__).resolve().parents[3] / "models"
_backend_models = Path(__file__).resolve().parents[2] / "models"
DEFAULT_MODEL_DIR = _backend_models if (_backend_models / "yolo11n.onnx").exists() else _root_models
DEFAULT_MODEL_PATH = DEFAULT_MODEL_DIR / "yolo11n.onnx"

# Lazily-cached ONNX InferenceSession (one per process)
_onnx_session: Optional[object] = None


def ensure_yolo_model(
    model_dir: Path = DEFAULT_MODEL_DIR,
    model_url: str = YOLO11N_ONNX_URL,
) -> Path:
    """
    Ensures yolo11n.onnx exists locally. Downloads from Ultralytics GitHub
    releases if absent. Returns the local model path.
    """
    model_dir.mkdir(parents=True, exist_ok=True)
    model_path = model_dir / "yolo11n.onnx"

    if model_path.exists():
        logger.info("YOLO11n ONNX model found at %s — skipping download.", model_path)
        return model_path

    logger.info(
        "YOLO11n ONNX model not found. Downloading from Ultralytics GitHub (~6MB)..."
    )
    tmp_path = model_dir / "yolo11n.onnx.tmp"
    try:
        with urllib.request.urlopen(model_url, timeout=15) as response:
            tmp_path.write_bytes(response.read())
        tmp_path.replace(model_path)
        size_mb = model_path.stat().st_size / (1024 * 1024)
        logger.info("Downloaded yolo11n.onnx (%.1f MB) to %s", size_mb, model_path)
    except Exception as exc:
        logger.warning(
            "Could not download YOLO11n ONNX model (%s). "
            "ForensicObjectDetector will fall back to mock detections.",
            exc,
        )
        if tmp_path.exists():
            tmp_path.unlink()
        if model_path.exists():
            model_path.unlink()
        return model_path

    return model_path


def get_onnx_session(model_path: Path = DEFAULT_MODEL_PATH) -> Optional[object]:
    """
    Returns a cached onnxruntime.InferenceSession for yolo11n.onnx.
    Returns None if onnxruntime is unavailable or model file is missing.
    """
    global _onnx_session

    if _onnx_session is not None:
        return _onnx_session

    if not model_path.exists():
        logger.warning(
            "YOLO11n ONNX model not found at %s — detector will use mock mode.",
            model_path,
        )
        return None

    try:
        import onnxruntime as ort
        providers = ["CUDAExecutionProvider", "CPUExecutionProvider"]
        session = ort.InferenceSession(str(model_path), providers=providers)
        _onnx_session = session
        active_provider = session.get_providers()[0]
        logger.info(
            "YOLO11n ONNX session initialised (provider: %s).", active_provider
        )
        return _onnx_session
    except Exception as exc:
        logger.warning("Could not initialise ONNX session: %s — using mock mode.", exc)
        return None


def reset_session_cache() -> None:
    """Clears the cached ONNX session (useful for testing)."""
    global _onnx_session
    _onnx_session = None
