import type { EvidenceItem, TimelineEvent, Suspect, MerkleDAGBlock, ConstitutionalAuditItem, DebateTurn } from '../types/forensic';

export const CASE_METADATA = {
  caseId: "CASE-8821",
  codeName: "OPERATION BROKEN LEDGER",
  jurisdiction: "NYPD MAJOR CASE SQUAD // CYBER & FORENSIC DIVISION",
  incidentLocation: "Manhattan Financial District // 48 Wall St Vault Sub-Level 3",
  leadInvestigator: "Det. Insp. Marcus Cross (Badge #4902)",
  currentMerkleRoot: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  status: "ACTIVE // SMT SOLVER VERIFIED",
  createdDate: "2026-08-19T21:30:00Z",
  totalEvidenceCount: 18,
  courtReadinessScore: 98.4,
};

export const MOCK_SUSPECTS: Suspect[] = [
  {
    id: "SUSPECT-001",
    name: "Marcus \"Cipher\" Vance",
    alias: "The Keymaster",
    role: "Primary Suspect // Ex-Security Architect",
    threatLevel: "CRITICAL",
    gaitMatchConfidence: 94.2,
    alibiStatus: "BUSTED_SMT",
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuArAMytL9bgRtmaP7qDwx32pPsXfrClLVi1xZm0LYdL5qptJFkUZy5gelhJmG-w0616Qtqmp0hPk9WWGpBmZ2zsrnDkReeHmyxlUI-CE6X81kmcZRbbXihEEv1T2RxccQZnngY1ISDuvx_86D_0_Z6Ym9NxU2V9UI1pAKZ2rbrAx8qtmNPjJk0oxe_p0wUP0SNghTXyqH8g0ZcDhHyIT4hQbwmgk2Xg6EmEoL0ANpMFHYy0AN5Isg2N",
    knownLocation: "Astoria, Queens // Last ping 23:42:10",
    vehicle: "2023 Black Audi S5 (Plate: NY-7X992)",
    notes: "Alibi claimed diner attendance at 23:42. Z3 SMT solver proved physical impossibility to reach Manhattan vault by 23:55:00."
  },
  {
    id: "SUSPECT-002",
    name: "Elena Rostova",
    alias: "Proxy-9",
    role: "Co-Conspirator // Hardware Mule",
    threatLevel: "HIGH",
    gaitMatchConfidence: 61.8,
    alibiStatus: "CONTRADICTED",
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAWm_8Wp6wKa2LklynZ9PrwvGay1qEN8Mg_a9cuJuBZuNR-Z5psCoHuv4HQ9Py_8bzi4Xcbdve1OznMpuKxQx91UHmvtgyS4z-iNOIeVXKHXbx5qT0nofBeCdcS23lC8cf9kAucDEkHWwmEzKwHJZVe6VUnYok37qEuE5WJ_vR6Jhw1tc1OZAe74cwokvFGmwtu8B-POAGyuR9liu-BZZO7gbrIKlF4uRirQw1vNUKnbcON5CowIqLe",
    knownLocation: "Long Island City Warehouse",
    vehicle: "Unknown Rideshare",
    notes: "Provided specialized BadUSB keylogger device. Bluetooth MAC address found in alleyway packet dump."
  }
];

export const MOCK_EVIDENCE: EvidenceItem[] = [
  {
    id: "EV-8821-001",
    tagNumber: "NYPD-TAG-99401",
    title: "Sig Sauer P320 9mm Semi-Automatic",
    type: "BALLISTICS",
    status: "COURT_ADMISSIBLE",
    hash: "a4f8d2e68493019bcfe20108849bca019284fa92019842bf901284910284ab91",
    location: "Alleyway Dumpster // 42 Wall St",
    timestamp: "2026-08-20 01:14:22 EST",
    collector: "Officer D. Miller (Badge #8831)",
    description: "Fired 9mm casing recovered behind HVAC unit. Microscopic rifling marks 100% match test-fire casing recovered from suspect apartment.",
    pinX: 24,
    pinY: 38,
    tags: ["BALLISTICS", "STRIATION MATCH", "RECOVERED WEAPON"],
    confidenceScore: 99.8,
    dualSignatures: {
      officer: "D. Miller",
      custodian: "V. Sterling (Vault Keeper)",
      timestamp: "2026-08-20 02:00:15 EST"
    }
  },
  {
    id: "EV-8821-002",
    tagNumber: "NYPD-TAG-99402",
    title: "Rubber Ducky Custom Hardware Keylogger",
    type: "DIGITAL",
    status: "COURT_ADMISSIBLE",
    hash: "7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
    location: "Server Rack B-04 // Sub-Level 3",
    timestamp: "2026-08-20 00:45:10 EST",
    collector: "Forensic Analyst K. Singh (Cert #402)",
    description: "Injected 42,000 keystrokes in 1.4 seconds bypassing MFA biometric lock. Extracted RAM firmware flash matches suspect's GitHub private repository fork.",
    pinX: 52,
    pinY: 20,
    tags: ["HARDWARE INTRUSION", "MEMORY DUMP", "FIRMWARE MATCH"],
    confidenceScore: 97.4
  },
  {
    id: "EV-8821-003",
    tagNumber: "NYPD-TAG-99403",
    title: "Biological Epithelial DNA Swab",
    type: "BIOMETRIC",
    status: "COURT_ADMISSIBLE",
    hash: "3b927e1084fae902bc910284acba891029482019842bf901284910284ab91402",
    location: "Vault Keypad Button #7",
    timestamp: "2026-08-20 02:10:00 EST",
    collector: "Crime Scene Tech S. Gomez",
    description: "16-locus STR profile match against CODIS state database. Random match probability: 1 in 4.8 billion.",
    pinX: 74,
    pinY: 45,
    tags: ["DNA STR", "CODIS HIT", "KEYPAD SWAB"],
    confidenceScore: 99.9
  },
  {
    id: "EV-8821-004",
    tagNumber: "NYPD-TAG-99404",
    title: "CCTV Surveillance Feed (Alleyway Cam #04)",
    type: "DIGITAL",
    status: "COURT_ADMISSIBLE",
    hash: "c901284fa92019842bf901284910284ab91a4f8d2e68493019bcfe20108849bca",
    location: "Pine St & Nassau St Intersection",
    timestamp: "2026-08-19 23:55:00 EST",
    collector: "Det. Insp. Marcus Cross",
    description: "Captures masked subject fleeing alleyway with distinctive left-limp gait posture matching Marcus Vance's knee reconstruction telemetry.",
    pinX: 35,
    pinY: 70,
    tags: ["CCTV", "GAIT MATCH 94.2%", "SMT VIOLATION"],
    alibiViolation: true,
    confidenceScore: 94.2,
    imageSrc: "https://lh3.googleusercontent.com/aida-public/AB6AXuAsEiwQ4KEPEZC6gMqgNes7z-ldVYvNp3f44lME12ILqnL_-MccGWf7s4alcs9OV_r6PnFWvLX21E9GCXkljXC2ZuojLt1t1XKWfSSnVzmM1vnxwF2gQEgnbiQGl4Gw2e0btKLbrQ-g-8BQVh_9D_n05vdvad7sT_Ukuszf6taaBh9ixdt_CxPALNAO4LdBjU81tB8226_x5PyrYCYJtWQ_bKPMAuLbj411tgmqgh1L-9wGsibExZm5"
  }
];

export const MOCK_TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: "TL-001",
    timestamp: "23:15:00 EST",
    isoTime: "2026-08-19T23:15:00",
    title: "Perimeter Security Heartbeat Drop",
    type: "DIGITAL",
    source: "Syslog (Firewall-01)",
    hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    driftMs: 0,
    verified: true,
    location: "Wall St Vault Gateway",
    description: "Optical fiber line severed at manhole #42. Failover link failed to engage due to spoofed ARP table."
  },
  {
    id: "TL-002",
    timestamp: "23:42:10 EST",
    isoTime: "2026-08-19T23:42:10",
    title: "Alleged Alibi Check-in (Queens Diner)",
    type: "TESTIMONIAL",
    source: "Suspect Sworn Statement & Pos Transaction",
    hash: "98234fa901284910284ab91a4f8d2e68493019bcfe20108849bca019284fa920",
    driftMs: 14,
    verified: false,
    alibiViolation: {
      contradictionWith: "CCTV Alleyway Cam #04 at 23:55:00",
      distanceMiles: 14.8,
      deltaMinutes: 12.8,
      requiredSpeedMph: 69.4,
      physicsSolver: "SMT-Z3: SPEED_LIMIT_EXCEEDED (Max Grid Speed: 28 mph -> Impossible)"
    },
    location: "Silver Spoon Diner // Astoria, Queens",
    description: "Suspect card swiped for coffee. POS terminal time synchronized via NTP. Distance to Wall St: 14.8 miles."
  },
  {
    id: "TL-003",
    timestamp: "23:55:00 EST",
    isoTime: "2026-08-19T23:55:00",
    title: "Vault Door Physical Breach & Alleyway Exit",
    type: "BIOMETRIC",
    source: "CCTV Cam #04 + Biometric Keypad Swab",
    hash: "c901284fa92019842bf901284910284ab91a4f8d2e68493019bcfe20108849bca",
    driftMs: -2,
    verified: true,
    location: "48 Wall St Rear Alleyway",
    description: "Subject captured fleeing on CCTV with 94.2% gait signature match. Epithelial DNA left on keypad confirmed.",
    mediaUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAsEiwQ4KEPEZC6gMqgNes7z-ldVYvNp3f44lME12ILqnL_-MccGWf7s4alcs9OV_r6PnFWvLX21E9GCXkljXC2ZuojLt1t1XKWfSSnVzmM1vnxwF2gQEgnbiQGl4Gw2e0btKLbrQ-g-8BQVh_9D_n05vdvad7sT_Ukuszf6taaBh9ixdt_CxPALNAO4LdBjU81tB8226_x5PyrYCYJtWQ_bKPMAuLbj411tgmqgh1L-9wGsibExZm5"
  },
  {
    id: "TL-004",
    timestamp: "00:18:44 EST",
    isoTime: "2026-08-20T00:18:44",
    title: "Offshore Ledger Transfer Executed",
    type: "DIGITAL",
    source: "SWIFT Gateway Telemetry",
    hash: "4a82019842bf901284910284ab91a4f8d2e68493019bcfe20108849bca019284",
    driftMs: 0,
    verified: true,
    location: "Zurich Hosting Node 14",
    description: "$42.5M USDT smart contract drained to unhosted wallet 0x71C...9B1. PGP signature matches suspect's private key."
  }
];

export const MOCK_MERKLE_BLOCKS: MerkleDAGBlock[] = [
  {
    blockIndex: 1,
    timestamp: "2026-08-20 01:20:00 EST",
    actor: "Officer D. Miller (Badge #8831)",
    action: "PHYSICAL_INGESTION // Weapon & Casings",
    previousHash: "0000000000000000000000000000000000000000000000000000000000000000",
    blockHash: "a4f8d2e68493019bcfe20108849bca019284fa92019842bf901284910284ab91",
    evidenceId: "EV-8821-001",
    signature: "ECDSA-secp256k1: 3045022100a9f...44b2",
    status: "CRYPTOGRAPHICALLY_VERIFIED"
  },
  {
    blockIndex: 2,
    timestamp: "2026-08-20 01:45:00 EST",
    actor: "Forensic Analyst K. Singh (Cert #402)",
    action: "DIGITAL_MEMORY_DUMP // Rubber Ducky",
    previousHash: "a4f8d2e68493019bcfe20108849bca019284fa92019842bf901284910284ab91",
    blockHash: "7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
    evidenceId: "EV-8821-002",
    signature: "ECDSA-secp256k1: 304402203e8...11a9",
    status: "CRYPTOGRAPHICALLY_VERIFIED"
  },
  {
    blockIndex: 3,
    timestamp: "2026-08-20 02:25:00 EST",
    actor: "Crime Scene Tech S. Gomez",
    action: "CODIS_STR_EXTRACTION // Vault Keypad Swab",
    previousHash: "7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
    blockHash: "3b927e1084fae902bc910284acba891029482019842bf901284910284ab91402",
    evidenceId: "EV-8821-003",
    signature: "ECDSA-secp256k1: 3046022100fb...9901",
    status: "CRYPTOGRAPHICALLY_VERIFIED"
  },
  {
    blockIndex: 4,
    timestamp: "2026-08-20 03:00:00 EST",
    actor: "Z3 SMT Verification Engine",
    action: "ALIBI_CONTRADICTION_PROOF // Space-Time Bound Proof",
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
    amendment: "4TH AMENDMENT",
    title: "Server Room Physical Search & Seizure",
    status: "COMPLIANT",
    description: "Emergency Exigent Circumstances invocation at 00:30 validated by Magistrate Judge R. Chen (Warrant #2026-CR-901 granted at 02:00 retroactive to scene preservation).",
    warrantRef: "2026-CR-901",
    evidenceId: "EV-8821-002",
    mitigation: "Strict bitstream image verified against original physical SSD prior to powering down."
  },
  {
    id: "CONST-002",
    amendment: "5TH AMENDMENT",
    title: "Miranda Rights & Preliminary Statements",
    status: "COMPLIANT",
    description: "Audio statement recorded with clear timestamped Miranda waiver signed via digital tablet prior to questioning.",
    evidenceId: "TL-002",
    mitigation: "Continuous audio timestamp recorded on tamper-proof Merkle ledger."
  },
  {
    id: "CONST-003",
    amendment: "FRUIT_OF_POISONOUS_TREE",
    title: "CCTV Public Feed Privacy Check",
    status: "COMPLIANT",
    description: "Pine & Nassau camera feed is municipal public-right-of-way. No reasonable expectation of privacy under Carpenter v. United States doctrine.",
    evidenceId: "EV-8821-004",
    mitigation: "Public space exemption confirmed by Legal Compliance Agent."
  }
];

export const MOCK_DEBATE_TURNS: DebateTurn[] = [
  {
    id: "DB-001",
    speaker: "PROSECUTION_AGENT",
    speakerTitle: "Crown Prosecution Intelligence AI",
    argument: "The defendant's presence at the crime scene is established beyond reasonable doubt: 94.2% biometric gait match corroborated by DNA STR match (1 in 4.8B) on Keypad #7. The claimed Queens alibi is mathematically impossible under Z3 SMT speed limit constraints.",
    citationHash: "a4f8d2e...91",
    timestamp: "10:00:12",
    confidenceScore: 98.6,
    statusBadge: "PRIMA FACIE ESTABLISHED"
  },
  {
    id: "DB-002",
    speaker: "DEFENSE_AGENT",
    speakerTitle: "Adversarial Defense Counsel AI",
    argument: "Objection to CCTV gait certainty: footage was recorded in low-light rain conditions with 15fps shutter speed, introducing potential joint estimation jitter. Keypad DNA swab is touch epithelial and could represent secondary transfer from previous authorized visits.",
    citationHash: "3b927e1...02",
    timestamp: "10:01:45",
    confidenceScore: 78.2,
    statusBadge: "CHALLENGE RAISED"
  },
  {
    id: "DB-003",
    speaker: "CONSTITUTIONAL_AUDITOR",
    speakerTitle: "Judicial Admissibility Compliance Auditor",
    argument: "Audited chain of custody block #1 through #4. All hashes match raw bitstream SHA-256 with dual custodian sign-off. Warrant #2026-CR-901 covers exigent hardware dump. Evidence meets strict Daubert standard for scientific reliability.",
    citationHash: "e3b0c44...55",
    timestamp: "10:03:10",
    confidenceScore: 99.4,
    statusBadge: "DAUBERT STANDARD SATISFIED"
  },
  {
    id: "DB-004",
    speaker: "JUDGE_SYNTHESIZER",
    speakerTitle: "Presiding Magistrate Synthesizer",
    argument: "Finding: Defense transfer hypothesis is refuted by SMT physics proof of Impossible Alibi in conjunction with zero-drift Merkle timestamping. Case 8821 evidence package is formally approved for Grand Jury indictment.",
    citationHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    timestamp: "10:04:00",
    confidenceScore: 98.9,
    statusBadge: "AFFIDAVIT APPROVED FOR TRIAL"
  }
];export const INITIAL_CASES = [
  {
    id: "case-8821",
    caseId: "CASE-8821",
    codeName: "OPERATION BROKEN LEDGER",
    status: "ACTIVE_RECONSTRUCTION" as const,
    incidentDate: "2026-08-19 23:55 EST",
    incidentLocation: "Manhattan Financial District // 48 Wall St Vault Sub-Level 3",
    leadInvestigator: "Det. Insp. Marcus Cross (Badge #4902)",
    jurisdiction: "NYPD MAJOR CASE SQUAD // CYBER & FORENSIC DIVISION",
    courtReadinessScore: 98.4,
    currentMerkleRoot: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    description: "Multi-million dollar encrypted bond reserve breach. Keypad DNA, gait re-identification, and SMT Z3 alibi violation proof against suspect Marcus Vance.",
    evidence: MOCK_EVIDENCE,
    timeline: MOCK_TIMELINE_EVENTS,
    suspects: MOCK_SUSPECTS,
    merkleBlocks: MOCK_MERKLE_BLOCKS,
    constitutionalItems: MOCK_CONSTITUTIONAL_AUDIT,
    debateTurns: MOCK_DEBATE_TURNS
  },
  {
    id: "case-9042",
    caseId: "CASE-9042",
    codeName: "OPERATION CRIMSON CIPHER",
    status: "UNDER_REVIEW" as const,
    incidentDate: "2026-08-15 03:20 EST",
    incidentLocation: "Brooklyn Navy Yard // Submarine Fiber Terminal 7",
    leadInvestigator: "Special Agent Dana Scully",
    jurisdiction: "FEDERAL FORENSIC TASK FORCE // NY FIELD OFFICE",
    courtReadinessScore: 89.2,
    currentMerkleRoot: "7f83b165284bca019842bf901284910284ab91a4f8d2e68493019bcfe2010884",
    description: "Clandestine optical fiber tap on transatlantic banking backhaul. Fiber splitter physical artifact, laser spectrum logs, and encrypted firmware recovered.",
    evidence: [
      {
        id: "EV-9042-001",
        tagNumber: "FED-TAG-4019",
        title: "Micro-Bending Optical Splice Coupler",
        type: "PHYSICAL" as const,
        status: "COURT_ADMISSIBLE" as const,
        hash: "7f83b165284bca019842bf901284910284ab91a4f8d2e68493019bcfe2010884",
        location: "Terminal 7 Manhole #4B",
        timestamp: "2026-08-15 04:12 EST",
        collector: "SA Dana Scully",
        description: "Precision micro-coupler attached directly to core glass fiber ribbon without cladding rupture.",
        tags: ["PHYSICAL", "OPTICAL TAP", "HARDWARE"],
        confidenceScore: 99.1
      },
      {
        id: "EV-9042-002",
        tagNumber: "FED-TAG-4020",
        title: "Embedded FPGA Signal Interceptor",
        type: "DIGITAL" as const,
        status: "LAB_ANALYSIS" as const,
        hash: "3b927e1f480291ba48c019284fa92019842bf901284910284ab91a4f8d2e6849",
        location: "Conduit Junction Box 12",
        timestamp: "2026-08-15 04:30 EST",
        collector: "Cyber Tech Vance",
        description: "Xilinx UltraScale FPGA board with custom bitstream configured for DWDM packet demodulation.",
        tags: ["DIGITAL", "FPGA", "BITSTREAM"],
        confidenceScore: 96.5
      }
    ],
    timeline: [
      {
        id: "TL-9042-001",
        timestamp: "03:14:00 EST",
        isoTime: "2026-08-15T03:14:00Z",
        title: "Optical Power Level Drop (-1.8 dBm)",
        type: "DIGITAL" as const,
        source: "NOC Telemetry Server",
        hash: "847291a...02",
        driftMs: 0,
        verified: true,
        location: "Brooklyn Fiber Hub",
        description: "Automated alert triggered when line loss exceeded 0.5 dBm threshold."
      },
      {
        id: "TL-9042-002",
        timestamp: "03:22:45 EST",
        isoTime: "2026-08-15T03:22:45Z",
        title: "Motion Detection at Manhole 4B",
        type: "BIOMETRIC" as const,
        source: "Perimeter IR Sensor",
        hash: "492810c...99",
        driftMs: 12,
        verified: true,
        location: "Navy Yard Gate 3",
        description: "Thermal silhouette observed entering restricted underground conduit."
      }
    ],
    suspects: [
      {
        id: "SUSPECT-9042-1",
        name: "Viktor 'Ghost' Chen",
        alias: "Photon",
        role: "Telecommunications Specialist",
        threatLevel: "HIGH" as const,
        gaitMatchConfidence: 87.4,
        alibiStatus: "CONTRADICTED" as const,
        avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuArAMytL9bgRtmaP7qDwx32pPsXfrClLVi1xZm0LYdL5qptJFkUZy5gelhJmG-w0616Qtqmp0hPk9WWGpBmZ2zsrnDkReeHmyxlUI-CE6X81kmcZRbbXihEEv1T2RxccQZnngY1ISDuvx_86D_0_Z6Ym9NxU2V9UI1pAKZ2rbrAx8qtmNPjJk0oxe_p0wUP0SNghTXyqH8g0ZcDhHyIT4hQbwmgk2Xg6EmEoL0ANpMFHYy0AN5Isg2N",
        knownLocation: "DUMBO, Brooklyn",
        vehicle: "White Ford Transit Van",
        notes: "Former telecom contractor with root fiber access schematics."
      }
    ],
    merkleBlocks: [
      {
        blockIndex: 1,
        timestamp: "2026-08-15 05:00:00 EST",
        actor: "SA Dana Scully",
        action: "GENESIS // Case 9042 Ingestion",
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
        amendment: "4TH AMENDMENT" as const,
        title: "Federal Title III Wiretap Suppression Check",
        status: "COMPLIANT" as const,
        description: "Physical splice seized on common-carrier infrastructure under emergency national defense authority.",
        evidenceId: "EV-9042-001",
        mitigation: "Authorized by FISA Court Warrant #2026-TC-110."
      }
    ],
    debateTurns: [
      {
        id: "DB-9042-1",
        speaker: "PROSECUTION_AGENT" as const,
        speakerTitle: "Federal Prosecutor AI",
        argument: "The FPGA firmware cryptographic signature matches the private developer key found on Viktor Chen's laptop.",
        citationHash: "7f83b16...84",
        timestamp: "06:10:00",
        confidenceScore: 94.8,
        statusBadge: "HARDWARE LINK CONFIRMED"
      }
    ]
  },
  {
    id: "case-7130",
    caseId: "CASE-7130",
    codeName: "PROJECT PHANTOM VAULT",
    status: "COLD_CASE" as const,
    incidentDate: "2026-07-02 01:10 EST",
    incidentLocation: "Midtown Diamond District // 47th St Safe Deposit Vault",
    leadInvestigator: "Det. Raymond Holt",
    jurisdiction: "NYPD JEWELRY & HEIST SPECIAL SQUAD",
    courtReadinessScore: 74.0,
    currentMerkleRoot: "c901284fa019284bcfe20108849bca019284fa92019842bf901284910284ca91",
    description: "Thermal lance drill breach through 3-foot reinforced vault floor. Uncut raw diamonds seized ($18M). Suspect syndicate unidentified.",
    evidence: [
      {
        id: "EV-7130-001",
        tagNumber: "NYPD-TAG-7102",
        title: "Thermite Slag & Magnesium Oxide Residue",
        type: "PHYSICAL" as const,
        status: "COURT_ADMISSIBLE" as const,
        hash: "c901284fa019284bcfe20108849bca019284fa92019842bf901284910284ca91",
        location: "Vault Basement Floor",
        timestamp: "2026-07-02 02:30 EST",
        collector: "Det. R. Holt",
        description: "Chemical composition matches industrial demolition rods.",
        tags: ["PHYSICAL", "THERMITE", "CHEMICAL ANALYSIS"],
        confidenceScore: 98.2
      }
    ],
    timeline: [
      {
        id: "TL-7130-001",
        timestamp: "01:08:12 EST",
        isoTime: "2026-07-02T01:08:12Z",
        title: "Seismic Vibration Sensor Tripped",
        type: "DIGITAL" as const,
        source: "Vault Alarm Gateway",
        hash: "3184920...aa",
        driftMs: 0,
        verified: true,
        location: "47th St Vault Room",
        description: "Seismic pulse detected drill penetration from sewer conduit below."
      }
    ],
    suspects: [
      {
        id: "SUSPECT-7130-1",
        name: "Unknown 'Spectre' Crew",
        alias: "Subterranean Syndicate",
        role: "Demolition & Safe Cracking Team",
        threatLevel: "CRITICAL" as const,
        gaitMatchConfidence: 45.0,
        alibiStatus: "VERIFYING" as const,
        avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAWm_8Wp6wKa2LklynZ9PrwvGay1qEN8Mg_a9cuJuBZuNR-Z5psCoHuv4HQ9Py_8bzi4Xcbdve1OznMpuKxQx91UHmvtgyS4z-iNOIeVXKHXbx5qT0nofBeCdcS23lC8cf9kAucDEkHWwmEzKwHJZVe6VUnYok37qEuE5WJ_vR6Jhw1tc1OZAe74cwokvFGmwtu8B-POAGyuR9liu-BZZO7gbrIKlF4uRirQw1vNUKnbcON5CowIqLe",
        knownLocation: "Unknown Sub-level Grid",
        vehicle: "Sewer Maintenance Bogie",
        notes: "Entered via storm drainage trunk line."
      }
    ],
    merkleBlocks: [
      {
        blockIndex: 1,
        timestamp: "2026-07-02 03:00:00 EST",
        actor: "Det. R. Holt",
        action: "GENESIS // Case 7130 Intake",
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
        amendment: "4TH AMENDMENT" as const,
        title: "Commercial Safe Deposit Emergency Warrant",
        status: "COMPLIANT" as const,
        description: "Seizure of drill fragments authorized under emergency breach warrant.",
        evidenceId: "EV-7130-001",
        mitigation: "Warrant #2026-NW-881."
      }
    ],
    debateTurns: [
      {
        id: "DB-7130-1",
        speaker: "PROSECUTION_AGENT" as const,
        speakerTitle: "Cold Case Inquest AI",
        argument: "Thermite ignition method matches three prior un-solved European depository breaches.",
        citationHash: "c901284...91",
        timestamp: "04:00:00",
        confidenceScore: 82.0,
        statusBadge: "MODUS OPERANDI MATCH"
      }
    ]
  }
];
