"""
Database Seeder for Project CHRONOS Forensic Intelligence Platform.
Seeds realistic multi-modal criminal cases, physical, digital, and biological evidence,
chain-of-custody transfer logs, and timestamped timeline events.
"""
import asyncio
import hashlib
import uuid
from datetime import datetime, timezone, timedelta
from typing import Optional

from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession

from backend.app.db.session import AsyncSessionLocal, create_all_tables
from backend.app.db.models import CaseORM, EvidenceORM, CustodyTransferORM, TimelineEventORM
from backend.app.dsa import MerkleDAG


async def seed_database(reset: bool = False) -> dict[str, int]:
    """
    Seeds the CHRONOS database with authoritative forensic cases.
    If reset=True, purges existing records first.
    Returns counts of seeded entities.
    """
    await create_all_tables()

    async with AsyncSessionLocal() as session:
        if reset:
            await session.execute(delete(CustodyTransferORM))
            await session.execute(delete(TimelineEventORM))
            await session.execute(delete(EvidenceORM))
            await session.execute(delete(CaseORM))
            await session.commit()

        # Check if primary case already exists
        res = await session.execute(
            select(CaseORM).where(CaseORM.case_number == "CASE-MH-8821")
        )
        existing = res.scalar_one_or_none()
        if existing and not reset:
            # Already seeded
            return {"status": "already_seeded"}

        now = datetime.now(timezone.utc)
        t_base = now - timedelta(days=2, hours=5)

        # ----------------------------------------------------------------------
        # Case 1: Operation Trishul Hawala (BKC Mumbai)
        # ----------------------------------------------------------------------
        case_1_id = "df8559c7-8de3-40c8-9543-794c69fa18c6"
        case_1 = CaseORM(
            id=case_1_id,
            case_number="CASE-MH-8821",
            title="Operation Trishul Hawala // Reserve Bank Clearing Vault Sub-Level 2",
            incident_type="BURGLARY",
            description=(
                "High-profile unauthorized penetration into Reserve Bank Clearing Vault Sub-Level 2 "
                "at BKC Mumbai. Subversion of biometric door controls, physical safe breach, and "
                "exfiltration of encrypted bearer bonds."
            ),
            status="ACTIVE_INVESTIGATION",
            lead_investigator_id="OFF-8821",
            incident_location={
                "address": "Bandra Kurla Complex (BKC), G-Block, Mumbai, Maharashtra 400051",
                "lat": 19.0657,
                "lng": 72.8687,
                "building": "Clearing Vault Complex Sub-Level 2",
            },
            incident_datetime=t_base,
            is_court_sealed=False,
        )
        session.add(case_1)
        await session.flush()

        # Evidence Items for Case 1
        ev_items = [
            EvidenceORM(
                id="b8debc23-ebb3-4b24-9925-2807da4f2f54",
                case_id=case_1_id,
                evidence_tag="PH-2F72469D",
                evidence_type="DIGITAL_PHOTO",
                description="Crime scene still photograph of keycard console showing forced bypass wiring (Sharpness: 157.92)",
                collected_by="OFF-8821",
                collected_at=t_base + timedelta(minutes=45),
                gps_latitude=19.06572,
                gps_longitude=72.86871,
                sha256_hash="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
                sha3_256_hash="a69f73cca23a9ac5c8b567dc185a756e97a9fb4347029006b3b793ac8586f12f",
                vault_path="/vault/evidence/case_8821/console_bypass_01.jpg",
                custody_state="EVIDENCE_LOCKER",
                tamper_seal_broken=False,
                tamper_bag_barcode="BAR-BKC-9011",
                extra_metadata={
                    "sensor_iso": 800,
                    "shutter_speed": "1/120s",
                    "focal_length_mm": 24.0,
                    "blur_laplacian_variance": 157.92,
                    "tamper_status": "SEC_65B_COMPLIANT",
                },
            ),
            EvidenceORM(
                id="26354601-d101-4d8f-86b2-95fa0cf49616",
                case_id=case_1_id,
                evidence_tag="CCTV-BED87E49",
                evidence_type="CCTV_VIDEO",
                description="CCTV Vault corridor feed (Camera: CAM-BKC-04, 30.0 fps, 1080p, MediaPipe gait tracking)",
                collected_by="OFF-8821",
                collected_at=t_base + timedelta(minutes=50),
                gps_latitude=19.06575,
                gps_longitude=72.86869,
                sha256_hash="4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
                sha3_256_hash="2b55f1f9a23a9ac5c8b567dc185a756e97a9fb4347029006b3b793ac8586f991",
                vault_path="/vault/evidence/case_8821/cctv_cam04_vault.mp4",
                custody_state="LAB_ANALYSIS",
                tamper_seal_broken=False,
                tamper_bag_barcode="BAR-BKC-9012",
                extra_metadata={
                    "camera_id": "CAM-BKC-04",
                    "resolution": "1920x1080",
                    "fps": 30.0,
                    "gait_profile": {
                        "cadence_steps_per_min": 118.4,
                        "stride_length_meters": 0.74,
                        "torso_lean_degrees": 5.2,
                        "knee_flexion_range_degrees": 61.8,
                        "asymmetry_index": 0.082,
                    },
                    "audio_forensics": {
                        "snr_db": 28.4,
                        "peak_amplitude_db": -14.2,
                        "acoustic_cadence_hz": 1.97,
                    },
                },
            ),
            EvidenceORM(
                id="891c63b8-68a0-48e5-bf7a-b1afbab680fd",
                case_id=case_1_id,
                evidence_tag="PH-CD956E2B",
                evidence_type="DIGITAL_PHOTO",
                description="Evidence Marker #04 Keycard Floor Photo (Sharpness: 306.43, YOLO detected keycard + shoe)",
                collected_by="OFF-8821",
                collected_at=t_base + timedelta(minutes=55),
                gps_latitude=19.06578,
                gps_longitude=72.86873,
                sha256_hash="ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
                vault_path="/vault/evidence/case_8821/marker_04_keycard.jpg",
                custody_state="EVIDENCE_LOCKER",
                tamper_seal_broken=False,
                tamper_bag_barcode="BAR-BKC-9013",
                extra_metadata={
                    "sharpness": 306.43,
                    "yolo_detections": ["access_badge", "footwear_impression"],
                },
            ),
            EvidenceORM(
                id="7f311c82-99ab-42a1-8761-fa8912d091a1",
                case_id=case_1_id,
                evidence_tag="BAL-9MM-4401",
                evidence_type="BALLISTIC_CASING",
                description="9mm Luger Brass Casing recovered 1.8m from Vault blast door. Breechface striations cataloged.",
                collected_by="OFF-7749",
                collected_at=t_base + timedelta(hours=1, minutes=10),
                gps_latitude=19.06580,
                gps_longitude=72.86875,
                sha256_hash="5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8",
                vault_path="/vault/evidence/case_8821/ballistics_casing_01.dat",
                custody_state="LAB_ANALYSIS",
                tamper_seal_broken=False,
                tamper_bag_barcode="BAR-BKC-9014",
                extra_metadata={
                    "caliber": "9x19mm Parabellum",
                    "headstamp": "KF-2024-9MM",
                    "ejector_mark_angle_deg": 42.5,
                    "striation_match_score": 0.942,
                },
            ),
            EvidenceORM(
                id="c412998a-21e3-4c90-9f12-bb342145e999",
                case_id=case_1_id,
                evidence_tag="BIO-DNA-8812",
                evidence_type="BIOLOGICAL_SAMPLE",
                description="Sterile cotton swab blood sample lifted from ventilation duct louver. Maintained under strict cold chain.",
                collected_by="OFF-7749",
                collected_at=t_base + timedelta(hours=1, minutes=25),
                gps_latitude=19.06584,
                gps_longitude=72.86866,
                sha256_hash="8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
                vault_path="/vault/evidence/case_8821/dna_vent_swab.enc",
                custody_state="LAB_ANALYSIS",
                tamper_seal_broken=False,
                tamper_bag_barcode="BAR-BKC-9015",
                extra_metadata={
                    "cold_chain_temp_c": -22.4,
                    "loci_profile": "16_STR_CODIS_COMPATIBLE",
                    "electropherogram_match_confidence": 0.9998,
                    "preservation_method": "CRYOGENIC_SWAB_CONTAINER",
                },
            ),
        ]
        for ev in ev_items:
            session.add(ev)
        await session.flush()

        # Chain of Custody transfers for Case 1
        transfers = [
            CustodyTransferORM(
                id=str(uuid.uuid4()),
                evidence_id="b8debc23-ebb3-4b24-9925-2807da4f2f54",
                case_id=case_1_id,
                from_state="SCENE_COLLECTED",
                to_state="EVIDENCE_LOCKER",
                transferred_by="OFF-8821",
                transferred_at=t_base + timedelta(hours=2),
                destination="BKC Police Station Secure Vault #4",
                ecdsa_signature="MEQCIDx3...sig_bkc_vault_deposit_valid",
                notes="Deposited in Tamper-Proof Locker Unit 12 under dual custody witness.",
            ),
            CustodyTransferORM(
                id=str(uuid.uuid4()),
                evidence_id="26354601-d101-4d8f-86b2-95fa0cf49616",
                case_id=case_1_id,
                from_state="SCENE_COLLECTED",
                to_state="LAB_ANALYSIS",
                transferred_by="OFF-8821",
                transferred_at=t_base + timedelta(hours=2, minutes=15),
                destination="State Forensic Science Laboratory (SFSL) Kalina Video Cell",
                court_order_reference="CR-ORDER-MH-8821/A",
                ecdsa_signature="MEQCIBk4...sig_sfsl_receipt_valid",
                notes="Transferred for temporal gait matching & enhancement under Sec 65B BSA certificate.",
            ),
            CustodyTransferORM(
                id=str(uuid.uuid4()),
                evidence_id="c412998a-21e3-4c90-9f12-bb342145e999",
                case_id=case_1_id,
                from_state="SCENE_COLLECTED",
                to_state="LAB_ANALYSIS",
                transferred_by="OFF-7749",
                transferred_at=t_base + timedelta(hours=2, minutes=30),
                destination="SFSL Kalina DNA Profiling Unit",
                court_order_reference="CR-ORDER-MH-8821/B",
                ecdsa_signature="MEUCIQCo...sig_dna_cold_chain_transfer",
                notes="Cold chain transport verified: continuous data logger recorded -22.4°C.",
            ),
        ]
        for tr in transfers:
            session.add(tr)
        await session.flush()

        # Interleaved Timeline Events for Case 1
        t_epoch_base = t_base.timestamp()
        timeline_events = [
            TimelineEventORM(
                id=str(uuid.uuid4()),
                case_id=case_1_id,
                event_id="EVT-01",
                timestamp_epoch=t_epoch_base + 120,
                event_type="ACCESS_CONTROL_ALARM",
                title="Unauthorized Badge Strike: Console Sub-Level 2",
                description="Perimeter card reader triggered invalid badge error with cloned credential #4992.",
                source_ref="PH-2F72469D",
                sha256_hash="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
                location={"room": "Air-Lock Chamber 02", "lat": 19.06572, "lng": 72.86871},
                confidence=1.0,
            ),
            TimelineEventORM(
                id=str(uuid.uuid4()),
                case_id=case_1_id,
                event_id="EVT-02",
                timestamp_epoch=t_epoch_base + 360,
                event_type="OPTICAL_SIGHTING",
                title="Subject Sighting on CAM-BKC-04 Corridor",
                description="Individual in tactical hooded apparel detected proceeding toward vault ante-room. Asymmetric right stride recorded.",
                source_ref="CCTV-BED87E49",
                sha256_hash="4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
                location={"corridor": "Sub-Level 2 Sector B", "lat": 19.06575, "lng": 72.86869},
                confidence=0.96,
            ),
            TimelineEventORM(
                id=str(uuid.uuid4()),
                case_id=case_1_id,
                event_id="EVT-03",
                timestamp_epoch=t_epoch_base + 600,
                event_type="BALLISTIC_DISCHARGE",
                title="Acoustic & Pressure Spike: Vault Blast Door Casing",
                description="Kinetic discharge detected at secondary grille. Casing BAL-9MM-4401 matches firing sequence.",
                source_ref="BAL-9MM-4401",
                sha256_hash="5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8",
                location={"room": "Main Clearing Vault Grille", "lat": 19.06580, "lng": 72.86875},
                confidence=0.98,
            ),
            TimelineEventORM(
                id=str(uuid.uuid4()),
                case_id=case_1_id,
                event_id="EVT-04",
                timestamp_epoch=t_epoch_base + 1200,
                event_type="BIOLOGICAL_DEPOSIT",
                title="Blood Deposition on Ventilation Louver",
                description="Suspect sustained laceration while escaping through exhaust louver; swab BIO-DNA-8812 collected.",
                source_ref="BIO-DNA-8812",
                sha256_hash="8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4",
                location={"vent": "North Exhaust Duct 04", "lat": 19.06584, "lng": 72.86866},
                confidence=0.999,
            ),
        ]
        for te in timeline_events:
            session.add(te)
        await session.flush()

        # Build Merkle Root for Case 1
        all_hashes = [ev.sha256_hash for ev in ev_items]
        dag = MerkleDAG()
        case_1.merkle_root_hash = dag.build_tree(all_hashes)

        # ----------------------------------------------------------------------
        # Case 2: Operation Garuda (Lodhi Road Data Center, New Delhi)
        # ----------------------------------------------------------------------
        case_2_id = "a10029b3-4421-4f90-bc42-88120092ad41"
        case_2 = CaseORM(
            id=case_2_id,
            case_number="CASE-DL-4402",
            title="Operation Garuda // Lodhi Road Data Center Hardware Infiltration",
            incident_type="ESPIONAGE",
            description=(
                "Targeted hardware implant attack against National Telemetry Gateway rack 12. "
                "Recovered modified SPI flash programmer and covert LoRa backhaul antenna."
            ),
            status="ACTIVE_INVESTIGATION",
            lead_investigator_id="OFF-7749",
            incident_location={
                "address": "Lodhi Road Institutional Area, New Delhi 110003",
                "lat": 28.5912,
                "lng": 77.2289,
                "facility": "Tier-4 Federal Data Enclave",
            },
            incident_datetime=t_base + timedelta(days=1),
            is_court_sealed=False,
        )
        session.add(case_2)
        await session.flush()

        # Evidence for Case 2
        ev_items_c2 = [
            EvidenceORM(
                id="e9014412-4412-4f12-8801-bca12093a011",
                case_id=case_2_id,
                evidence_tag="DIG-PCAP-102",
                evidence_type="DIGITAL_EXTRACTION",
                description="Ethernet packet capture from Management Switch 4B showing outbound beaconing (1.4 GB PCAP)",
                collected_by="OFF-7749",
                collected_at=t_base + timedelta(days=1, hours=2),
                gps_latitude=28.59125,
                gps_longitude=77.22893,
                sha256_hash="d7a8fbb307d7809469ca9abcb0082e4f8d5651e46d3cdb762d02d0bf37c9e592",
                vault_path="/vault/evidence/case_4402/switch_4b_exfil.pcap",
                custody_state="EVIDENCE_LOCKER",
                tamper_seal_broken=False,
                tamper_bag_barcode="BAR-DL-5501",
                extra_metadata={
                    "total_packets": 1420912,
                    "suspicious_flows": 14,
                    "target_c2_ip": "194.26.29.112",
                },
            ),
            EvidenceORM(
                id="f1028821-5521-4a12-9902-cca33094b022",
                case_id=case_2_id,
                evidence_tag="PHY-USB-007",
                evidence_type="PHYSICAL_DEVICE",
                description="Custom CNC-milled USB hardware implant with onboard ESP32-S3 and RF amplifier",
                collected_by="OFF-7749",
                collected_at=t_base + timedelta(days=1, hours=3),
                gps_latitude=28.59128,
                gps_longitude=77.22895,
                sha256_hash="9f83c6051888730ad236e269bc6ff4ee450739e570883ee22bf003322540139a",
                vault_path="/vault/evidence/case_4402/usb_implant_007.bin",
                custody_state="LAB_ANALYSIS",
                tamper_seal_broken=False,
                tamper_bag_barcode="BAR-DL-5502",
                extra_metadata={
                    "microcontroller": "ESP32-S3FN8",
                    "firmware_hash": "4a029c...sha256",
                    "covert_channel": "LoRa 868 MHz",
                },
            ),
        ]
        for ev in ev_items_c2:
            session.add(ev)
        await session.flush()

        dag_c2 = MerkleDAG()
        case_2.merkle_root_hash = dag_c2.build_tree([ev.sha256_hash for ev in ev_items_c2])

        await session.commit()

        return {
            "status": "seeded",
            "cases": 2,
            "evidence": len(ev_items) + len(ev_items_c2),
            "custody_transfers": len(transfers),
            "timeline_events": len(timeline_events),
        }


if __name__ == "__main__":
    result = asyncio.run(seed_database(reset=True))
    print("Database seeding completed:", result)
