"""
Unit Tests for Synthetic Crime Scenario Generator.
"""
from backend.harness import ScenarioGenerator


def test_scenario_generator_structure() -> None:
    scenario = ScenarioGenerator.generate_armed_robbery_homicide(seed_id=42)

    assert scenario.case.case_number == "CR-SYNTH-0042"
    assert len(scenario.evidence_items) == 3
    assert scenario.ground_truth_suspect_id == "SUSPECT_MARK_DAVIS"
    assert scenario.alibi_claim["is_truthful"] is False
    assert scenario.case.get_evidence_count() == 3
