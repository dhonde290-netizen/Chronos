"""
Causal Action Trajectory Sequencer & Blind-Spot Interpolator Module.
Synthesizes step-by-step movie-script trajectories and evaluates counterfactual hypotheses.
"""
from typing import Any, Optional
from backend.app.dsa import TimelineEvent
from backend.app.reasoning.physics_solver import SMTPhysicsSolver


class CausalActionStep:
    """
    Single discrete step in the movie-script crime reconstruction trajectory.
    """

    def __init__(
        self,
        step_number: int,
        phase_label: str,  # e.g. "INFILTRATION", "BREACH", "CONFRONTATION", "DISCHARGE", "LOOTING", "ESCAPE"
        timestamp_epoch: float,
        location: dict[str, float],
        actor_id: str,
        action_narrative: str,
        supporting_evidence_tags: list[str],
        confidence: float = 0.95,
        is_interpolated_blindspot: bool = False,
    ) -> None:
        self.step_number: int = step_number
        self.phase_label: str = phase_label
        self.timestamp_epoch: float = timestamp_epoch
        self.location: dict[str, float] = location
        self.actor_id: str = actor_id
        self.action_narrative: str = action_narrative
        self.supporting_evidence_tags: list[str] = supporting_evidence_tags
        self.confidence: float = confidence
        self.is_interpolated_blindspot: bool = is_interpolated_blindspot

    def to_dict(self) -> dict[str, Any]:
        return {
            "step": self.step_number,
            "phase": self.phase_label,
            "timestamp_epoch": self.timestamp_epoch,
            "location": self.location,
            "actor_id": self.actor_id,
            "action_narrative": self.action_narrative,
            "supporting_evidence_tags": self.supporting_evidence_tags,
            "confidence": round(self.confidence, 3),
            "is_interpolated_blindspot": self.is_interpolated_blindspot,
        }


class CausalActionSequencer:
    """
    Synthesizes discrete chronological narrative trajectories from multi-modal evidence streams.
    """

    STANDARD_CRIME_PHASES = [
        "INFILTRATION",
        "PERIMETER_BREACH",
        "CONFRONTATION",
        "LETHAL_ACTION",
        "ASSET_EXTRACTION",
        "ESCAPE_AND_EVASION",
    ]

    @classmethod
    def reconstruct_trajectory(
        cls,
        events: list[TimelineEvent],
        actor_id: str = "SUSPECT",
    ) -> list[CausalActionStep]:
        """
        Transforms chronological timeline events into structured narrative action steps.
        """
        sorted_events = sorted(events)
        trajectory: list[CausalActionStep] = []

        for idx, evt in enumerate(sorted_events, start=1):
            phase = cls._infer_phase(evt, idx, len(sorted_events))
            step = CausalActionStep(
                step_number=idx,
                phase_label=phase,
                timestamp_epoch=evt.timestamp_epoch,
                location=evt.location,
                actor_id=actor_id,
                action_narrative=f"[{phase}] {evt.title}: {evt.description}",
                supporting_evidence_tags=[evt.source_ref] if evt.source_ref else [],
                confidence=evt.confidence,
                is_interpolated_blindspot=False,
            )
            trajectory.append(step)

        return trajectory

    @classmethod
    def interpolate_blindspots(
        cls,
        trajectory: list[CausalActionStep],
        max_gap_seconds: float = 300.0,
        mode: str = "VEHICLE",
    ) -> list[CausalActionStep]:
        """
        Detects significant spatial-temporal gaps between known camera detections
        and interpolates physically feasible intermediate waypoint trajectory steps.
        """
        if len(trajectory) < 2:
            return trajectory

        full_trajectory: list[CausalActionStep] = []
        step_counter = 1

        for i in range(len(trajectory) - 1):
            curr_step = trajectory[i]
            next_step = trajectory[i + 1]

            curr_step.step_number = step_counter
            full_trajectory.append(curr_step)
            step_counter += 1

            time_gap = next_step.timestamp_epoch - curr_step.timestamp_epoch

            # Check if there is an unobserved gap that requires waypoint interpolation
            if time_gap > 60.0 and time_gap <= max_gap_seconds:
                # Midpoint GPS coordinates
                mid_lat = (curr_step.location.get("lat", 0.0) + next_step.location.get("lat", 0.0)) / 2.0
                mid_lng = (curr_step.location.get("lng", 0.0) + next_step.location.get("lng", 0.0)) / 2.0
                mid_t = curr_step.timestamp_epoch + (time_gap / 2.0)

                # Verify physics feasibility with SMT
                physics_check = SMTPhysicsSolver.verify_spatiotemporal_trajectory(
                    lat1=curr_step.location.get("lat", 0.0),
                    lon1=curr_step.location.get("lng", 0.0),
                    t1_epoch=curr_step.timestamp_epoch,
                    lat2=mid_lat,
                    lon2=mid_lng,
                    t2_epoch=mid_t,
                    mode=mode,
                )

                if physics_check.is_physically_possible:
                    interpolated_step = CausalActionStep(
                        step_number=step_counter,
                        phase_label="TRANSIT_BLINDSPOT_INTERPOLATION",
                        timestamp_epoch=mid_t,
                        location={"lat": mid_lat, "lng": mid_lng},
                        actor_id=curr_step.actor_id,
                        action_narrative=(
                            f"[SMT Physics-Interpolated Transit] Unobserved movement between "
                            f"Step #{curr_step.step_number} and #{curr_step.step_number + 1} "
                            f"(Speed: {physics_check.required_speed_kmh:.1f} km/h)."
                        ),
                        supporting_evidence_tags=[],
                        confidence=0.85,
                        is_interpolated_blindspot=True,
                    )
                    full_trajectory.append(interpolated_step)
                    step_counter += 1

        # Append final step
        last_step = trajectory[-1]
        last_step.step_number = step_counter
        full_trajectory.append(last_step)

        return full_trajectory

    @classmethod
    def _infer_phase(cls, evt: TimelineEvent, idx: int, total: int) -> str:
        evt_type = evt.event_type.upper()
        if "ARRIVAL" in evt_type or idx == 1:
            return "INFILTRATION"
        elif "BREACH" in evt_type or "ALARM" in evt_type:
            return "PERIMETER_BREACH"
        elif "CONFRONTATION" in evt_type:
            return "CONFRONTATION"
        elif "DISCHARGE" in evt_type or "HOMICIDE" in evt_type or "WEAPON" in evt_type:
            return "LETHAL_ACTION"
        elif "LOOT" in evt_type or "VAULT" in evt_type or "EXTRACTION" in evt_type:
            return "ASSET_EXTRACTION"
        elif "DEPART" in evt_type or "ESCAPE" in evt_type or idx == total:
            return "ESCAPE_AND_EVASION"
        return "GENERAL_CRIME_ACTION"
