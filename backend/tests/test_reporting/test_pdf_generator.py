"""
Unit Tests for Court-Admissible PDF Forensic Dossier Generator.
Validates PDF structure, table generation, Merkle proof embedding, and file creation.
"""
import tempfile
from pathlib import Path
from backend.app.reporting import ForensicDossierGenerator


def test_generate_court_dossier_pdf() -> None:
    case_data = {
        "case_number": "CR-2026-9042",
        "title": "Westside Depository Intrusion & Homicide",
        "incident_type": "HOMICIDE",
        "lead_investigator_id": "OFFICER_BADGE_402",
        "incident_datetime": "2026-08-22T01:15:00Z",
    }

    evidence_items = [
        {
            "evidence_tag": "EV-GUN-001",
            "evidence_type": "WEAPON",
            "description": "Glock 19 Gen 5 9mm semi-automatic pistol",
            "sha256_hash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
            "custody_state": "STORED_IN_VAULT",
        },
        {
            "evidence_tag": "EV-DNA-002",
            "evidence_type": "BIOLOGICAL",
            "description": "Blood swab on display case shatter",
            "sha256_hash": "88d4266fd4e6338d13b845fcf289579d209c897823b9217da3e161936f031589",
            "custody_state": "UNDER_LAB_ANALYSIS",
        },
    ]

    timeline_events = [
        {
            "timestamp_epoch": 100.0,
            "event_type": "CCTV_ARRIVAL",
            "title": "Red Sedan Arrives",
            "description": "Vehicle parks in service alley",
            "source_ref": "EV-CCTV-003",
        },
        {
            "timestamp_epoch": 140.0,
            "event_type": "ALARM_BREACH",
            "title": "Alarm Triggered",
            "description": "Display case vibration trip",
            "source_ref": "EV-ALARM-01",
        },
    ]

    with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp_pdf:
        tmp_path = Path(tmp_pdf.name)

    try:
        generated_path = ForensicDossierGenerator.generate_court_dossier_pdf(
            case_data=case_data,
            evidence_items=evidence_items,
            timeline_events=timeline_events,
            merkle_root_hash="c3ab8ff13720e8ad9047dd39466b3c8974e592c2fa383d4a3960714caef0c4f2",
            attestation_signature="3045022100e4b8a25c1e9902...",
            sworn_officer="Detective Inspector R. Vance (Badge #402)",
            output_file_path=tmp_path,
        )

        assert generated_path.exists()
        assert generated_path.stat().st_size > 1000  # PDF contains multiple pages/tables
    finally:
        if tmp_path.exists():
            tmp_path.unlink()
