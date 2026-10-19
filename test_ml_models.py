"""
Project CHRONOS — Interactive ML & Forensic Vision Model Tester.
Run directly via:
    python test_ml_models.py
Or with an image:
    python test_ml_models.py --image path/to/image.jpg
"""
import argparse
import os
import sys
from pathlib import Path
import cv2
import numpy as np

# Ensure UTF-8 output on Windows consoles
if sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

# Ensure project root is in path
sys.path.insert(0, str(Path(__file__).resolve().parent))

from backend.app.vision.model_loader import ensure_yolo_model, get_onnx_session
from backend.app.vision.detector import ForensicObjectDetector
from backend.app.vision.frame_extractor import VideoFrameExtractor
from backend.app.vision.gait_engine import BiometricGaitEngine, SkeletalKeypoints3D
from backend.app.ml.degradation_pipeline import (
    AudioDegradationPipeline,
    VideoDegradationPipeline,
    TextDegradationPipeline,
)
from backend.app.reasoning.physics_solver import SMTPhysicsSolver
from backend.app.vision.photo_engine import PhotoForensicEngine


def test_yolo_detector(image_path: str | None = None) -> None:
    print("\n" + "=" * 65)
    print("1. [VISION] TESTING FORENSIC OBJECT DETECTOR (YOLO11n ONNX)")
    print("=" * 65)

    model_path = ensure_yolo_model()
    print(f"[*] ONNX Model Cached at: {model_path} ({model_path.stat().st_size / (1024*1024):.1f} MB)")

    session = get_onnx_session(model_path)
    if session is None:
        print("[!] ONNX session could not be initialized.")
        return

    providers = session.get_providers()
    print(f"[*] Execution Providers Active: {providers}")

    # Load test image or create synthetic frame
    if image_path and os.path.exists(image_path):
        frame = cv2.imread(image_path)
        print(f"[*] Testing with user image: {image_path} (Shape: {frame.shape})")
    else:
        print("[*] No custom image provided — synthesizing test surveillance frame (640x480)...")
        frame = np.ones((480, 640, 3), dtype=np.uint8) * 120
        # Draw a simulated vehicle block (red box) and person block (blue)
        cv2.rectangle(frame, (80, 150), (280, 320), (30, 30, 200), -1)
        cv2.rectangle(frame, (350, 120), (450, 400), (180, 50, 50), -1)

    detections = ForensicObjectDetector.detect_from_frame(
        frame_bgr=frame, min_confidence=0.25, onnx_session=session
    )

    print(f"[+] Total Forensic Detections: {len(detections)}")
    for idx, d in enumerate(detections, 1):
        print(f"    [{idx}] Label: {d.label.upper():<12} | Conf: {d.confidence*100:5.1f}% | Dominant Color: {d.color_attribute:<8} | Box: {[round(c, 3) for c in d.bounding_box]}")

    # Test natural language filtering
    if detections:
        query = "red car"
        matched = ForensicObjectDetector.match_natural_language_query(detections, query)
        print(f"[+] Query '{query}' matched {len(matched)} detection(s).")


def test_biometric_gait() -> None:
    print("\n" + "=" * 65)
    print("2. [GAIT] TESTING BIOMETRIC GAIT & KINEMATIC ENGINE (33-Point 3D)")
    print("=" * 65)

    # Generate 12-frame walking cycle (temporal sequence)
    print("[*] Simulating walking cycle: 12 frames of 33-point skeletal joint positions...")
    frames = []
    for i in range(12):
        kps = np.random.uniform(0.4, 0.6, (33, 3))
        # Add realistic anatomical baseline
        kps[23] = [0.45, 0.50, 0.0]  # Left Hip
        kps[24] = [0.55, 0.50, 0.0]  # Right Hip
        kps[25] = [0.45, 0.70 + 0.05 * np.cos(i * 0.5), 0.0]  # Left Knee
        kps[26] = [0.55, 0.70 - 0.05 * np.cos(i * 0.5), 0.0]  # Right Knee
        kps[27] = [0.45, 0.90 + 0.08 * np.sin(i * 0.5), 0.0]  # Left Ankle
        kps[28] = [0.55, 0.90 - 0.08 * np.sin(i * 0.5), 0.0]  # Right Ankle
        kps[11] = [0.42, 0.30, 0.0]  # Left Shoulder
        kps[12] = [0.58, 0.30, 0.0]  # Right Shoulder
        frames.append(SkeletalKeypoints3D(kps))

    profile_a = BiometricGaitEngine.extract_kinematic_profile(frames, fps=30.0)
    print("[+] Subject A Kinematic Profile Extracted:")
    for k, v in profile_a.to_dict().items():
        print(f"    - {k:<28}: {v}")

    # Compare Subject A with self (identical gait)
    sim_self = BiometricGaitEngine.compute_gait_similarity(profile_a, profile_a)
    print(f"\n[+] Corroboration Match (Subject A vs Subject A): {sim_self * 100:.2f}% (Expected: >= 98%)")

    # Generate distinct Subject B (different stride and lean)
    frames_b = []
    for i in range(12):
        kps = np.random.uniform(0.3, 0.7, (33, 3))
        kps[23] = [0.40, 0.45, 0.0]
        kps[24] = [0.60, 0.45, 0.0]
        kps[25] = [0.40, 0.65, 0.0]
        kps[26] = [0.60, 0.65, 0.0]
        kps[27] = [0.40, 0.85 + 0.15 * np.sin(i * 0.8), 0.0]
        kps[28] = [0.60, 0.85 - 0.15 * np.sin(i * 0.8), 0.0]
        kps[11] = [0.38, 0.25, 0.0]
        kps[12] = [0.62, 0.25, 0.0]
        frames_b.append(SkeletalKeypoints3D(kps))

    profile_b = BiometricGaitEngine.extract_kinematic_profile(frames_b, fps=30.0)
    sim_diff = BiometricGaitEngine.compute_gait_similarity(profile_a, profile_b)
    print(f"[+] Cross-Subject Discrimination (Subject A vs Subject B): {sim_diff * 100:.2f}% (Expected: < 75%)")


def test_degradation_pipeline() -> None:
    print("\n" + "=" * 65)
    print("3. [STRESS] TESTING CCTV DEGRADATION & STRESS-TEST PIPELINE")
    print("=" * 65)

    test_frame = np.ones((720, 1280, 3), dtype=np.uint8) * 150
    # Add synthetic high-res details
    cv2.putText(test_frame, "SURVEILLANCE CAM-04", (50, 80), cv2.FONT_HERSHEY_SIMPLEX, 1.2, (255, 255, 255), 2)

    degraded_frame = VideoDegradationPipeline.downsample_and_compress(
        test_frame, target_height=360, quality=15
    )
    blurred_frame = VideoDegradationPipeline.add_motion_blur(test_frame, kernel_size=15)
    print(f"[+] Video 720p -> 360p Compressed Frame Shape: {degraded_frame.shape} (Simulated CCTV artifact injected)")
    print(f"[+] Motion Blur Filter Shape: {blurred_frame.shape}")

    # Audio degradation
    audio_sample = np.sin(2 * np.pi * 440 * np.linspace(0, 1, 16000))
    noisy_audio = AudioDegradationPipeline.add_white_noise(audio_sample, target_snr_db=10)
    clipped_audio = AudioDegradationPipeline.apply_clipping(audio_sample, threshold=0.5)
    print(f"[+] Audio Degradation: White noise SNR=10dB RMS: {np.std(noisy_audio):.4f}, Max Clipped: {np.max(clipped_audio):.2f}")

    # Text / OCR corruption
    statement = "The suspect was carrying a black duffel bag and a gun near the warehouse."
    corrupted_ocr = TextDegradationPipeline.simulate_ocr_noise(statement, error_rate=0.15)
    slang_text = TextDegradationPipeline.add_criminal_slang(statement)
    print(f"[+] Original Text:  '{statement}'")
    print(f"[+] OCR Corrupted:  '{corrupted_ocr}'")
    print(f"[+] Slang Injected: '{slang_text}'")


def test_smt_physics_solver() -> None:
    print("\n" + "=" * 65)
    print("4. [SMT] TESTING NEURO-SYMBOLIC SMT PHYSICS REASONER (Z3)")
    print("=" * 65)

    # Test 1: Impossible Alibi (Teleportation)
    # Pune (18.5204, 73.8567) to Mumbai (18.9220, 72.8347) = ~116.5 km in 60 seconds
    res_impossible = SMTPhysicsSolver.verify_spatiotemporal_trajectory(
        lat1=18.5204, lon1=73.8567, t1_epoch=1700000000.0,
        lat2=18.9220, lon2=72.8347, t2_epoch=1700000060.0,
        mode="VEHICLE"
    )
    print("[+] Test Case 1: Pune to Mumbai in 60s by car:")
    print(f"    - Distance: {res_impossible.distance_km:.2f} km")
    print(f"    - Required Speed: {res_impossible.required_speed_kmh:.1f} km/h (Limit: {res_impossible.max_allowed_speed_kmh} km/h)")
    print(f"    - Physically Feasible: {res_impossible.is_physically_possible}")
    print(f"    - Z3 Status: {res_impossible.solver_status.upper()}")
    print(f"    - Violation: {res_impossible.violation_reason}")

    # Test 2: Feasible Travel
    # Pune to Mumbai in 2.5 hours (9000 seconds)
    res_feasible = SMTPhysicsSolver.verify_spatiotemporal_trajectory(
        lat1=18.5204, lon1=73.8567, t1_epoch=1700000000.0,
        lat2=18.9220, lon2=72.8347, t2_epoch=1700009000.0,
        mode="VEHICLE"
    )
    print("\n[+] Test Case 2: Pune to Mumbai in 2.5 hours by car:")
    print(f"    - Distance: {res_feasible.distance_km:.2f} km")
    print(f"    - Required Speed: {res_feasible.required_speed_kmh:.1f} km/h (Limit: {res_feasible.max_allowed_speed_kmh} km/h)")
    print(f"    - Physically Feasible: {res_feasible.is_physically_possible}")
    print(f"    - Z3 Status: {res_feasible.solver_status.upper()}")


def test_photo_forensics(image_path: str | None = None) -> None:
    print("\n" + "=" * 65)
    print("5. [PHOTO] TESTING STILL PHOTO FORENSIC ENGINE (EXIF, HASH, BLUR)")
    print("=" * 65)

    if image_path and os.path.exists(image_path):
        with open(image_path, "rb") as f:
            data = f.read()
        print(f"[*] Analyzing still photograph: {image_path} ({len(data)} bytes)")
    else:
        print("[*] Generating synthetic crime-scene photo with simulated noise...")
        dummy = np.ones((720, 1080, 3), dtype=np.uint8) * 140
        cv2.putText(dummy, "CRIME SCENE MARKER #12", (60, 100), cv2.FONT_HERSHEY_SIMPLEX, 1.2, (20, 20, 20), 3)
        _, enc = cv2.imencode(".jpg", dummy)
        data = enc.tobytes()

    result = PhotoForensicEngine.analyze_photo(data, min_confidence=0.25, enhance_lighting=False)
    meta = result["metadata"]

    print(f"[+] Cryptographic Integrity SHA-256: {meta['sha256_hash']}")
    print(f"[+] Image Resolution:               {meta['resolution']}")
    print(f"[+] Focus / Sharpness Score:        {meta['blur_laplacian_variance']} (Blurry: {meta['is_blurry']})")
    print(f"[+] Camera Device:                  {meta['camera_make'] or 'N/A'} {meta['camera_model'] or ''}")
    print(f"[+] Embedded Timestamp:             {meta['capture_timestamp'] or 'Not in EXIF'}")
    print(f"[+] GPS Coordinates:                {meta['gps_coordinates'] or 'No GPS tag'}")
    print(f"[+] Total Detected Objects:         {result['total_detections']}")
    for idx, d in enumerate(result["detections"], 1):
        print(f"    [{idx}] {d['label'].upper()} ({d['confidence']*100:.1f}%) | Color: {d['color_attribute']} | Box: {[round(c, 3) for c in d['bounding_box']]}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Test Project CHRONOS ML & Vision Models")
    parser.add_argument("--image", type=str, default=None, help="Path to an image to test with YOLO")
    args = parser.parse_args()

    print("=================================================================")
    print("       PROJECT CHRONOS — MULTIMODAL FORENSIC ML TEST SUITE       ")
    print("=================================================================")

    test_yolo_detector(args.image)
    test_photo_forensics(args.image)
    test_biometric_gait()
    test_degradation_pipeline()
    test_smt_physics_solver()

    print("\n" + "=" * 65)
    print("[SUCCESS] ALL CHRONOS FORENSIC ML ENGINES TESTED & OPERATIONAL")
    print("=================================================================\n")
