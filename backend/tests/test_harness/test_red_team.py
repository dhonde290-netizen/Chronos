"""
Unit Tests for Red-Team Adversarial Stress-Tester.
Validates 100% defeat rate against 5 adversarial attack vectors.
"""
from backend.harness import RedTeamStressTester


def test_red_team_attack_vectors() -> None:
    results = RedTeamStressTester.execute_all_attack_vectors()

    assert len(results) == 5

    for res in results:
        # Every single attack vector must be successfully thwarted
        assert res.attack_thwarted is True, f"Security Breach on {res.vector_name}: {res.details}"
        assert len(res.security_mechanism_triggered) > 0
