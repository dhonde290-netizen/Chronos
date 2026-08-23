"""
Unit and Formal SMT Tests for Z3 Spatiotemporal Physics Solver.
Validates speed constraints, impossibility paradoxes, and Great-Circle distance calculations.
"""
from backend.app.reasoning import SMTPhysicsSolver


def test_haversine_distance() -> None:
    # SF Downtown (37.7749, -122.4194) to Oakland (37.8044, -122.2711)
    dist = SMTPhysicsSolver.haversine_distance_km(37.7749, -122.4194, 37.8044, -122.2711)
    assert 12.0 < dist < 16.0  # Approx 13.5 km


def test_smt_physics_feasible_vehicle_trip() -> None:
    # Travel 10 km in 15 minutes (900 seconds) -> 40 km/h
    res = SMTPhysicsSolver.verify_spatiotemporal_trajectory(
        lat1=37.7749,
        lon1=-122.4194,
        t1_epoch=1000.0,
        lat2=37.8044,
        lon2=-122.2711,
        t2_epoch=1900.0,
        mode="VEHICLE",
    )
    assert res.is_physically_possible is True
    assert res.solver_status == "sat"
    assert res.required_speed_kmh < 100.0


def test_smt_physics_impossible_teleportation_alibi() -> None:
    # Suspect claims to travel 13.5 km across city in 30 seconds (1620 km/h) -> Supersonic
    res = SMTPhysicsSolver.verify_spatiotemporal_trajectory(
        lat1=37.7749,
        lon1=-122.4194,
        t1_epoch=1000.0,
        lat2=37.8044,
        lon2=-122.2711,
        t2_epoch=1030.0,
        mode="VEHICLE",
    )
    assert res.is_physically_possible is False
    assert res.solver_status == "unsat"
    assert res.required_speed_kmh > 1000.0
    assert "exceeds maximum VEHICLE physical bound" in res.violation_reason


def test_smt_physics_zero_second_teleportation_paradox() -> None:
    # Two distinct locations at exact same second
    res = SMTPhysicsSolver.verify_spatiotemporal_trajectory(
        lat1=37.7749,
        lon1=-122.4194,
        t1_epoch=1000.0,
        lat2=37.8044,
        lon2=-122.2711,
        t2_epoch=1000.0,
        mode="VEHICLE",
    )
    assert res.is_physically_possible is False
    assert "Teleportation Paradox" in res.violation_reason
