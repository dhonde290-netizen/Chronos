"""
Unit and Biomechanical Tests for 3D Biometric Gait Analysis & Stride Recognition Engine.
Validates 3D joint angle computations, kinematic profiling, and masked suspect re-identification.
"""
import numpy as np
from backend.app.vision import BiometricGaitEngine, SkeletalKeypoints3D


def _create_mock_walking_pose_sequence(num_frames: int = 15, stride_scale: float = 1.0, lean_offset: float = 0.0) -> list[SkeletalKeypoints3D]:
    """
    Synthesizes realistic walking skeletal sequences across 33 keypoints.
    """
    sequence = []
    for f in range(num_frames):
        # 33 landmarks x 3 coords (x, y, z)
        coords = np.zeros((33, 3), dtype=np.float32)

        phase = (f / 15.0) * 2 * np.pi

        # Hips (landmarks 23, 24)
        coords[23] = [-0.15, 0.0, 0.0]
        coords[24] = [0.15, 0.0, 0.0]

        # Shoulders (landmarks 11, 12) with lean offset
        coords[11] = [-0.2, -0.6, lean_offset]
        coords[12] = [0.2, -0.6, lean_offset]

        # Knees (landmarks 25, 26) flexing sinusoidally
        coords[25] = [-0.15, 0.4 + 0.05 * np.sin(phase), 0.1 * np.cos(phase)]
        coords[26] = [0.15, 0.4 - 0.05 * np.sin(phase), -0.1 * np.cos(phase)]

        # Ankles (landmarks 27, 28) swinging forward/backward for stride
        coords[27] = [-0.15, 0.8, (0.35 * stride_scale) * np.sin(phase)]
        coords[28] = [0.15, 0.8, -(0.35 * stride_scale) * np.sin(phase)]

        sequence.append(SkeletalKeypoints3D(coords))

    return sequence


def test_3d_angle_calculation() -> None:
    # 90-degree right angle in 3D
    a = np.array([0.0, 1.0, 0.0])
    b = np.array([0.0, 0.0, 0.0])
    c = np.array([1.0, 0.0, 0.0])

    angle = BiometricGaitEngine.calculate_angle_3d(a, b, c)
    assert abs(angle - 90.0) < 0.01


def test_gait_kinematic_extraction() -> None:
    seq = _create_mock_walking_pose_sequence(num_frames=15, stride_scale=1.0)
    profile = BiometricGaitEngine.extract_kinematic_profile(seq, fps=30.0, estimated_subject_height_meters=1.80)

    assert profile.stride_length_meters > 0.8
    assert profile.cadence_steps_per_min > 80.0
    assert len(profile.feature_vector) == 128
    assert abs(np.linalg.norm(profile.feature_vector) - 1.0) < 0.01  # L2 normalized


def test_masked_suspect_gait_reidentification_match_and_discrimination() -> None:
    """
    Simulates:
    Camera 1 (Front entrance): Suspect A walking in.
    Camera 2 (Alleyway night cam): Suspect A walking with mask/hood.
    Camera 3 (Control sample): Completely different person (Suspect B) with different stride.
    """
    # Suspect A on Cam 1 & Cam 2
    cam1_suspect_a_seq = _create_mock_walking_pose_sequence(num_frames=15, stride_scale=1.2, lean_offset=0.15)
    cam2_suspect_a_seq = _create_mock_walking_pose_sequence(num_frames=15, stride_scale=1.2, lean_offset=0.15)

    # Suspect B on Cam 3 (Short quick steps, upright posture)
    cam3_suspect_b_seq = _create_mock_walking_pose_sequence(num_frames=15, stride_scale=0.7, lean_offset=0.0)

    profile_a1 = BiometricGaitEngine.extract_kinematic_profile(cam1_suspect_a_seq)
    profile_a2 = BiometricGaitEngine.extract_kinematic_profile(cam2_suspect_a_seq)
    profile_b = BiometricGaitEngine.extract_kinematic_profile(cam3_suspect_b_seq)

    # 1. Matching test (Same person across different cameras):
    similarity_same = BiometricGaitEngine.compute_gait_similarity(profile_a1, profile_a2)
    assert similarity_same >= 0.98, f"Expected high similarity for same suspect, got {similarity_same}"

    # 2. Discrimination test (Different individuals):
    similarity_diff = BiometricGaitEngine.compute_gait_similarity(profile_a1, profile_b)
    assert similarity_diff < 0.70, f"Expected distinct separation, got {similarity_diff}"

    # Verify confidence margin
    separation_gap = similarity_same - similarity_diff
    assert separation_gap > 0.25, f"Separation margin must be significant (> 0.25), got {separation_gap}"
