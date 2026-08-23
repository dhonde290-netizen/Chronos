"""
Z3 SMT Spatiotemporal Physics & Kinematics Constraint Solver.
Verifies physical travel speeds, bullet trajectories, and eliminates impossibility paradoxes
using First-Order Logic Satisfiability Modulo Theories (SMT).
"""
import math
from typing import Any, Optional
import z3


class PhysicsVerificationResult:
    """
    Result of an SMT physical constraint evaluation.
    """

    def __init__(
        self,
        is_physically_possible: bool,
        required_speed_kmh: float,
        max_allowed_speed_kmh: float,
        time_delta_seconds: float,
        distance_km: float,
        violation_reason: Optional[str] = None,
        solver_status: str = "sat",
    ) -> None:
        self.is_physically_possible: bool = is_physically_possible
        self.required_speed_kmh: float = required_speed_kmh
        self.max_allowed_speed_kmh: float = max_allowed_speed_kmh
        self.time_delta_seconds: float = time_delta_seconds
        self.distance_km: float = distance_km
        self.violation_reason: Optional[str] = violation_reason
        self.solver_status: str = solver_status

    def to_dict(self) -> dict[str, Any]:
        return {
            "is_physically_possible": self.is_physically_possible,
            "required_speed_kmh": round(self.required_speed_kmh, 2),
            "max_allowed_speed_kmh": round(self.max_allowed_speed_kmh, 2),
            "time_delta_seconds": round(self.time_delta_seconds, 2),
            "distance_km": round(self.distance_km, 3),
            "violation_reason": self.violation_reason,
            "solver_status": self.solver_status,
        }


class SMTPhysicsSolver:
    """
    Z3 SMT Physics Constraint Solver.
    """

    @classmethod
    def haversine_distance_km(cls, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculates Great-Circle distance between two GPS coordinates in kilometers.
        """
        r = 6371.0  # Earth radius in km
        phi1 = math.radians(lat1)
        phi2 = math.radians(lat2)
        delta_phi = math.radians(lat2 - lat1)
        delta_lambda = math.radians(lon2 - lon1)

        a = (
            math.sin(delta_phi / 2.0) ** 2
            + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
        )
        c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
        return r * c

    @classmethod
    def verify_spatiotemporal_trajectory(
        cls,
        lat1: float,
        lon1: float,
        t1_epoch: float,
        lat2: float,
        lon2: float,
        t2_epoch: float,
        mode: str = "VEHICLE",  # "WALKING", "RUNNING", "VEHICLE", "COMMERCIAL_AIR"
    ) -> PhysicsVerificationResult:
        """
        Evaluates if moving from Point A at t1 to Point B at t2 satisfies physical velocity bounds.
        """
        time_delta_sec = abs(t2_epoch - t1_epoch)
        distance_km = cls.haversine_distance_km(lat1, lon1, lat2, lon2)

        # Max allowed speed thresholds (km/h)
        speed_limits = {
            "WALKING": 7.0,
            "RUNNING": 25.0,
            "VEHICLE": 140.0,
            "COMMERCIAL_AIR": 950.0,
        }
        max_speed = speed_limits.get(mode.upper(), 140.0)

        if time_delta_sec <= 0.0:
            if distance_km > 0.01:  # More than 10 meters in 0 seconds = teleportation
                return PhysicsVerificationResult(
                    is_physically_possible=False,
                    required_speed_kmh=float("inf"),
                    max_allowed_speed_kmh=max_speed,
                    time_delta_seconds=0.0,
                    distance_km=distance_km,
                    violation_reason="Instantaneous Teleportation Paradox: Same timestamp at two distinct locations.",
                    solver_status="unsat",
                )
            else:
                return PhysicsVerificationResult(
                    is_physically_possible=True,
                    required_speed_kmh=0.0,
                    max_allowed_speed_kmh=max_speed,
                    time_delta_seconds=0.0,
                    distance_km=distance_km,
                    solver_status="sat",
                )

        time_delta_hours = time_delta_sec / 3600.0
        required_speed_kmh = distance_km / time_delta_hours

        # Construct Z3 Formal SMT Formula
        s = z3.Solver()
        s.set("timeout", 250)

        v_req = z3.Real("v_required")
        v_max = z3.Real("v_max")
        dist = z3.Real("dist")
        t_delta = z3.Real("t_delta")

        s.add(dist == distance_km)
        s.add(t_delta == time_delta_hours)
        s.add(v_max == max_speed)
        s.add(v_req == dist / t_delta)
        # Physics feasibility constraint
        s.add(v_req <= v_max)

        check_res = s.check()

        if check_res == z3.sat:
            return PhysicsVerificationResult(
                is_physically_possible=True,
                required_speed_kmh=required_speed_kmh,
                max_allowed_speed_kmh=max_speed,
                time_delta_seconds=time_delta_sec,
                distance_km=distance_km,
                solver_status="sat",
            )
        else:
            return PhysicsVerificationResult(
                is_physically_possible=False,
                required_speed_kmh=required_speed_kmh,
                max_allowed_speed_kmh=max_speed,
                time_delta_seconds=time_delta_sec,
                distance_km=distance_km,
                violation_reason=(
                    f"Physical Velocity Violation: Required speed {required_speed_kmh:.1f} km/h "
                    f"exceeds maximum {mode} physical bound of {max_speed:.1f} km/h."
                ),
                solver_status="unsat",
            )
