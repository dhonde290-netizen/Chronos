import type { EvidenceItem, TimelineEvent, Suspect, MerkleDAGBlock, ConstitutionalAuditItem, DebateTurn, CaseItem } from '../types/forensic';

export const CASE_METADATA = {
  caseId: "CASE-MH-8821",
  codeName: "OPERATION TRISHUL HAWALA",
  jurisdiction: "MUMBAI POLICE CRIME BRANCH // CYBER & ECONOMIC OFFENCES CELL",
  incidentLocation: "Bandra Kurla Complex (BKC), Mumbai",
  leadInvestigator: "ACP Vikram Rathore, IPS (Badge #MH-4902)",
  currentMerkleRoot: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  status: "ACTIVE // SMT SOLVER VERIFIED",
  createdDate: "2026-08-19T21:30:00Z",
  totalEvidenceCount: 18,
  courtReadinessScore: 98.4,
};

export const MOCK_SUSPECTS: Suspect[] = [
  {
    id: "SUSPECT-001",
    name: "Sameer \"Cipher\" Khan",
    alias: "The Keymaster",
    role: "Primary Suspect",
    threatLevel: "CRITICAL",
    gaitMatchConfidence: 94.2,
    alibiStatus: "BUSTED_SMT",
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuArAMytL9bgRtmaP7qDwx32pPsXfrClLVi1xZm0LYdL5qptJFkUZy5gelhJmG-w0616Qtqmp0hPk9WWGpBmZ2zsrnDkReeHmyxlUI-CE6X81kmcZRbbXihEEv1T2RxccQZnngY1ISDuvx_86D_0_Z6Ym9NxU2V9UI1pAKZ2rbrAx8qtmNPjJk0oxe_p0wUP0SNghTXyqH8g0ZcDhHyIT4hQbwmgk2Xg6EmEoL0ANpMFHYy0AN5Isg2N",
    knownLocation: "Powai Hiranandani, Mumbai // Last ping 23:42:10 IST",
    vehicle: "2023 Black Mahindra XUV700 (Plate: MH 02 FB 7091)",
    notes: "Alibi claimed attendance at Powai café at 23:42 IST. Z3 SMT solver proved physical impossibility to reach BKC vault by 23:55:00 IST across JVLR / Western Express congestion."
  },
  {
    id: "SUSPECT-002",
    name: "Riya Sen",
    alias: "Proxy-9",
    role: "Co-Conspirator",
    threatLevel: "HIGH",
    gaitMatchConfidence: 61.8,
    alibiStatus: "CONTRADICTED",
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAWm_8Wp6wKa2LklynZ9PrwvGay1qEN8Mg_a9cuJuBZuNR-Z5psCoHuv4HQ9Py_8bzi4Xcbdve1OznMpuKxQx91UHmvtgyS4z-iNOIeVXKHXbx5qT0nofBeCdcS23lC8cf9kAucDEkHWwmEzKwHJZVe6VUnYok37qEuE5WJ_vR6Jhw1tc1OZAe74cwokvFGmwtu8B-POAGyuR9liu-BZZO7gbrIKlF4uRirQw1vNUKnbcON5CowIqLe",
    knownLocation: "Vashi Infotech Park, Navi Mumbai",
    vehicle: "White Hyundai Creta (MH 43 BD 1920)",
    notes: "Supplied customized BadUSB keystroke injector. Hardware MAC address detected in BKC lane Wi-Fi probe packet capture."
  }
];

export const MOCK_EVIDENCE: EvidenceItem[] = [
  {
    id: "EV-8821-001",
    tagNumber: "MH-POL-TAG-99401",
    title: "OFB 9mm 1A Service Pistol (Ordnance Factory Board)",
    type: "BALLISTICS",
    status: "COURT_ADMISSIBLE",
    hash: "a4f8d2e68493019bcfe20108849bca019284fa92019842bf901284910284ab91",
    location: "BKC G-Block Storm Drain // Near NSE Complex",
    timestamp: "2026-08-20 01:14:22 IST",
    collector: "Inspector Ramesh Sawant (Badge #MH-8831)",
    description: "Fired 9mm spent casing recovered behind HVAC compressor. Microscopic striation patterns 100% match CFSL Kalina ballistic test-fire casing recovered from suspect apartment.",
    pinX: 24,
    pinY: 38,
    tags: ["BALLISTICS", "STRIATION MATCH", "CFSL KALINA", "RECOVERED WEAPON"],
    confidenceScore: 99.8,
    dualSignatures: {
      officer: "Insp. R. Sawant",
      custodian: "Dr. S. Kulkarni (FSL Kalina Vault)",
      timestamp: "2026-08-20 02:00:15 IST"
    }
  },
  {
    id: "EV-8821-002",
    tagNumber: "MH-POL-TAG-99402",
    title: "Hak5 Rubber Ducky Custom Keystroke Injector",
    type: "DIGITAL",
    status: "COURT_ADMISSIBLE",
    hash: "7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
    location: "Core Switch Rack B-04 // Sub-Level 2",
    timestamp: "2026-08-20 00:45:10 IST",
    collector: "Forensic Analyst Dr. Priya Venkat (Cert #CFSL-402)",
    description: "Injected 42,000 keystrokes in 1.4 seconds bypassing RBI 2-Factor Biometric authentication. Extracted firmware payload matches suspect's GitLab private repository. Certified under Section 65B IEA / Sec 63 BSA.",
    pinX: 52,
    pinY: 20,
    tags: ["HARDWARE INTRUSION", "SEC 65B CERTIFIED", "FIRMWARE MATCH"],
    confidenceScore: 97.4
  },
  {
    id: "EV-8821-003",
    tagNumber: "MH-POL-TAG-99403",
    title: "Epithelial Touch DNA Swab (Vault Keypad)",
    type: "BIOMETRIC",
    status: "COURT_ADMISSIBLE",
    hash: "3b927e1084fae902bc910284acba891029482019842bf901284910284ab91402",
    location: "Vault Keypad Button #7",
    timestamp: "2026-08-20 02:10:00 IST",
    collector: "Crime Scene Tech Smita Jadhav",
    description: "16-locus STR DNA profile match against State Forensic Science Laboratory (Kalina) database. Random match probability: 1 in 5.2 billion.",
    pinX: 74,
    pinY: 45,
    tags: ["DNA STR", "CFSL KALINA", "KEYPAD SWAB", "ART 20(3) COMPLIANT"],
    confidenceScore: 99.9
  },
  {
    id: "EV-8821-004",
    tagNumber: "MH-POL-TAG-99404",
    title: "Mumbai Smart City CCTV Feed (BKC Cam #04)",
    type: "DIGITAL",
    status: "COURT_ADMISSIBLE",
    hash: "c901284fa92019842bf901284910284ab91a4f8d2e68493019bcfe20108849bca",
    location: "BKC Avenue 3 & Platinum Junction",
    timestamp: "2026-08-19 23:55:00 IST",
    collector: "ACP Vikram Rathore",
    description: "Captures masked subject fleeing alleyway with distinctive left-limp gait posture matching Sameer Khan's knee reconstruction telemetry (34.2° left knee flexion). Section 65B certified.",
    pinX: 35,
    pinY: 70,
    tags: ["CCTV", "GAIT MATCH 94.2%", "SMT VIOLATION", "SEC 65B"],
    alibiViolation: true,
    confidenceScore: 94.2,
    imageSrc: "https://lh3.googleusercontent.com/aida-public/AB6AXuAsEiwQ4KEPEZC6gMqgNes7z-ldVYvNp3f44lME12ILqnL_-MccGWf7s4alcs9OV_r6PnFWvLX21E9GCXkljXC2ZuojLt1t1XKWfSSnVzmM1vnxwF2gQEgnbiQGl4Gw2e0btKLbrQ-g-8BQVh_9D_n05vdvad7sT_Ukuszf6taaBh9ixdt_CxPALNAO4LdBjU81tB8226_x5PyrYCYJtWQ_bKPMAuLbj411tgmqgh1L-9wGsibExZm5"
  }
];

export const MOCK_TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: "TL-001",
    timestamp: "23:15:00 IST",
    isoTime: "2026-08-19T23:15:00",
    title: "Perimeter SCADA Heartbeat Drop",
    type: "DIGITAL",
    source: "Syslog (MTNL/BSNL Gateway-01)",
    hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    driftMs: 0,
    verified: true,
    location: "BKC G-Block Vault Gateway",
    description: "Optical fiber trunk severed at manhole #42. Failover link failed to engage due to spoofed ARP table."
  },
  {
    id: "TL-002",
    timestamp: "23:42:10 IST",
    isoTime: "2026-08-19T23:42:10",
    title: "Alleged Alibi Check-in (Powai Café)",
    type: "TESTIMONIAL",
    source: "Suspect Sworn Statement & UPI Transaction",
    hash: "98234fa901284910284ab91a4f8d2e68493019bcfe20108849bca019284fa920",
    driftMs: 14,
    verified: false,
    alibiViolation: {
      contradictionWith: "CCTV BKC Cam #04 at 23:55:00 IST",
      distanceMiles: 11.3,
      deltaMinutes: 12.8,
      requiredSpeedMph: 53.0,
      physicsSolver: "SMT-Z3: SPEED_LIMIT_EXCEEDED (Max JVLR/SCLR Congestion Speed: 25 km/h -> Impossible)"
    },
    location: "The Coffee House // Hiranandani, Powai",
    description: "Suspect UPI payment recorded for beverage. Bank server NTP synchronized. Distance to BKC Vault: 18.2 km (11.3 miles)."
  },
  {
    id: "TL-003",
    timestamp: "23:55:00 IST",
    isoTime: "2026-08-19T23:55:00",
    title: "Vault Door Physical Breach & Rear Exit",
    type: "BIOMETRIC",
    source: "CCTV Cam #04 + Biometric Keypad Swab",
    hash: "c901284fa92019842bf901284910284ab91a4f8d2e68493019bcfe20108849bca",
    driftMs: -2,
    verified: true,
    location: "BKC Reserve Vault Rear Fire Corridor",
    description: "Subject captured fleeing on Smart City CCTV with 94.2% gait signature match. Epithelial DNA left on keypad button #7 confirmed.",
    mediaUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAsEiwQ4KEPEZC6gMqgNes7z-ldVYvNp3f44lME12ILqnL_-MccGWf7s4alcs9OV_r6PnFWvLX21E9GCXkljXC2ZuojLt1t1XKWfSSnVzmM1vnxwF2gQEgnbiQGl4Gw2e0btKLbrQ-g-8BQVh_9D_n05vdvad7sT_Ukuszf6taaBh9ixdt_CxPALNAO4LdBjU81tB8226_x5PyrYCYJtWQ_bKPMAuLbj411tgmqgh1L-9wGsibExZm5"
  },
  {
    id: "TL-004",
    timestamp: "00:18:44 IST",
    isoTime: "2026-08-20T00:18:44",
    title: "Offshore Hawala Crypto Transfer Executed",
    type: "DIGITAL",
    source: "RTGS Clearing / SWIFT Telemetry",
    hash: "4a82019842bf901284910284ab91a4f8d2e68493019bcfe20108849bca019284",
    driftMs: 0,
    verified: true,
    location: "Dubai-Zurich Hawala Node 14",
    description: "₹480 Crore USDT equivalent smart contract drained to unhosted wallet 0x71C...9B1. PGP signature matches suspect's private key."
  }
];

export const MOCK_MERKLE_BLOCKS: MerkleDAGBlock[] = [
  {
    blockIndex: 1,
    timestamp: "2026-08-20 01:20:00 IST",
    actor: "Inspector Ramesh Sawant (Badge #MH-8831)",
    action: "PHYSICAL_INGESTION // Weapon & Casings",
    previousHash: "0000000000000000000000000000000000000000000000000000000000000000",
    blockHash: "a4f8d2e68493019bcfe20108849bca019284fa92019842bf901284910284ab91",
    evidenceId: "EV-8821-001",
    signature: "ECDSA-secp256k1: 3045022100a9f...44b2",
    status: "CRYPTOGRAPHICALLY_VERIFIED"
  },
  {
    blockIndex: 2,
    timestamp: "2026-08-20 01:45:00 IST",
    actor: "Dr. Priya Venkat (Cert #CFSL-402)",
    action: "DIGITAL_MEMORY_DUMP // Keystroke Injector",
    previousHash: "a4f8d2e68493019bcfe20108849bca019284fa92019842bf901284910284ab91",
    blockHash: "7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
    evidenceId: "EV-8821-002",
    signature: "ECDSA-secp256k1: 304402203e8...11a9",
    status: "CRYPTOGRAPHICALLY_VERIFIED"
  },
  {
    blockIndex: 3,
    timestamp: "2026-08-20 02:25:00 IST",
    actor: "Tech Smita Jadhav (FSL Kalina)",
    action: "CFSL_STR_EXTRACTION // Vault Keypad Swab",
    previousHash: "7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
    blockHash: "3b927e1084fae902bc910284acba891029482019842bf901284910284ab91402",
    evidenceId: "EV-8821-003",
    signature: "ECDSA-secp256k1: 3046022100fb...9901",
    status: "CRYPTOGRAPHICALLY_VERIFIED"
  },
  {
    blockIndex: 4,
    timestamp: "2026-08-20 03:00:00 IST",
    actor: "Z3 SMT Verification Engine",
    action: "ALIBI_CONTRADICTION_PROOF // Space-Time Kinematic Bound Proof",
    previousHash: "3b927e1084fae902bc910284acba891029482019842bf901284910284ab91402",
    blockHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    evidenceId: "EV-8821-004",
    signature: "ECDSA-secp256k1: 3045022019a...77e3",
    status: "CRYPTOGRAPHICALLY_VERIFIED"
  }
];

export const MOCK_CONSTITUTIONAL_AUDIT: ConstitutionalAuditItem[] = [
  {
    id: "CONST-001",
    amendment: "SEC 63 BSA / IEA 65B",
    title: "Server Room Bitstream Capture & 65B Electronic Certificate",
    status: "COMPLIANT",
    description: "Emergency scene preservation executed under CrPC 100 / BNSS 105 in presence of two independent Panch witnesses. Warrant #CMM-MUM-2026-901 confirmed by Chief Metropolitan Magistrate Court, Esplanade.",
    warrantRef: "CMM-MUM-2026-901",
    evidenceId: "EV-8821-002",
    mitigation: "Strict bitstream forensic clone verified against raw physical SSD prior to powering down. Sec 65B certificate attached."
  },
  {
    id: "CONST-002",
    amendment: "ART 20(3) CONSTITUTION",
    title: "Self-Incrimination Shield & Criminal Procedure Identification Act",
    status: "COMPLIANT",
    description: "Touch DNA collected non-invasively from scene keypad. Reference comparison sample drawn pursuant to Magistrate order under Criminal Procedure (Identification) Act 2022 and Selvi v. State of Karnataka guidelines.",
    evidenceId: "EV-8821-003",
    mitigation: "Continuous audio-visual recording of seizure documented on tamper-proof Merkle ledger."
  },
  {
    id: "CONST-003",
    amendment: "ART 21 PRIVACY",
    title: "Public CCTV Surveillance Admissibility (Puttaswamy Doctrine)",
    status: "COMPLIANT",
    description: "BKC Avenue 3 smart city camera is situated on public municipal thoroughfare. Zero expectation of privacy under Justice K.S. Puttaswamy v. Union of India privacy standard.",
    evidenceId: "EV-8821-004",
    mitigation: "Public space statutory exemption confirmed by Legal Compliance Agent."
  }
];

export const MOCK_DEBATE_TURNS: DebateTurn[] = [
  {
    id: "DB-001",
    speaker: "PROSECUTION_AGENT",
    speakerTitle: "Special Public Prosecutor AI",
    argument: "The accused Sameer Khan's presence at the crime scene is established beyond reasonable doubt: 94.2% biometric gait match corroborated by CFSL 16-locus DNA profile on Keypad #7. The claimed Powai café alibi is mathematically impossible under Z3 SMT kinematic constraints on Mumbai's road network.",
    citationHash: "a4f8d2e...91",
    timestamp: "10:00:12",
    confidenceScore: 98.6,
    statusBadge: "PRIMA FACIE ESTABLISHED"
  },
  {
    id: "DB-002",
    speaker: "DEFENSE_AGENT",
    speakerTitle: "Senior Defense Advocate AI",
    argument: "Objection to CCTV gait certainty: footage was recorded in heavy monsoon conditions with 15fps shutter speed, introducing joint estimation jitter. Keypad DNA swab is touch epithelial and could represent secondary transfer from previous authorized maintenance access.",
    citationHash: "3b927e1...02",
    timestamp: "10:01:45",
    confidenceScore: 78.2,
    statusBadge: "CHALLENGE RAISED"
  },
  {
    id: "DB-003",
    speaker: "CONSTITUTIONAL_AUDITOR",
    speakerTitle: "High Court Admissibility Compliance Auditor",
    argument: "Audited chain of custody block #1 through #4. All hashes match raw bitstream SHA-256 with dual Panch witness sign-off. Warrant #CMM-MUM-2026-901 covers exigent hardware dump. Evidence satisfies Section 65B BSA 2023 and Arjun Panditrao electronic proof standards.",
    citationHash: "e3b0c44...55",
    timestamp: "10:03:10",
    confidenceScore: 99.4,
    statusBadge: "STATUTORY STANDARD SATISFIED"
  },
  {
    id: "DB-004",
    speaker: "JUDGE_SYNTHESIZER",
    speakerTitle: "Presiding Sessions Judge Synthesizer",
    argument: "Finding: Defense transfer hypothesis is refuted by SMT physics proof of Impossible Alibi in conjunction with zero-drift Merkle timestamping. Case MH-8821 evidence package is formally approved for charge-sheet filing before the Sessions Court.",
    citationHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    timestamp: "10:04:00",
    confidenceScore: 98.9,
    statusBadge: "AFFIDAVIT APPROVED FOR TRIAL"
  }
];

export const INITIAL_CASES: CaseItem[] = [
  {
    id: "case-8821",
    caseId: "CASE-MH-8821",
    codeName: "OPERATION TRISHUL HAWALA",
    status: "ACTIVE_RECONSTRUCTION" as const,
    incidentDate: "2026-08-19 23:55 IST",
    incidentLocation: "Bandra Kurla Complex (BKC), Mumbai",
    leadInvestigator: "ACP Vikram Rathore, IPS (Badge #MH-4902)",
    jurisdiction: "MUMBAI POLICE CRIME BRANCH // CYBER & ECONOMIC OFFENCES CELL",
    courtReadinessScore: 98.4,
    currentMerkleRoot: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    description: "₹480 Crore RTGS clearing settlement breach & encrypted vault physical infiltration. Keypad epithelial touch DNA, biometric CCTV gait matching, and Z3 SMT space-time contradiction proving impossible alibi against suspect Sameer Khan.",
    evidence: MOCK_EVIDENCE,
    timeline: MOCK_TIMELINE_EVENTS,
    suspects: MOCK_SUSPECTS,
    merkleBlocks: MOCK_MERKLE_BLOCKS,
    constitutionalItems: MOCK_CONSTITUTIONAL_AUDIT,
    debateTurns: MOCK_DEBATE_TURNS,
    customGraphNodes: [],
    customGraphEdges: [],
    legalAnnotations: []
  },
  {
    id: "case-9042",
    caseId: "CASE-DL-9042",
    codeName: "OPERATION CRIMSON CIPHER",
    status: "UNDER_REVIEW" as const,
    incidentDate: "2026-08-15 03:20 IST",
    incidentLocation: "Kochi International Subsea Cable Terminal",
    leadInvestigator: "SP Ananya Deshmukh, IPS (NIA Cyber Operations Cell)",
    jurisdiction: "NATIONAL INVESTIGATION AGENCY (NIA) // CRITICAL INFRASTRUCTURE DEFENCE",
    courtReadinessScore: 89.2,
    currentMerkleRoot: "7f83b165284bca019842bf901284910284ab91a4f8d2e68493019bcfe2010884",
    description: "Clandestine optical fiber tap on transatlantic SMW-4 banking subsea cable trunk. Micro-splitter hardware recovered, laser spectrum anomaly logs, and encrypted FPGA demodulator seized.",
    evidence: [
      {
        id: "EV-9042-001",
        tagNumber: "NIA-TAG-4019",
        title: "Micro-Bending Optical Splice Coupler",
        type: "PHYSICAL" as const,
        status: "COURT_ADMISSIBLE" as const,
        hash: "7f83b165284bca019842bf901284910284ab91a4f8d2e68493019bcfe2010884",
        location: "Kochi Marine Drive Conduit Manhole #4B",
        timestamp: "2026-08-15 04:12 IST",
        collector: "SP Ananya Deshmukh, IPS",
        description: "Precision micro-coupler attached directly to core glass fiber ribbon without cladding rupture.",
        tags: ["PHYSICAL", "OPTICAL TAP", "HARDWARE", "SMW-4"],
        confidenceScore: 99.1
      },
      {
        id: "EV-9042-002",
        tagNumber: "NIA-TAG-4020",
        title: "Embedded FPGA Signal Interceptor",
        type: "DIGITAL" as const,
        status: "LAB_ANALYSIS" as const,
        hash: "3b927e1f480291ba48c019284fa92019842bf901284910284ab91a4f8d2e6849",
        location: "BSNL Junction Box 12, Ernakulam",
        timestamp: "2026-08-15 04:30 IST",
        collector: "Scientist K. Murthy (CERT-In)",
        description: "Xilinx UltraScale FPGA board with custom bitstream configured for DWDM packet demodulation.",
        tags: ["DIGITAL", "FPGA", "BITSTREAM", "CERT-IN"],
        confidenceScore: 96.5
      }
    ],
    timeline: [
      {
        id: "TL-9042-001",
        timestamp: "03:14:00 IST",
        isoTime: "2026-08-15T03:14:00Z",
        title: "Optical Power Level Drop (-1.8 dBm)",
        type: "DIGITAL" as const,
        source: "NOC Telemetry Server (BSNL Kochi)",
        hash: "847291a...02",
        driftMs: 0,
        verified: true,
        location: "Kochi Cable Landing Station",
        description: "Automated alert triggered when line loss exceeded 0.5 dBm threshold."
      },
      {
        id: "TL-9042-002",
        timestamp: "03:22:45 IST",
        isoTime: "2026-08-15T03:22:45Z",
        title: "Motion Detection at Marine Drive Manhole",
        type: "BIOMETRIC" as const,
        source: "Kerala Police Smart City IR Camera",
        hash: "492810c...99",
        driftMs: 12,
        verified: true,
        location: "Marine Drive Walkway Gate 3",
        description: "Thermal silhouette observed entering restricted underground telecom conduit."
      }
    ],
    suspects: [
      {
        id: "SUSPECT-9042-1",
        name: "Arjun 'Photon' Nair",
        alias: "Photon",
        role: "Telecommunications Hardware Specialist",
        threatLevel: "HIGH" as const,
        gaitMatchConfidence: 87.4,
        alibiStatus: "CONTRADICTED" as const,
        avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuArAMytL9bgRtmaP7qDwx32pPsXfrClLVi1xZm0LYdL5qptJFkUZy5gelhJmG-w0616Qtqmp0hPk9WWGpBmZ2zsrnDkReeHmyxlUI-CE6X81kmcZRbbXihEEv1T2RxccQZnngY1ISDuvx_86D_0_Z6Ym9NxU2V9UI1pAKZ2rbrAx8qtmNPjJk0oxe_p0wUP0SNghTXyqH8g0ZcDhHyIT4hQbwmgk2Xg6EmEoL0ANpMFHYy0AN5Isg2N",
        knownLocation: "Kakkanad InfoPark, Kochi",
        vehicle: "White Tata Nexon EV (KL 07 CD 8820)",
        notes: "Former undersea telecom engineering contractor with root optical routing schematics."
      }
    ],
    merkleBlocks: [
      {
        blockIndex: 1,
        timestamp: "2026-08-15 05:00:00 IST",
        actor: "SP Ananya Deshmukh, IPS",
        action: "GENESIS // Case DL-9042 Intake",
        previousHash: "0000000000000000000000000000000000000000000000000000000000000000",
        blockHash: "7f83b165284bca019842bf901284910284ab91a4f8d2e68493019bcfe2010884",
        evidenceId: "EV-9042-001",
        signature: "ECDSA-secp256k1: init_sig_crimson_cipher",
        status: "CRYPTOGRAPHICALLY_VERIFIED" as const
      }
    ],
    constitutionalItems: [
      {
        id: "CONST-9042-1",
        amendment: "SEC 69 IT ACT 2000",
        title: "Critical Information Infrastructure Interception Clearance",
        status: "COMPLIANT" as const,
        description: "Physical splice seized on national critical information infrastructure under emergency powers of Section 69, Information Technology Act.",
        evidenceId: "EV-9042-001",
        mitigation: "Authorized by Ministry of Home Affairs Clearance #MHA-2026-TC-110."
      }
    ],
    debateTurns: [
      {
        id: "DB-9042-1",
        speaker: "PROSECUTION_AGENT" as const,
        speakerTitle: "NIA Special Prosecutor AI",
        argument: "The FPGA firmware cryptographic signature matches the private developer key found on Arjun Nair's confiscated workstation in Kochi.",
        citationHash: "7f83b16...84",
        timestamp: "06:10:00",
        confidenceScore: 94.8,
        statusBadge: "HARDWARE LINK CONFIRMED"
      }
    ],
    customGraphNodes: [],
    customGraphEdges: [],
    legalAnnotations: []
  },
  {
    id: "case-7130",
    caseId: "CASE-MH-7130",
    codeName: "PROJECT PHANTOM VAULT",
    status: "COLD_CASE" as const,
    incidentDate: "2026-07-02 01:10 IST",
    incidentLocation: "Zaveri Bazaar, South Mumbai",
    leadInvestigator: "Senior PI Hemant Patil (Mumbai Crime Branch Unit 2)",
    jurisdiction: "MUMBAI POLICE CRIME BRANCH // ORGANIZED HEIST SPECIAL SQUAD",
    courtReadinessScore: 74.0,
    currentMerkleRoot: "c901284fa019284bcfe20108849bca019284fa92019842bf901284910284ca91",
    description: "Thermal lance drill breach through 3-foot reinforced vault floor. ₹150 Crore uncut raw diamonds seized. Suspect interstate syndicate unidentified.",
    evidence: [
      {
        id: "EV-7130-001",
        tagNumber: "MH-POL-TAG-7102",
        title: "Thermite Slag & Magnesium Oxide Residue",
        type: "PHYSICAL" as const,
        status: "COURT_ADMISSIBLE" as const,
        hash: "c901284fa019284bcfe20108849bca019284fa92019842bf901284910284ca91",
        location: "Panchratna Vault Basement Floor",
        timestamp: "2026-07-02 02:30 IST",
        collector: "PI Hemant Patil",
        description: "Chemical composition analysis matches industrial thermite cutting rods from Kalina CFSL report.",
        tags: ["PHYSICAL", "THERMITE", "CHEMICAL ANALYSIS", "CFSL"],
        confidenceScore: 98.2
      }
    ],
    timeline: [
      {
        id: "TL-7130-001",
        timestamp: "01:08:12 IST",
        isoTime: "2026-07-02T01:08:12Z",
        title: "Seismic Vibration Sensor Tripped",
        type: "DIGITAL" as const,
        source: "Vault Security Alarm Gateway",
        hash: "3184920...aa",
        driftMs: 0,
        verified: true,
        location: "Zaveri Bazaar Vault Room",
        description: "Seismic pulse detected drill penetration from storm drain conduit below Opera House."
      }
    ],
    suspects: [
      {
        id: "SUSPECT-7130-1",
        name: "Unknown 'D-Syndicate' Operatives",
        alias: "Subterranean Crew",
        role: "Demolition & Safe Cracking Team",
        threatLevel: "CRITICAL" as const,
        gaitMatchConfidence: 45.0,
        alibiStatus: "VERIFYING" as const,
        avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAWm_8Wp6wKa2LklynZ9PrwvGay1qEN8Mg_a9cuJuBZuNR-Z5psCoHuv4HQ9Py_8bzi4Xcbdve1OznMpuKxQx91UHmvtgyS4z-iNOIeVXKHXbx5qT0nofBeCdcS23lC8cf9kAucDEkHWwmEzKwHJZVe6VUnYok37qEuE5WJ_vR6Jhw1tc1OZAe74cwokvFGmwtu8B-POAGyuR9liu-BZZO7gbrIKlF4uRirQw1vNUKnbcON5CowIqLe",
        knownLocation: "Unknown Sub-drainage Grid",
        vehicle: "Drainage Utility Van",
        notes: "Infiltrated via British-era South Mumbai storm drainage trunk line."
      }
    ],
    merkleBlocks: [
      {
        blockIndex: 1,
        timestamp: "2026-07-02 03:00:00 IST",
        actor: "PI Hemant Patil",
        action: "GENESIS // Case MH-7130 Intake",
        previousHash: "0000000000000000000000000000000000000000000000000000000000000000",
        blockHash: "c901284fa019284bcfe20108849bca019284fa92019842bf901284910284ca91",
        evidenceId: "EV-7130-001",
        signature: "ECDSA-secp256k1: sig_phantom_vault",
        status: "CRYPTOGRAPHICALLY_VERIFIED" as const
      }
    ],
    constitutionalItems: [
      {
        id: "CONST-7130-1",
        amendment: "CRPC SEC 100 / BNSS 105",
        title: "Commercial Safe Deposit Emergency Search & Panch Witness",
        status: "COMPLIANT" as const,
        description: "Seizure of drill fragments and slag authorized under emergency breach warrant with dual Panch witnesses.",
        evidenceId: "EV-7130-001",
        mitigation: "Sessions Court Emergency Search Warrant #2026-MUM-881."
      }
    ],
    debateTurns: [
      {
        id: "DB-7130-1",
        speaker: "PROSECUTION_AGENT" as const,
        speakerTitle: "Cold Case Inquest AI",
        argument: "Thermite ignition method matches chemical signature of two prior unsolved depository breaches in Surat and Ahmedabad.",
        citationHash: "c901284...91",
        timestamp: "04:00:00",
        confidenceScore: 82.0,
        statusBadge: "MODUS OPERANDI MATCH"
      }
    ],
    customGraphNodes: [],
    customGraphEdges: [],
    legalAnnotations: []
  }
];
