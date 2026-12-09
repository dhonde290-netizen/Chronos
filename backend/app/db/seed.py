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
from backend.app.db.models import CaseORM, EvidenceORM, CustodyTransferORM, TimelineEventORM, SuspectORM
from backend.app.dsa import MerkleDAG


async def _upsert_case_bundle(
    session: AsyncSession,
    *,
    case_id: str,
    case_number: str,
    title: str,
    incident_type: str,
    description: str,
    status: str,
    lead_investigator_id: str,
    incident_location: dict,
    incident_datetime: datetime,
    is_court_sealed: bool,
    ev_items: list[EvidenceORM],
    transfers: list[CustodyTransferORM],
    timeline_events: list[TimelineEventORM],
    suspects: list[dict],
) -> tuple[int, int, int]:
    """Idempotently creates or backfills a case folder with evidence, custody logs, timeline, and suspects."""
    res = await session.execute(select(CaseORM).where(CaseORM.case_number == case_number))
    case_orm = res.scalar_one_or_none()
    if case_orm is not None:
        meta = dict(case_orm.case_metadata or {})
        existing_ev = await session.execute(
            select(EvidenceORM.id).where(EvidenceORM.case_id == case_orm.id).limit(1)
        )
        if meta.get("seeded_v1") or existing_ev.scalar_one_or_none() is not None:
            return (0, 0, 0)
        target_case_id = case_orm.id
        case_orm.title = title
        case_orm.incident_type = incident_type
        case_orm.description = description
        case_orm.status = status
        case_orm.lead_investigator_id = lead_investigator_id
        case_orm.incident_location = incident_location
        case_orm.incident_datetime = incident_datetime
        case_orm.case_metadata = {**meta, "seeded_v1": True}
    else:
        target_case_id = case_id
        case_orm = CaseORM(
            id=target_case_id,
            case_number=case_number,
            title=title,
            incident_type=incident_type,
            description=description,
            status=status,
            lead_investigator_id=lead_investigator_id,
            incident_location=incident_location,
            incident_datetime=incident_datetime,
            is_court_sealed=is_court_sealed,
            case_metadata={"seeded_v1": True},
        )
        session.add(case_orm)
        await session.flush()

    ev_added = 0
    for ev in ev_items:
        ev.case_id = target_case_id
        exists = await session.execute(
            select(EvidenceORM.id).where(
                EvidenceORM.case_id == target_case_id,
                EvidenceORM.evidence_tag == ev.evidence_tag,
            )
        )
        if exists.scalar_one_or_none() is None:
            session.add(ev)
            ev_added += 1
    await session.flush()

    tr_added = 0
    for tr in transfers:
        tr.case_id = target_case_id
        session.add(tr)
        tr_added += 1
    await session.flush()

    tl_added = 0
    for te in timeline_events:
        te.case_id = target_case_id
        exists = await session.execute(
            select(TimelineEventORM.id).where(
                TimelineEventORM.case_id == target_case_id,
                TimelineEventORM.event_id == te.event_id,
            )
        )
        if exists.scalar_one_or_none() is None:
            session.add(te)
            tl_added += 1
    await session.flush()

    for sp in suspects:
        exists = await session.execute(
            select(SuspectORM.id).where(SuspectORM.id == sp["id"])
        )
        if exists.scalar_one_or_none() is None:
            session.add(SuspectORM(id=sp["id"], case_id=target_case_id, profile=sp))
    await session.flush()

    all_hashes = [ev.sha256_hash for ev in ev_items]
    if all_hashes:
        case_orm.merkle_root_hash = MerkleDAG().build_tree(all_hashes)

    return (ev_added, tr_added, tl_added)


async def _seed_core_cases(session: AsyncSession, *, include_extended_cases: bool = False) -> dict[str, int]:
    now = datetime.now(timezone.utc)
    t_base = now - timedelta(days=2, hours=5)
    t_epoch_base = t_base.timestamp()

    # Case 1: Operation Trishul Hawala (BKC Mumbai)
    case_1_id = "df8559c7-8de3-40c8-9543-794c69fa18c6"
    ev_items_c1 = [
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
                "location_name": "Air-Lock Chamber 02 // BKC Sub-Level 2",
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
                "location_name": "BKC Sub-Level 2 Sector B Corridor",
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
                "location_name": "Vault Ante-Room Floor Marker #04",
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
                "location_name": "Main Clearing Vault Grille",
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
                "location_name": "North Exhaust Duct 04",
                "cold_chain_temp_c": -22.4,
                "loci_profile": "16_STR_CODIS_COMPATIBLE",
                "electropherogram_match_confidence": 0.9998,
                "preservation_method": "CRYOGENIC_SWAB_CONTAINER",
            },
        ),
    ]
    transfers_c1 = [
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
    timeline_c1 = [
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
            location={"address": "Air-Lock Chamber 02, BKC Vault", "room": "Air-Lock Chamber 02", "lat": 19.06572, "lng": 72.86871},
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
            location={"address": "Sub-Level 2 Sector B, BKC Vault", "corridor": "Sub-Level 2 Sector B", "lat": 19.06575, "lng": 72.86869},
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
            location={"address": "Main Clearing Vault Grille, BKC", "room": "Main Clearing Vault Grille", "lat": 19.06580, "lng": 72.86875},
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
            location={"address": "North Exhaust Duct 04, BKC", "vent": "North Exhaust Duct 04", "lat": 19.06584, "lng": 72.86866},
            confidence=0.999,
        ),
    ]
    suspects_c1 = [
        {
            "id": "SUSPECT-001",
            "name": 'Sameer "Cipher" Khan',
            "alias": "The Keymaster",
            "role": "Primary Suspect",
            "threatLevel": "CRITICAL",
            "gaitMatchConfidence": 94.2,
            "alibiStatus": "BUSTED_SMT",
            "avatarUrl": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80",
            "knownLocation": "Powai Hiranandani, Mumbai // Last ping 23:42:10 IST",
            "vehicle": "2023 Black Mahindra XUV700 (Plate: MH 02 FB 7091)",
            "notes": "Alibi claimed attendance at Powai café at 23:42 IST. Z3 SMT solver proved physical impossibility to reach BKC vault by 23:55:00 IST across JVLR / Western Express congestion.",
        },
        {
            "id": "SUSPECT-002",
            "name": "Riya Sen",
            "alias": "Proxy-9",
            "role": "Co-Conspirator",
            "threatLevel": "HIGH",
            "gaitMatchConfidence": 61.8,
            "alibiStatus": "CONTRADICTED",
            "avatarUrl": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80",
            "knownLocation": "Vashi Infotech Park, Navi Mumbai",
            "vehicle": "White Hyundai Creta (MH 43 BD 1920)",
            "notes": "Supplied customized BadUSB keystroke injector. Hardware MAC address detected in BKC lane Wi-Fi probe packet capture.",
        },
    ]

    c1_counts = await _upsert_case_bundle(
        session,
        case_id=case_1_id,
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
        ev_items=ev_items_c1,
        transfers=transfers_c1,
        timeline_events=timeline_c1,
        suspects=suspects_c1 if include_extended_cases else [],
    )

    # Case 2: Operation Garuda (Lodhi Road Data Center, New Delhi)
    case_2_id = "a10029b3-4421-4f90-bc42-88120092ad41"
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
                "location_name": "Lodhi Road Enclave // Switch Rack 4B",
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
                "location_name": "National Telemetry Gateway Rack 12",
                "microcontroller": "ESP32-S3FN8",
                "firmware_hash": "4a029c...sha256",
                "covert_channel": "LoRa 868 MHz",
            },
        ),
    ]
    timeline_c2 = [
        TimelineEventORM(
            id=str(uuid.uuid4()),
            case_id=case_2_id,
            event_id="EVT-4402-01",
            timestamp_epoch=t_epoch_base + 90000,
            event_type="DIGITAL_INTRUSION",
            title="Covert LoRa Beaconing Detected on Switch 4B",
            description="Management Switch 4B logged unauthorized outbound telemetry packets toward external C2 relay.",
            source_ref="DIG-PCAP-102",
            sha256_hash="d7a8fbb307d7809469ca9abcb0082e4f8d5651e46d3cdb762d02d0bf37c9e592",
            location={"address": "Lodhi Road Data Enclave, Rack 12, New Delhi"},
            confidence=0.97,
        ),
    ] if include_extended_cases else []
    suspects_c2 = [
        {
            "id": "SUSPECT-4402-1",
            "name": "Vikramaditya Rao",
            "alias": "RF-Ghost",
            "role": "Embedded Hardware Contractor",
            "threatLevel": "HIGH",
            "gaitMatchConfidence": 82.5,
            "alibiStatus": "VERIFYING",
            "avatarUrl": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80",
            "knownLocation": "Nehru Place Hardware Corridor, New Delhi",
            "vehicle": "Silver Honda City (DL 3C AB 4419)",
            "notes": "Previously contracted for UPS maintenance inside Tier-4 Federal Data Enclave.",
        }
    ] if include_extended_cases else []

    c2_counts = await _upsert_case_bundle(
        session,
        case_id=case_2_id,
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
        ev_items=ev_items_c2,
        transfers=[],
        timeline_events=timeline_c2,
        suspects=suspects_c2,
    )

    total_cases = 2
    total_ev = c1_counts[0] + c2_counts[0]
    total_tr = c1_counts[1] + c2_counts[1]
    total_tl = c1_counts[2] + c2_counts[2]

    if include_extended_cases:
        # Case 3: Operation Crimson Cipher (Kochi Subsea Cable)
        case_3_id = "b20039c4-5532-4f91-ad53-99230083be52"
        ev_items_c3 = [
            EvidenceORM(
                id="c1015513-5513-4f13-8902-cca13094b011",
                case_id=case_3_id,
                evidence_tag="NIA-TAG-4019",
                evidence_type="PHYSICAL_DEVICE",
                description="Micro-Bending Optical Splice Coupler attached directly to core glass fiber ribbon without cladding rupture",
                collected_by="OFF-8821",
                collected_at=t_base - timedelta(days=4),
                gps_latitude=9.9718,
                gps_longitude=76.2756,
                sha256_hash="7f83b165284bca019842bf901284910284ab91a4f8d2e68493019bcfe2010884",
                vault_path="/vault/evidence/case_9042/optical_coupler.bin",
                custody_state="EVIDENCE_LOCKER",
                tamper_seal_broken=False,
                tamper_bag_barcode="BAR-KL-9042",
                extra_metadata={"location_name": "Kochi Marine Drive Conduit Manhole #4B"},
            ),
            EvidenceORM(
                id="d2026624-6624-4a24-9903-ddb24095c022",
                case_id=case_3_id,
                evidence_tag="NIA-TAG-4020",
                evidence_type="DIGITAL_EXTRACTION",
                description="Embedded FPGA Signal Interceptor — Xilinx UltraScale board configured for DWDM packet demodulation",
                collected_by="OFF-8821",
                collected_at=t_base - timedelta(days=4, hours=-1),
                gps_latitude=9.9721,
                gps_longitude=76.2761,
                sha256_hash="3b927e1f480291ba48c019284fa92019842bf901284910284ab91a4f8d2e6849",
                vault_path="/vault/evidence/case_9042/fpga_bitstream.bin",
                custody_state="LAB_ANALYSIS",
                tamper_seal_broken=False,
                tamper_bag_barcode="BAR-KL-9043",
                extra_metadata={"location_name": "BSNL Junction Box 12, Ernakulam"},
            ),
        ]
        timeline_c3 = [
            TimelineEventORM(
                id=str(uuid.uuid4()),
                case_id=case_3_id,
                event_id="TL-9042-001",
                timestamp_epoch=(t_base - timedelta(days=4)).timestamp(),
                event_type="DIGITAL",
                title="Optical Power Level Drop (-1.8 dBm)",
                description="Automated alert triggered when line loss exceeded 0.5 dBm threshold.",
                source_ref="NIA-TAG-4019",
                sha256_hash="7f83b165284bca019842bf901284910284ab91a4f8d2e68493019bcfe2010884",
                location={"address": "Kochi Cable Landing Station"},
                confidence=0.99,
            ),
            TimelineEventORM(
                id=str(uuid.uuid4()),
                case_id=case_3_id,
                event_id="TL-9042-002",
                timestamp_epoch=(t_base - timedelta(days=4)).timestamp() + 525,
                event_type="BIOMETRIC",
                title="Motion Detection at Marine Drive Manhole",
                description="Thermal silhouette observed entering restricted underground telecom conduit.",
                source_ref="NIA-TAG-4020",
                sha256_hash="3b927e1f480291ba48c019284fa92019842bf901284910284ab91a4f8d2e6849",
                location={"address": "Marine Drive Walkway Gate 3, Kochi"},
                confidence=0.94,
            ),
        ]
        suspects_c3 = [
            {
                "id": "SUSPECT-9042-1",
                "name": "Arjun 'Photon' Nair",
                "alias": "Photon",
                "role": "Telecommunications Hardware Specialist",
                "threatLevel": "HIGH",
                "gaitMatchConfidence": 87.4,
                "alibiStatus": "CONTRADICTED",
                "avatarUrl": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=240&q=80",
                "knownLocation": "Kakkanad InfoPark, Kochi",
                "vehicle": "White Tata Nexon EV (KL 07 CD 8820)",
                "notes": "Former undersea telecom engineering contractor with root optical routing schematics.",
            }
        ]
        c3_counts = await _upsert_case_bundle(
            session,
            case_id=case_3_id,
            case_number="CASE-DL-9042",
            title="Operation Crimson Cipher // Kochi International Subsea Cable Terminal",
            incident_type="ESPIONAGE",
            description="Clandestine optical fiber tap on transatlantic SMW-4 banking subsea cable trunk. Micro-splitter hardware recovered and encrypted FPGA demodulator seized.",
            status="PENDING_REVIEW",
            lead_investigator_id="OFF-8821",
            incident_location={"address": "Kochi International Subsea Cable Terminal", "lat": 9.9718, "lng": 76.2756},
            incident_datetime=t_base - timedelta(days=4),
            is_court_sealed=False,
            ev_items=ev_items_c3,
            transfers=[],
            timeline_events=timeline_c3,
            suspects=suspects_c3,
        )

        # Case 4: Project Phantom Vault (Zaveri Bazaar)
        case_4_id = "c30049d5-6643-4f92-be64-11340074cf63"
        ev_items_c4 = [
            EvidenceORM(
                id="e3037735-7735-4b35-9904-eec35096d033",
                case_id=case_4_id,
                evidence_tag="MH-POL-TAG-7102",
                evidence_type="PHYSICAL_DEVICE",
                description="Thermite Slag & Magnesium Oxide Residue — chemical composition matches industrial thermite cutting rods",
                collected_by="OFF-8821",
                collected_at=t_base - timedelta(days=10),
                gps_latitude=18.9502,
                gps_longitude=72.8322,
                sha256_hash="c901284fa019284bcfe20108849bca019284fa92019842bf901284910284ca91",
                vault_path="/vault/evidence/case_7130/thermite_slag.dat",
                custody_state="EVIDENCE_LOCKER",
                tamper_seal_broken=False,
                tamper_bag_barcode="BAR-MH-7130",
                extra_metadata={"location_name": "Panchratna Vault Basement Floor"},
            ),
        ]
        timeline_c4 = [
            TimelineEventORM(
                id=str(uuid.uuid4()),
                case_id=case_4_id,
                event_id="TL-7130-001",
                timestamp_epoch=(t_base - timedelta(days=10)).timestamp(),
                event_type="DIGITAL",
                title="Seismic Vibration Sensor Tripped",
                description="Seismic pulse detected drill penetration from storm drain conduit below Opera House.",
                source_ref="MH-POL-TAG-7102",
                sha256_hash="c901284fa019284bcfe20108849bca019284fa92019842bf901284910284ca91",
                location={"address": "Zaveri Bazaar Vault Room, South Mumbai"},
                confidence=0.98,
            ),
        ]
        suspects_c4 = [
            {
                "id": "SUSPECT-7130-1",
                "name": "Unknown 'D-Syndicate' Operatives",
                "alias": "Subterranean Crew",
                "role": "Demolition & Safe Cracking Team",
                "threatLevel": "CRITICAL",
                "gaitMatchConfidence": 45.0,
                "alibiStatus": "VERIFYING",
                "avatarUrl": "https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=240&q=80",
                "knownLocation": "Unknown Sub-drainage Grid",
                "vehicle": "Drainage Utility Van",
                "notes": "Infiltrated via British-era South Mumbai storm drainage trunk line.",
            }
        ]
        c4_counts = await _upsert_case_bundle(
            session,
            case_id=case_4_id,
            case_number="CASE-MH-7130",
            title="Project Phantom Vault // Zaveri Bazaar, South Mumbai",
            incident_type="BURGLARY",
            description="Thermal lance drill breach through 3-foot reinforced vault floor. Uncut raw diamonds seized; interstate syndicate investigation.",
            status="OPEN",
            lead_investigator_id="OFF-8821",
            incident_location={"address": "Zaveri Bazaar, South Mumbai", "lat": 18.9502, "lng": 72.8322},
            incident_datetime=t_base - timedelta(days=10),
            is_court_sealed=False,
            ev_items=ev_items_c4,
            transfers=[],
            timeline_events=timeline_c4,
            suspects=suspects_c4,
        )
        total_cases = 4
        total_ev += c3_counts[0] + c4_counts[0]
        total_tr += c3_counts[1] + c4_counts[1]
        total_tl += c3_counts[2] + c4_counts[2]

    return {
        "status": "seeded",
        "cases": total_cases,
        "evidence": total_ev,
        "custody_transfers": total_tr,
        "timeline_events": total_tl,
    }


async def ensure_default_cases_seeded(session: AsyncSession) -> dict[str, int]:
    """Idempotently seeds all canonical CHRONOS cases, evidence, timeline events, and suspects."""
    return await _seed_core_cases(session, include_extended_cases=True)


async def seed_database(reset: bool = False) -> dict[str, int]:
    """
    Seeds the CHRONOS database with authoritative forensic cases.
    If reset=True, purges existing records first.
    Returns counts of seeded entities.
    """
    await create_all_tables()

    async with AsyncSessionLocal() as session:
        if reset:
            await session.execute(delete(SuspectORM))
            await session.execute(delete(CustodyTransferORM))
            await session.execute(delete(TimelineEventORM))
            await session.execute(delete(EvidenceORM))
            await session.execute(delete(CaseORM))
            await session.commit()

        res = await session.execute(
            select(CaseORM).where(CaseORM.case_number == "CASE-MH-8821")
        )
        existing = res.scalar_one_or_none()
        if existing and not reset:
            return {"status": "already_seeded"}

        summary = await _seed_core_cases(session, include_extended_cases=False)
        await session.commit()
        return summary


if __name__ == "__main__":
    result = asyncio.run(seed_database(reset=True))
    print("Database seeding completed:", result)
