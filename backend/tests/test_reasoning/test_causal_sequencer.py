"""
Unit Tests for Causal Action Trajectory Sequencer & Blind-Spot Interpolator.
Validates structured narrative synthesis and SMT-guided blind spot interpolation.
"""
from backend.app.dsa import TimelineEvent
from backend.app.reasoning import CausalActionSequencer


def test_causal_action_trajectory_reconstruction() -> None:
    events = [
        TimelineEvent("E-1", 100.0, "CCTV_ARRIVAL", "Red Sedan Arrives", "Suspect vehicle pulls into alleyway", "CAM_1", {"lat": 37.7749, "lng": -122.4194}),
        TimelineEvent("E-2", 140.0, "ALARM_BREACH", "Window Shattered", "Glass break vibration alarm triggered", "ALARM_01", {"lat": 37.77491, "lng": -122.41942}),
        TimelineEvent("E-3", 180.0, "WEAPON_DISCHARGE", "9mm Firearm Discharged", "Acoustic sensor detected gunshot", "MIC_02", {"lat": 37.77492, "lng": -122.41945}),
        TimelineEvent("E-4", 240.0, "VAULT_EXTRACTION", "Display Case Emptied", "Cash and diamond tray missing", "SENSOR_09", {"lat": 37.77493, "lng": -122.41944}),
        TimelineEvent("E-5", 300.0, "CCTV_DEPARTURE", "Red Sedan Escapes", "Vehicle accelerates toward expressway", "CAM_4", {"lat": 37.7760, "lng": -122.4180}),
    ]

    trajectory = CausalActionSequencer.reconstruct_trajectory(events, actor_id="SUSPECT_MARK_DAVIS")

    assert len(trajectory) == 5
    assert trajectory[0].phase_label == "INFILTRATION"
    assert trajectory[1].phase_label == "PERIMETER_BREACH"
    assert trajectory[2].phase_label == "LETHAL_ACTION"
    assert trajectory[3].phase_label == "ASSET_EXTRACTION"
    assert trajectory[4].phase_label == "ESCAPE_AND_EVASION"


def test_blindspot_waypoint_interpolation() -> None:
    # Two detections 180 seconds apart across town (blind spot)
    events = [
        TimelineEvent("E-1", 100.0, "CCTV_SIGHTING", "Alley Entry", "Suspect on camera", "CAM_1", {"lat": 37.7749, "lng": -122.4194}),
        TimelineEvent("E-2", 280.0, "CCTV_SIGHTING", "Highway Toll", "Suspect vehicle on highway", "CAM_8", {"lat": 37.7800, "lng": -122.4100}),
    ]

    initial_trajectory = CausalActionSequencer.reconstruct_trajectory(events)
    assert len(initial_trajectory) == 2

    # Interpolate blind spot
    interpolated = CausalActionSequencer.interpolate_blindspots(initial_trajectory, max_gap_seconds=300.0)

    # Must generate 3 steps: Initial -> Interpolated Midpoint -> Final
    assert len(interpolated) == 3
    assert interpolated[1].is_interpolated_blindspot is True
    assert interpolated[1].phase_label == "TRANSIT_BLINDSPOT_INTERPOLATION"
    assert "Physics-Interpolated Transit" in interpolated[1].action_narrative
    assert interpolated[1].timestamp_epoch == 190.0
