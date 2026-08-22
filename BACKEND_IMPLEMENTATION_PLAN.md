# Project CHRONOS: Comprehensive Backend Implementation Plan
> **CHRONOS**: **C**hronological **H**eterogeneous **R**econstruction, **O**bject-oriented **N**etwork **O**rchestration & **S**ynthesis System  
> *End-to-End Architectural Blueprint, Component Milestones, Algorithmic Specifications, and Phase-by-Phase Task Breakdown*

---

## 📑 Table of Contents
1. [Backend Architectural Overview & Engineering Principles](#1-backend-architectural-overview--engineering-principles)
2. [Target Codebase Directory Structure](#2-target-codebase-directory-structure)
3. [Phase 1: Environment Setup, Core Schemas & Pure OOP Domain Hierarchy](#3-phase-1-environment-setup-core-schemas--pure-oop-domain-hierarchy)
4. [Phase 2: Custom Data Structures & Algorithms Engine (From Scratch)](#4-phase-2-custom-data-structures--algorithms-engine-from-scratch)
5. [Phase 3: Cryptographic Vault, File Ingestion & Merkle Chain of Custody](#5-phase-3-cryptographic-vault-file-ingestion--merkle-chain-of-custody)
6. [Phase 4: Computer Vision, Temporal Video Forensics & Biometric Gait Analysis](#6-phase-4-computer-vision-temporal-video-forensics--biometric-gait-analysis)
7. [Phase 5: Asynchronous Worker Pool & Master Investigation Orchestrator](#7-phase-5-asynchronous-worker-pool--master-investigation-orchestrator)
8. [Phase 6: Neuro-Symbolic AI, GraphRAG, SMT Solver & Causal Action Sequencer](#8-phase-6-neuro-symbolic-ai-graphrag-smt-solver--causal-action-sequencer)
9. [Phase 7: Court-Admissible PDF/A Dossier Generator & FastAPI REST/WSS Endpoints](#9-phase-7-court-admissible-pdfa-dossier-generator--fastapi-restwss-endpoints)
10. [Phase 8: Forensic Simulation, Daubert Test Harness & Red-Team Stress Testing](#10-phase-8-forensic-simulation-daubert-test-harness--red-team-stress-testing)
11. [Cross-Phase Dependency Graph & Milestones](#11-cross-phase-dependency-graph--milestones)
12. [Verification, Quality Assurance & Definition of Done (DoD)](#12-verification-quality-assurance--definition-of-done-dod)

---

## 1. Backend Architectural Overview & Engineering Principles

The CHRONOS backend is designed to operate as a **courtroom-admissible, high-throughput, neuro-symbolic forensic intelligence engine**. To satisfy **ISO/IEC 27037**, **NIST SP 800-86**, and **Daubert Legal Admissibility Standards**, the backend enforces six core engineering principles:

```
+--------------------------------------------------------------------------------------------------+
|                            CHRONOS BACKEND ENGINEERING PILLARS                                   |
+--------------------------------------------------------------------------------------------------+
| 1. ZERO BLACK-BOX DSA          : All core algorithms (Heaps, Graphs, Trees, DSU) are written    |
|                                  from scratch in pure Python with mathematical rigor.            |
| 2. PURE OOP DOMAIN MODELING    : Polymorphic hierarchy separates physical, biological, and       |
|                                  digital evidence with strict state-pattern lifecycle rules.     |
| 3. ASYNCHRONOUS DECOUPLING     : Heavy CV keyframing and 3D pose jobs are offloaded to background|
|                                  workers; REST API responds in < 25ms.                           |
| 4. DETERMINISTIC VERIFICATION  : LLMs never do math or relational tracking; Z3 SMT solvers and  |
|                                  Hetero-Temporal Graphs enforce hard physics & factual bounds.   |
| 5. IMMUTABLE CRYPTOGRAPHY      : SHA-256 bitstream fingerprints, Merkle-DAG ledgers, and ECDSA  |
|                                  signatures guarantee tamper detection across 500,000+ items.   |
| 6. HARD CITATION GUARDRAILS    : Zero AI hallucinations permitted; every claim must cite a valid |
|                                  SHA-256 hash and byte offset in the sealed vault.               |
+--------------------------------------------------------------------------------------------------+
```

---

## 2. Target Codebase Directory Structure

```text
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                             # FastAPI application entrypoint & lifecycle manager
│   ├── config.py                           # App configuration, environment variables, security keys
│   │
│   ├── domain/                             # Pure OOP Models (Entities, Enums, Value Objects)
│   │   ├── __init__.py
│   │   ├── base_evidence.py                # Abstract Base Evidence class (Template Method pattern)
│   │   ├── physical_evidence.py            # Weapons, Narcotics, Documents, Ballistics models
│   │   ├── biological_evidence.py          # DNA Swabs, STR Profiles, Blood/Saliva, Cold-Chain logs
│   │   ├── digital_evidence.py             # CCTV, Mobile Dumps, System Logs, Call Detail Records
│   │   ├── case.py                         # Case entity, Sworn Roles, Status states
│   │   └── chain_of_custody.py             # Custody transfer records & State Machine pattern
│   │
│   ├── dsa/                                # Custom Data Structures & Algorithms (From Scratch)
│   │   ├── __init__.py
│   │   ├── min_heap.py                     # Binary Min-Heap & K-Way Multi-Stream Timeline Merger
│   │   ├── temporal_graph.py               # Heterogeneous Temporal Graph (HT-FG) & BFS/Dijkstra
│   │   ├── merkle_dag.py                   # Cryptographic Merkle Tree, Hash Ledger & Audit Proofs
│   │   ├── trie.py                         # Prefix Search Tree for Serial Numbers & Threat IOCs
│   │   └── dsu.py                          # Disjoint Set Union (Union-Find) for Alias & Identity Clustering
│   │
│   ├── security/                           # Cryptography, Vault & Immutability Engine
│   │   ├── __init__.py
│   │   ├── hasher.py                       # SHA-256 / SHA-3 bitstream stream hashing
│   │   ├── vault.py                        # AES-256-GCM encrypted file storage & WORM object locking
│   │   ├── signer.py                       # ECDSA asymmetric digital signatures & key management
│   │   └── auth.py                         # JWT token creation, decoding & RBAC permission gates
│   │
│   ├── cv_biometrics/                      # Computer Vision, Video Forensics & Biometrics
│   │   ├── __init__.py
│   │   ├── keyframe_extractor.py           # Uniform (1 FPS) & Scene-Change video keyframe sampler
│   │   ├── object_detector.py              # YOLOv11 inference (Vehicles, Weapons, Persons, Colors)
│   │   ├── clip_embedder.py                # OpenCLIP / ViT vision-language text-to-frame embedder
│   │   ├── video_forensic_engine.py        # Natural language CCTV video grounding & timestamp search
│   │   └── gait_analysis_engine.py         # 3D Skeletal Pose Estimator & GaitSet kinematic re-identifier
│   │
│   ├── orchestration/                      # Master Workflow & Asynchronous Worker Pool
│   │   ├── __init__.py
│   │   ├── master_orchestrator.py          # Case execution state machine & pipeline coordinator
│   │   ├── task_router.py                  # Dynamic task dispatcher for AI and forensic workers
│   │   ├── async_worker_pool.py            # Decoupled async worker queue for heavy CV & 3D pose compute
│   │   └── event_bus.py                    # Asynchronous Pub/Sub & WebSocket live event broadcaster
│   │
│   ├── ai/                                 # Neuro-Symbolic AI, GraphRAG & Multi-Agent Loop
│   │   ├── __init__.py
│   │   ├── vector_store.py                 # ChromaDB / Qdrant dense vector store manager
│   │   ├── graph_rag.py                    # GraphRAG subgraph triple extractor & prompt injector
│   │   ├── smt_physics_solver.py           # Z3 Theorem Prover speed/distance/time deterministic solver
│   │   ├── causal_action_sequencer.py      # Reconstructs step-by-step crime trajectory & fills blind spots
│   │   ├── citation_guardrail.py           # Post-generation SHA-256 hash & line offset interceptor
│   │   └── agents/                         # Specialized adversarial investigation agents
│   │       ├── __init__.py
│   │       ├── prosecution_agent.py        # Accusation hypothesis builder
│   │       ├── defense_agent.py            # Skeptic & alibi contradiction hunter
│   │       ├── legal_compliance_agent.py   # 4th/5th Amendment, FRE 902 & statutory auditor
│   │       └── chief_judge_agent.py        # Consensus adjudicator & dossier synthesizer
│   │
│   ├── reports/                            # Courtroom Dossier Generation
│   │   ├── __init__.py
│   │   ├── dossier_builder.py              # OOP ReportBuilder for multi-exhibit case dossiers
│   │   └── pdf_generator.py                # Cryptographic PDF/A-1b generator with embedded ECDSA proofs
│   │
│   ├── api/                                # REST API Controllers & WebSocket Handlers
│   │   ├── __init__.py
│   │   ├── cases_router.py                 # Case creation, status updates, team assignment
│   │   ├── evidence_router.py              # Multi-modal evidence upload, hashing & metadata intake
│   │   ├── timeline_router.py              # Min-Heap sorted timeline endpoints
│   │   ├── graph_router.py                 # Hetero-Temporal Graph queries & visualization data
│   │   ├── video_router.py                 # Natural language CCTV video search & timestamp seeker
│   │   ├── biometrics_router.py            # Biometric gait matching & masked suspect search
│   │   ├── ai_router.py                    # AI Copilot queries, alibi verification & causal trajectory
│   │   ├── legal_router.py                 # Statutory admissibility audit & warrant checks
│   │   ├── dossier_router.py               # Dossier generation, ECDSA attestation & PDF/A download
│   │   └── sync_router.py                  # PWA offline chunked batch-upload & sync queue
│   │
│   └── database/                           # Persistence & ORM Layer
│       ├── __init__.py
│       ├── session.py                      # Async SQLAlchemy engine & session factory
│       ├── base.py                         # SQLAlchemy declarative base
│       └── models.py                       # Relational database tables for cases, evidence & custody
│
├── harness/                                # Forensic Simulation & Evaluation Harness
│   ├── __init__.py
│   ├── simulation_harness.py               # Automated end-to-end benchmark runner
│   ├── scenario_generator.py               # Synthetic crime scene dataset generator
│   ├── metrics_evaluator.py                # Accuracy, Recall, FAR, Grounding score evaluator
│   └── adversarial_redteam.py              # Clock drift, corrupted EXIF, & tainted warrant stress-tester
│
├── tests/                                  # Rigorous Test Suite
│   ├── conftest.py                         # Shared pytest fixtures & test database setup
│   ├── test_dsa/                           # Property-based & unit tests for custom DSA
│   │   ├── test_min_heap.py
│   │   ├── test_temporal_graph.py
│   │   ├── test_merkle_dag.py
│   │   ├── test_trie.py
│   │   └── test_dsu.py
│   ├── test_domain/                        # Tests for OOP models & state transitions
│   ├── test_security/                      # Tests for hashing, vault encryption & ECDSA signatures
│   ├── test_cv_biometrics/                 # Tests for video grounding & gait pose estimation
│   ├── test_ai/                            # Tests for SMT physics, GraphRAG & citation guardrails
│   └── test_api/                           # Integration tests for FastAPI endpoints
│
├── requirements.txt                        # Python dependencies
├── pyproject.toml                          # Project configuration & linter settings
├── Dockerfile                              # Backend container definition
└── docker-compose.yml                      # Full backend + DB + Redis orchestration
```

---

## 3. Phase 1: Environment Setup, Core Schemas & Pure OOP Domain Hierarchy

### 🎯 Objective
Establish the project workspace, virtual environment, and construct the pure Object-Oriented Domain Layer representing all physical, biological, and digital evidence types, cases, and custody lifecycles.

### 📋 Detailed Implementation Tasks
1. **Repository & Dependency Initialization (`requirements.txt`, `pyproject.toml`)**:
   - Configure Python 3.11 runtime dependencies: `fastapi`, `uvicorn[standard]`, `pydantic>=2.7`, `sqlalchemy[asyncio]>=2.0`, `aiosqlite`, `asyncpg`, `cryptography`, `pyjwt`, `z3-solver`, `opencv-python-headless`, `numpy`, `reportlab`, `pytest`, `pytest-asyncio`, `hypothesis`.
2. **Abstract Base Evidence Model (`backend/app/domain/base_evidence.py`)**:
   - Implement `BaseEvidence(ABC)` with attributes: `id: UUID`, `case_id: UUID`, `collected_at: datetime`, `collected_by: str`, `gps_latitude: float`, `gps_longitude: float`, `sha256_hash: str`, `custody_state: CustodyStateEnum`, `metadata: dict`.
   - Define abstract methods: `calculate_hash() -> str`, `validate_admissibility() -> bool`, `get_timeline_event() -> dict`, `to_graph_nodes_and_edges() -> tuple`.
3. **Physical & Ballistics Evidence Domain (`backend/app/domain/physical_evidence.py`)**:
   - Implement `PhysicalEvidence(BaseEvidence)`: dimensions, weight, serial number, storage locker ID, tamper-seal barcode ID.
   - Implement `WeaponEvidence(PhysicalEvidence)`: caliber, firing pin signature, ballistics striation match score, registered owner.
   - Implement `DocumentEvidence(PhysicalEvidence)`: document type, author, handwriting analysis vector, redaction status.
4. **Biological & DNA Evidence Domain (`backend/app/domain/biological_evidence.py`)**:
   - Implement `BiologicalEvidence(BaseEvidence)`: sample type (`BLOOD`, `SALIVA`, `SKIN_CELL`, `HAIR_FIBER`, `FINGERPRINT`), donor classification (`VICTIM`, `SUSPECT`, `UNKNOWN`).
   - Add DNA-specific fields: `str_marker_profile: dict[str, str]` (16 CODIS STR loci), `codis_match_id: Optional[str]`, `cold_chain_temp_celsius: float` (must be $\le -20^\circ\text{C}$).
   - Method `verify_cold_chain(max_temp_celsius: float = -20.0) -> bool`.
5. **Digital & CCTV Evidence Domain (`backend/app/domain/digital_evidence.py`)**:
   - Implement `DigitalEvidence(BaseEvidence)`: source device, file format, byte size, MACB timestamps (Modified, Accessed, Created, Born), extraction tool name (`Cellebrite`, `EnCase`, `Custom`).
   - Implement `CCTVVideoEvidence(DigitalEvidence)`: camera ID, frame rate (FPS), duration seconds, resolution, uniform keyframe count, bounding box sightings list.
   - Methods: `search_objects_nl(query: str)`, `extract_frame_thumbnail(timestamp_sec: float)`.
6. **Case Entity & Sworn Role Access (`backend/app/domain/case.py`)**:
   - Implement `Case`: `case_id: str`, `title: str`, `incident_type: IncidentTypeEnum`, `lead_investigator_id: str`, `assigned_team: list[str]`, `merkle_root_hash: str`, `status: CaseStatusEnum` (`OPEN`, `UNDER_INVESTIGATION`, `PENDING_REVIEW`, `SEALED_FOR_COURT`, `CLOSED`).
7. **Chain of Custody State Pattern (`backend/app/domain/chain_of_custody.py`)**:
   - Implement State Pattern classes: `CustodyState(ABC)`, `SceneCollectedState`, `StoredInVaultState`, `UnderLabAnalysisState`, `TransferredToCourtState`.
   - Enforce legal transition rules (e.g. evidence cannot jump directly from `SCENE_COLLECTED` to `TRANSFERRED_TO_COURT` without `STORED_IN_VAULT`).

---

## 4. Phase 2: Custom Data Structures & Algorithms Engine (From Scratch)

### 🎯 Objective
Implement custom, high-performance Data Structures and Algorithms in pure Python from mathematical first principles, guaranteeing sub-millisecond execution over 100,000+ evidence items.

### 📋 Detailed Implementation Tasks
1. **$K$-Way Min-Heap Priority Queue (`backend/app/dsa/min_heap.py`)**:
   - Implement binary min-heap with methods: `push(event: TimelineEvent)`, `pop() -> TimelineEvent`, `peek() -> TimelineEvent`, `size() -> int`.
   - Implement `merge_k_temporal_streams(streams: list[list[TimelineEvent]]) -> list[TimelineEvent]` running in $O(M \log K)$ time.
   - Comprehensive edge-case handling: identical timestamps resolved deterministically via event ID tie-breakers.
2. **Heterogeneous Temporal Crime Graph (`backend/app/dsa/temporal_graph.py`)**:
   - Implement directed graph using adjacency lists: `add_node(node_id, node_type, properties)`, `add_edge(source, target, edge_type, timestamp, weight)`.
   - Implement Graph Traversals:
     - `bfs_shortest_path(start_node, target_node) -> list[Edge]`
     - `dijkstra_temporal_path(start_node, target_node, max_time_delta) -> list[Edge]`
     - `extract_k_hop_subgraph(center_node, k_hops=2) -> dict` (for GraphRAG injection).
     - `topological_sort() -> list[str]` & `detect_cycles() -> bool`.
3. **Cryptographic Merkle-DAG Audit Ledger (`backend/app/dsa/merkle_dag.py`)**:
   - Implement Merkle tree engine:
     - `build_tree(leaf_hashes: list[str]) -> MerkleNode`
     - `get_root_hash() -> str`
     - `get_audit_proof(leaf_hash: str) -> list[dict]` (returns sibling hashes and positions).
     - `verify_audit_proof(leaf_hash: str, root_hash: str, proof: list[dict]) -> bool` in $O(\log N)$ time.
4. **Trie Prefix Matcher for Serial Numbers & IOCs (`backend/app/dsa/trie.py`)**:
   - Implement 26-way / alphanumeric Trie: `insert(key: str, payload: dict)`, `search(key: str) -> Optional[dict]`, `starts_with(prefix: str) -> list[dict]`.
   - Capable of matching 1,000,000 serial numbers and IP IOCs in $< 1\text{ ms}$.
5. **Disjoint Set Union (DSU) for Identity & Alias Clustering (`backend/app/dsa/dsu.py`)**:
   - Implement DSU with **Path Compression** and **Union by Rank**: `find(element: str) -> str`, `union(elem_a: str, elem_b: str)`, `get_cluster_members(representative: str) -> list[str]`.
   - Resolves burner phones, fake names, and vehicle plates into single unified suspect clusters.

---

## 5. Phase 3: Cryptographic Vault, File Ingestion & Merkle Chain of Custody

### 🎯 Objective
Build the cryptographic security layer, hardware bitstream hashing, AES-256-GCM encrypted vault, and asymmetric ECDSA sworn attestation signatures.

### 📋 Detailed Implementation Tasks
1. **Bitstream Stream Hasher (`backend/app/security/hasher.py`)**:
   - Implement chunked streaming SHA-256 hasher processing multi-gigabyte files in 64KB buffers to prevent RAM exhaustion.
   - Support dual-hashing (SHA-256 + SHA-3-256) for multi-algorithm cryptographic resilience.
2. **Encrypted Vault & WORM Storage (`backend/app/security/vault.py`)**:
   - Implement AES-256-GCM authenticated encryption for raw evidence files (photos, CCTV clips, audio memos, database dumps).
   - Implement Write-Once-Read-Many (WORM) immutability flags preventing file overwrites or deletion once committed.
3. **ECDSA Sworn Digital Signatures (`backend/app/security/signer.py`)**:
   - Implement asymmetric key pair generator (SECP256k1 / NIST P-256).
   - Methods: `sign_merkle_root(private_key_pem: str, root_hash: str) -> str`, `verify_sworn_signature(public_key_pem: str, root_hash: str, signature: str) -> bool`.
4. **JWT & RBAC Security Middleware (`backend/app/security/auth.py`)**:
   - Enforce 4 sworn roles: `FIRST_RESPONDER`, `LEAD_DETECTIVE`, `LAB_EXAMINER`, `PROSECUTOR`.
   - Decorators `@require_role(["LEAD_DETECTIVE", "PROSECUTOR"])` protecting critical case modification routes.

---

## 6. Phase 4: Computer Vision, Temporal Video Forensics & Biometric Gait Analysis

### 🎯 Objective
Implement the vision-language video processing pipeline, uniform/scene-change keyframe sampling, YOLOv11 object detector, OpenCLIP frame search, and 3D skeletal gait biometric analysis.

### 📋 Detailed Implementation Tasks
1. **Keyframe Sampler (`backend/app/cv_biometrics/keyframe_extractor.py`)**:
   - Implement PyAV / OpenCV frame extraction at 1 frame-per-second (FPS) and on scene cuts using histogram difference thresholds ($\Delta > 0.35$).
   - Return structured `Keyframe` objects: `frame_index`, `timestamp_sec`, `frame_image_bytes`, `sha256_hash`.
2. **YOLOv11 Object & Vehicle Detector (`backend/app/cv_biometrics/object_detector.py`)**:
   - Run lightweight object detection on keyframes: classes `car`, `truck`, `motorcycle`, `person`, `gun`, `knife`, `bag`.
   - Extract bounding box coordinates $(x_1, y_1, x_2, y_2)$, dominant color classification (HSV/RGB color clustering), and confidence score.
3. **OpenCLIP Vision-Language Embedder (`backend/app/cv_biometrics/clip_embedder.py`)**:
   - Compute normalized 512-dimensional vector embeddings for all extracted keyframes using OpenCLIP (`ViT-B/32`).
   - Store frame vectors with metadata: `video_id`, `camera_id`, `timestamp_sec`, `bounding_boxes`.
4. **Natural Language CCTV Video Grounding (`backend/app/cv_biometrics/video_forensic_engine.py`)**:
   - Implement `search_video(query: str, case_id: str) -> list[VideoSighting]`:
     - Embeds text query (*"red car"* or *"suspect in yellow hoodie"*).
     - Performs cosine similarity search over frame vectors.
     - Clusters consecutive matching frames into interval timestamps `[start_time, end_time]` (e.g. `[01:10:14 - 01:10:32]`).
     - Extracts cropped thumbnail bounding boxes.
5. **Biometric Gait Analysis & 3D Pose Estimator (`backend/app/cv_biometrics/gait_analysis_engine.py`)**:
   - Extract 33 anatomical 3D skeletal keypoints (hip, knee, ankle, shoulder, elbow, wrist) across video frames using MediaPipe Pose / YOLO-Pose.
   - Compute kinematic metrics: Stride Length ($m$), Cadence (steps/min), Step Asymmetry (%), Torso Lean Angle ($^\circ$), Joint Angle Velocity curves.
   - Generate Spatiotemporal Gait Energy Image (GEI) and compute Deep Metric Learning Gait Embedding.
   - Method `match_gait(video_clip_bytes: bytes, suspect_reference_vector: list[float]) -> GaitMatchResult` returning cosine similarity ($0.0 - 1.0$) and biometric match confidence.

---

## 7. Phase 5: Asynchronous Worker Pool & Master Investigation Orchestrator

### 🎯 Objective
Implement the decoupled asynchronous worker queue for heavy compute jobs, the central workflow state machine, and the real-time WebSocket event broadcaster.

### 📋 Detailed Implementation Tasks
1. **Decoupled Async Worker Pool (`backend/app/orchestration/async_worker_pool.py`)**:
   - Implement worker task queue with concurrency management (e.g., maximum 4 concurrent GPU/CV worker tasks).
   - Methods: `enqueue_task(task_type: str, payload: dict) -> str (task_id)`, `get_task_status(task_id: str) -> dict`, `cancel_task(task_id: str)`.
   - Enables the REST API to return `202 Accepted` in $< 25\text{ ms}$ for 10GB video uploads.
2. **Master Investigation Orchestrator (`backend/app/orchestration/master_orchestrator.py`)**:
   - Implements the complete multi-phase case execution pipeline:
     1. Ingestion & Cryptographic Hashing
     2. DSA Indexing (Min-Heap Timeline + Temporal Graph)
     3. Video & Biometric Analysis
     4. Neuro-Symbolic AI & Adversarial Multi-Agent Debate
     5. Statutory Legal Admissibility Audit
     6. Sworn Human Attestation Sign-off
3. **Dynamic Task Router (`backend/app/orchestration/task_router.py`)**:
   - Inspects incoming evidence types and routes them to the appropriate specialized pipeline (e.g., routes `.mp4` to Video Engine, `.pcap` to Digital Log Analyzer, DNA swabs to CODIS matcher).
4. **WebSocket Event Bus (`backend/app/orchestration/event_bus.py`)**:
   - Broadcasts real-time events to connected PWA and desktop clients: `EVIDENCE_INGESTED`, `ALIBI_CONTRADICTION_DETECTED`, `VIDEO_MATCH_FOUND`, `MERKLE_ROOT_UPDATED`.

---

## 8. Phase 6: Neuro-Symbolic AI, GraphRAG, SMT Solver & Causal Action Sequencer

### 🎯 Objective
Build the neuro-symbolic reasoning core: deterministic Z3 physics solver, GraphRAG subgraph injection, Causal Action Sequencer, Adversarial Multi-Agent Debate loop, and citation guardrails.

### 📋 Detailed Implementation Tasks
1. **Deterministic SMT Physics Solver (`backend/app/ai/smt_physics_solver.py`)**:
   - Formulates speed/distance/time mathematical equations using `z3-solver`.
   - Computes Haversine great-circle distance between GPS coordinates.
   - Solves constraints: $\text{Required Speed} = \frac{\text{Distance}}{\Delta T}$. If $\text{Speed} > \text{Max Legal Speed} (120\text{ km/h})$, flags alibi as physically impossible.
   - Enforces a strict 250ms solver timeout to eliminate infinite execution hangs.
2. **GraphRAG Subgraph Injector (`backend/app/ai/graph_rag.py`)**:
   - Traverses the `HeteroTemporalGraph` from Phase 2, extracts 2-hop local subgraphs around relevant entities, and converts them into structured factual triples: `(Subject, Predicate, Object, Timestamp, Conf)`.
   - Injects structured triples directly into LLM prompts alongside text vector chunks.
3. **Causal Action Sequencer (`backend/app/ai/causal_action_sequencer.py`)**:
   - Pulls the sorted Min-Heap timeline, traverses topological graph edges, and calls the SMT solver across unfilmed intervals.
   - Generates a **continuous, step-by-step movie-script trajectory** of criminal actions:
     `[Step 1: Arrival] -> [Step 2: Infiltration] -> [Step 3: Lethal Confrontation] -> [Step 4: Safe Looting] -> [Step 5: Vehicle Exfiltration]`.
   - Interpolates missing camera blind spots with calculated transit velocities.
4. **Adversarial Multi-Agent Debate Loop (`backend/app/ai/agents/`)**:
   - `ProsecutionAgent`: Builds accusatory hypotheses connecting suspect to weapon and scene.
   - `DefenseAgent`: Actively searches for alibis, broken custody links, alternative explanations, and reasonable doubt.
   - `LegalComplianceAgent`: Audits search warrant boundaries (4th Amend / *Carpenter* rule), Miranda warnings, and FRE 902 / Section 65B statutory admissibility.
   - `ChiefJudgeAgent`: Evaluates the debate, eliminates ungrounded arguments, and outputs a single adjudicated consensus verdict.
5. **Post-Generation Citation Guardrail (`backend/app/ai/citation_guardrail.py`)**:
   - Intercepts all AI-generated text before release.
   - Scans for citations formatted as `[REF: EV-ID, SHA256: HASH, OFFSET: LINE]`.
   - Cross-checks the SHA-256 hash against the cryptographic vault.
   - Automatically redacts any claim lacking 100% verified empirical proof.

---

## 9. Phase 7: Court-Admissible PDF/A Dossier Generator & FastAPI REST/WSS Endpoints

### 🎯 Objective
Implement the formal courtroom dossier builder with embedded cryptographic proofs, and wire up all FastAPI REST controllers and WebSocket endpoints.

### 📋 Detailed Implementation Tasks
1. **OOP Dossier Builder (`backend/app/reports/dossier_builder.py`)**:
   - Builder pattern assembling:
     - Section 1: Official Case Header & Investigator Attestation
     - Section 2: Executive Incident Summary
     - Section 3: Chronological Master Timeline (Min-Heap output)
     - Section 4: Physical, Biological (DNA), and Digital Evidence Catalog
     - Section 5: CCTV Video & Biometric Sighting Timestamps (with still images)
     - Section 6: Ballistics & SMT Physics Speed Calculations
     - Section 7: Merkle-DAG Audit Proof & Cryptographic Root Signatures
2. **Cryptographic PDF/A Generator (`backend/app/reports/pdf_generator.py`)**:
   - Compiles the dossier into ISO 19005-1 compliant **PDF/A-1b** format using ReportLab.
   - Embeds dual-ECDSA cryptographic signature metadata, SHA-256 verification QR codes, and tamper-evident digital seals.
3. **FastAPI REST Controllers (`backend/app/api/`)**:
   - `cases_router.py`: `POST /cases`, `GET /cases/{id}`, `PATCH /cases/{id}/seal`
   - `evidence_router.py`: `POST /cases/{id}/evidence` (multipart photo/audio/video upload with streaming hash)
   - `timeline_router.py`: `GET /cases/{id}/timeline` (returns $O(M \log K)$ sorted timeline)
   - `graph_router.py`: `GET /cases/{id}/graph` (returns JSON nodes/edges for Cytoscape.js canvas)
   - `video_router.py`: `POST /cases/{id}/video/search` (natural language query)
   - `biometrics_router.py`: `POST /cases/{id}/biometrics/gait-match`
   - `ai_router.py`: `POST /cases/{id}/ai/investigate-alibi`, `POST /cases/{id}/ai/reconstruct-trajectory`
   - `legal_router.py`: `POST /cases/{id}/legal/audit`
   - `dossier_router.py`: `POST /cases/{id}/dossier/generate`, `POST /cases/{id}/dossier/attest`, `GET /cases/{id}/dossier/download`
   - `sync_router.py`: `POST /sync/batch-upload` (resumable 2MB chunked upload for offline PWA sync)

---

## 10. Phase 8: Forensic Simulation, Daubert Test Harness & Red-Team Stress Testing

### 🎯 Objective
Build the automated testing and evaluation harness to benchmark precision, recall, false accusation rate, and adversarial robustness against known ground truth.

### 📋 Detailed Implementation Tasks
1. **Synthetic Crime Scenario Generator (`backend/harness/scenario_generator.py`)**:
   - Generates complex, multi-modal synthetic crime cases:
     - Scenario A: *Armed Robbery with Spoofed Alibi & Multiple CCTV Angles*
     - Scenario B: *Cold-Chain Tampered Biological Sample & Contaminated DNA*
     - Scenario C: *Tainted Search Warrant & Exceeded Cell-Tower Scope*
2. **Automated Benchmark Runner (`backend/harness/simulation_harness.py`)**:
   - Ingests synthetic cases, runs end-to-end processing, and benchmarks output against mathematical Ground Truth.
3. **Forensic Metrics Evaluator (`backend/harness/metrics_evaluator.py`)**:
   - Computes:
     - **Timeline Precision & Recall** ($\ge 98.0\%$)
     - **Video Timestamp Grounding Accuracy** ($\ge 99.0\%$)
     - **False Accusation Rate (FAR)** ($0.00\%$)
     - **Evidentiary Grounding Score** ($100.0\%$)
     - **Average End-to-End Latency** ($< 5.0\text{ seconds}$)
4. **Adversarial Red-Team Stress Tester (`backend/harness/adversarial_redteam.py`)**:
   - Injects corrupted EXIF timestamps, skewed device clocks ($\pm 4\text{ hours}$), swapped hash bytes, and out-of-warrant cell pings to prove the engine intercepts every anomaly.

---

## 11. Cross-Phase Dependency Graph & Milestones

```mermaid
flowchart TD
    P1["Phase 1: Environment & Pure OOP Domain Hierarchy"] --> P2["Phase 2: Custom DSA Engine (Heap, Graph, Merkle, Trie, DSU)"]
    P1 --> P3["Phase 3: Cryptographic Vault & ECDSA Signatures"]
    P2 --> P5["Phase 5: Async Worker Pool & Master Orchestrator"]
    P3 --> P5
    P1 --> P4["Phase 4: Computer Vision & Biometric Gait Engine"]
    P4 --> P5
    P2 --> P6["Phase 6: Neuro-Symbolic AI, SMT & Causal Sequencer"]
    P5 --> P6
    P6 --> P7["Phase 7: Court Dossier PDF/A & FastAPI REST/WSS"]
    P7 --> P8["Phase 8: Forensic Benchmark Harness & Red-Teaming"]

    style P1 fill:#e3f2fd,stroke:#1976d2,stroke-width:2px
    style P2 fill:#e8f5e9,stroke:#388e3c,stroke-width:2px
    style P3 fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    style P4 fill:#f3e5f5,stroke:#8e24aa,stroke-width:2px
    style P5 fill:#e0f2f1,stroke:#00897b,stroke-width:2px
    style P6 fill:#fce4ec,stroke:#c2185b,stroke-width:2px
    style P7 fill:#ede7f6,stroke:#512da8,stroke-width:2px
    style P8 fill:#fffde7,stroke:#fbc02d,stroke-width:2px
```

---

## 12. Verification, Quality Assurance & Definition of Done (DoD)

Every phase must satisfy the following **Definition of Done (DoD)** before moving to the next:

| Layer / Phase | Verification Method | Pass Criteria |
| :--- | :--- | :--- |
| **Phase 1: Domain OOP** | `pytest tests/test_domain/` | 100% type-checked by `mypy`, valid polymorphic inheritance, all custody state transitions pass. |
| **Phase 2: Custom DSA** | `pytest tests/test_dsa/` + `Hypothesis` | 100,000 items sorted in $< 15\text{ms}$; Merkle proofs verified in $< 2\text{ms}$; 0 memory leaks. |
| **Phase 3: Security & Vault** | `pytest tests/test_security/` | SHA-256 streaming bitstream matches native openssl; AES-256-GCM decrypts cleanly; ECDSA signatures verify. |
| **Phase 4: CV & Biometrics** | `pytest tests/test_cv_biometrics/` | YOLO detects vehicles/weapons; OpenCLIP retrieves matching frame in $< 500\text{ms}$; GaitSet matches walking cycle. |
| **Phase 5: Orchestrator** | `pytest tests/test_orchestration/` | Async worker returns `202 Accepted` in $< 25\text{ms}$; WebSockets broadcast events in real time. |
| **Phase 6: AI & Causal Sequencer**| `pytest tests/test_ai/` | Z3 SMT solver disproves impossible speed alibis in $< 120\text{ms}$; Citation guardrail catches 100% of fake hashes. |
| **Phase 7: API & Dossier** | `pytest tests/test_api/` | All REST endpoints return valid Pydantic schemas; generated PDF/A complies with ISO 19005-1. |
| **Phase 8: Harness & Benchmark** | `python -m harness.simulation_harness` | Precision $\ge 98\%$, FAR = $0.0\%$, Grounding = $100\%$, Latency $< 5\text{s}$. |
