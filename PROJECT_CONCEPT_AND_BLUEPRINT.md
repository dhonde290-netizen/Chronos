# Project CHRONOS: Autonomous Physical & Digital Forensic Intelligence Platform
> **CHRONOS**: **C**hronological **H**eterogeneous **R**econstruction, **O**bject-oriented **N**etwork **O**rchestration & **S**ynthesis System
> *A Progressive Web Application (PWA) powered by Object-Oriented Design (OOP), Core Data Structures & Algorithms (DSA), Multimodal RAG, and Neuro-Symbolic Multi-Agent AI*
>
> 📊 **Accuracy & Metrics Ledger**: See [`ACCURACY_AND_METRICS_REPORT.md`](ACCURACY_AND_METRICS_REPORT.md) for per-subcomponent test coverage, Daubert benchmark scores, red-team results, and regression baselines.


---

## 📖 Table of Contents
1. [Expanded Vision: Physical + Digital Crime Investigation](#1-expanded-vision-physical--digital-crime-investigation)
2. [Why a Progressive Web App (PWA) for Field Investigators?](#2-why-a-progressive-web-app-pwa-for-field-investigators)
3. [Beginner's Glossary: Physical & Digital Forensic Terms](#3-beginners-glossary-physical--digital-forensic-terms)
4. [Existing Systems in the Market & Their Loopholes](#4-existing-systems-in-the-market--their-loopholes)
5. [How Our Unified Platform Solves These Problems](#5-how-our-unified-platform-solves-these-problems)
6. [Role of Multimodal RAG & AI Agents in Physical + Digital Crimes](#6-role-of-multimodal-rag--ai-agents-in-physical--digital-crimes)
7. [Mapping Core OOP Concepts to Physical & Digital Forensics](#7-mapping-core-oop-concepts-to-physical--digital-forensics)
8. [Mapping Data Structures & Algorithms (DSA) to Crime Solving](#8-mapping-data-structures--algorithms-dsa-to-crime-solving)
9. [Physical Crime Walkthrough: The Homicide & Robbery Case](#9-physical-crime-walkthrough-the-homicide--robbery-case)
10. [System Architecture & Technology Roadmap](#10-system-architecture--technology-roadmap)

---

## 1. Expanded Vision: Physical + Digital Crime Investigation

Real-world crimes are almost never purely digital or purely physical. 
* In a **Robbery**, there are physical clues (shattered window, dropped tool, fingerprint, CCTV photo) and digital clues (getaway car GPS, phone call records, stolen card transactions).
* In a **Homicide**, there are physical clues (weapon, forensic lab report, DNA swab, crime scene photos) and digital clues (victim's last text message, smart-lock timestamp, fitness watch heart-rate logs).

### The Goal of this Project
To provide investigators with a modern **Progressive Web App (PWA)** that can be carried into a physical crime scene on a tablet or mobile phone, as well as used on a desktop in a forensic lab. It allows detectives to:
1. **Photograph & Register Physical Evidence on the Scene**: Capture weapon photos, fingerprint cards, evidence locker tags, and GPS coordinates.
2. **Upload & Ingest Digital Artifacts**: Attach CCTV videos, phone extraction reports, chat dumps, and financial records.
3. **Maintain an Unbreakable Chain of Custody**: Cryptographically secure physical evidence tags and digital files so no one can tamper with or swap evidence.
4. **Reconstruct a Unified Physical + Digital Timeline**: Interleave witness statements, CCTV sightings, smart-home logs, and phone calls into one chronological narrative.
5. **Analyze Clues via AI Agent & Multimodal RAG**: Ask questions across photos, ballistic reports, autopsy notes, and call logs to uncover hidden links and generate a court-ready investigation report.

---

## 2. Why a Progressive Web App (PWA) for Field Investigators?

A **PWA (Progressive Web Application)** is a website that behaves like a native mobile app. It runs in any web browser, can be installed on phones, tablets, or laptops, and offers crucial advantages for forensic field work:

```
+--------------------------------------------------------------------------------+
|                             PWA FIELD ADVANTAGES                               |
+--------------------------------------------------------------------------------+
| 1. INSTANT CAMERA ACCESS    : Snap evidence photos directly at the crime scene |
| 2. OFFLINE CAPABILITY       : Works in basements or remote areas with no signal|
|                               using Service Workers and local storage          |
| 3. GPS & LOCATION TAGGING   : Automatically tags the exact crime scene location|
| 4. CROSS-DEVICE ACCESS      : Field officer uses a mobile phone; senior        |
|                               detective reviews everything on a desktop monitor|
| 5. SECURE BARCODE/QR SCAN   : Scan evidence bag barcodes to log custody changes|
+--------------------------------------------------------------------------------+
```

---

## 3. Beginner's Glossary: Physical & Digital Forensic Terms

Here are simple explanations of terms used in both physical crime scenes and digital forensics:

### A. Physical Crime Scene Terms
* **Physical Evidence**: Tangible objects collected from a crime scene (e.g., a knife, bullet casing, shoe print cast, blood sample, receipt).
* **Evidence Bag / Tag ID**: A unique tamper-evident sealed container with a barcode (e.g., `BAG-2026-9041`) used to store physical items.
* **Evidence Vault / Locker**: The secure physical room where evidence bags are locked under strict sign-in/sign-out supervision.
* **Ballistics Report**: Scientific laboratory analysis of firearms, bullets, and bullet casing markings.
* **Autopsy / Toxicology Report**: Medical examiner's report detailing the cause of death, time of death estimates, and substances in the body.
* **Alibi**: Evidence or witness testimony proving a suspect was at a different location when the crime happened.

### B. Digital & Multimodal AI Terms
* **Multimodal RAG**: AI retrieval that can read and understand **both text and images** (e.g., matching a photo of a blue jacket found at the crime scene with a CCTV image of the suspect wearing a blue jacket).
* **Vision-Language Embeddings**: Converting an image (e.g., a photo of a crowbar) into numbers so the AI can search for *"show me all tools photographed at the crime scene"*.
* **Chain of Custody (CoC)**: The chronological paper and digital log showing who collected the physical item, who transported it, which lab technician analyzed it, and where it is locked up.
* **Tamper-Evident Hashing (SHA-256)**: When an evidence photo is taken on the PWA, a cryptographic hash of the image is computed instantly. Even if someone edits one pixel, the hash changes, proving the photo was tampered with.

---

## 4. Existing Systems in the Market & Their Loopholes

| Existing Category | Popular Tools | Major Loopholes & Drawbacks |
| :--- | :--- | :--- |
| **Physical Police RMS (Records Management Systems)** | Mark43, Axon Evidence, Tyler NewWorld | • **Rigid Databases**: Good at tracking evidence locker numbers, but terrible at automated timeline reconstruction and relationship graphing.<br>• **No AI Correlation**: Cannot cross-reference a physical autopsy report with a digital phone log. |
| **Digital Forensics Tools** | Autopsy, Cellebrite UFED, Magnet AXIOM | • **Digital-Only Focus**: Built solely for phone/computer hard drives; cannot integrate physical crime scene photos, fingerprint cards, or physical witness alibis into the same investigation graph. |
| **Incident Ticketing Systems** | Jira, ServiceNow, TheHive | • **No Forensic Admissibility**: Lack cryptographic hash chaining and visual crime scene spatial mapping. |

---

## 5. How Our Unified Platform Solves These Problems

```
==================================================================================
                 THE UNIFIED PHYSICAL + DIGITAL FORENSIC ENGINE
==================================================================================

        [PHYSICAL CRIME SCENE DATA]              [DIGITAL CRIME DATA]
     • Weapon Photos & Evidence Bags          • Mobile Phone Extractions
     • Crime Scene GPS & Room Maps            • CCTV Video Timestamps
     • Autopsy & Ballistic Reports            • Vehicle GPS & Speed Logs
     • Witness Statements & Alibis            • Bank / Card Transactions
                 \                                     /
                  \                                   /
                   v                                 v
   +------------------------------------------------------------------------+
   |                     PWA FIELD & DESK INTERFACE                         |
   |   (Camera Capture, Offline Sync, Evidence Registration, Barcodes)      |
   +------------------------------------------------------------------------+
                                      |
                                      v
   +------------------------------------------------------------------------+
   |                        CORE OOP & DSA ENGINE                           |
   |  • OOP Evidence Hierarchy (Physical vs Digital Evidence Classes)       |
   |  • Min-Heap Timeline Merger (Merges CCTV, Autopsy, & Phone Calls)      |
   |  • Directed Graph (Connects Suspect -> Weapon -> Victim -> Location)   |
   |  • Merkle Tree Audit Trail (Tamper-proof Evidence Custody)             |
   +------------------------------------------------------------------------+
                                      |
                                      v
   +------------------------------------------------------------------------+
   |                MULTIMODAL RAG & MULTI-AGENT COPILOT                    |
   |  • Scans both image captions & document text (Autopsy, Chats, Reports) |
   |  • Disproves False Alibis by cross-verifying location & timestamps     |
   |  • Generates Court-Ready Case Reports with full evidence citations     |
   +------------------------------------------------------------------------+
```

---

## 6. Role of Multimodal RAG & AI Agents in Physical + Digital Crimes

### 6.1. Why Multimodal RAG is Essential for Physical Cases
1. **Searching Physical Evidence by Plain English**:
   * *Investigator asks*: *"Show me all physical evidence found in the bedroom containing red stains or sharp edges."*
   * *Multimodal RAG*: Searches image descriptions, laboratory notes, and tags to return photos of the knife and blood swab taken from the master bedroom.
2. **Cross-Verifying Witness Statements with Digital Facts**:
   * *Suspect claims*: *"I was asleep at home from 10 PM to 6 AM."*
   * *RAG retrieves*: 
     * CCTV still of a car matching suspect's license plate at 11:30 PM (Physical/Visual).
     * Toll booth transaction on suspect's credit card at 11:42 PM (Digital).
     * Phone cell tower connection near the crime scene at 11:55 PM (Digital).
   * *Result*: Automatically highlights the contradiction in the suspect's alibi!

### 6.2. Specialized AI Agents for Physical + Digital Cases
* **Field Ingestion Agent**: Extracts text from lab report PDFs (autopsies, ballistics) and auto-tags evidence photos with objects detected.
* **Alibi & Timeline Verification Agent**: Interleaves medical examiner time of death with digital timestamps to verify or break alibis.
* **Link & Relationship Agent**: Traverses the evidence graph to find who owned the weapon, who drove the car, and who was at the crime scene.
* **Forensic Report Synthesizer**: Compiles the comprehensive case dossier, including photo exhibits, chain of custody logs, and timeline diagrams.

---

## 7. Mapping Core OOP Concepts to Physical & Digital Forensics

Object-Oriented Programming models the real-world relationships between physical objects, digital artifacts, people, and legal procedures:

### A. Polymorphic Evidence Hierarchy (Inheritance & Polymorphism)
```
                          +-------------------+
                          |  Evidence (Base)  |
                          +-------------------+
                          | - evidence_id     |
                          | - name / title    |
                          | - timestamp_found |
                          | - location_gps    |
                          | - collector_id    |
                          | - sha256_hash     |
                          | - current_state   |
                          +---------+---------+
                                    |
            +-----------------------+-----------------------+
            |                                               |
            v                                               v
+-----------------------+                       +-----------------------+
|   PhysicalEvidence    |                       |    DigitalEvidence    |
+-----------------------+                       +-----------------------+
| - barcode_tag_id      |                       | - source_device_type  |
| - physical_dimensions |                       | - file_format         |
| - storage_locker_num  |                       | - byte_size           |
| - lab_analysis_status |                       | - file_system_macb    |
| - photo_attachment_uri|                       | - raw_binary_path     |
+-----------+-----------+                       +-----------+-----------+
            |                                               |
     +------+------+                                 +------+------+
     |             |                                 |             |
     v             v                                 v             v
+----------+ +-----------+                     +-----------+ +-----------+
|  Weapon  | | Biological|                     | CallRecord| | CCTVVideo |
| Evidence | |  Sample   |                     | Evidence  | | Evidence  |
+----------+ +-----------+                     +-----------+ +-----------+
```

### B. OOP Design Patterns in the Project
1. **Factory Pattern (`EvidenceFactory`)**:
   * Inspects user input on the PWA: if the officer takes a photo of a gun, it instantiates `PhysicalEvidence(Weapon)`; if they upload a phone extraction file, it creates `DigitalEvidence(CallRecord)`.
2. **State Pattern (`EvidenceState`)**:
   * Models the strict physical and digital lifecycle:
     `SCENE_COLLECTED` $\rightarrow$ `STORED_IN_VAULT` $\rightarrow$ `SENT_TO_FORENSIC_LAB` $\rightarrow$ `ANALYSIS_COMPLETE` $\rightarrow$ `COURT_EXHIBIT` $\rightarrow$ `DISPOSED_OR_RETURNED`.
   * Prevents invalid state transitions (e.g., an item cannot be presented in court before being registered in the vault).
3. **Observer Pattern (`IntegrityMonitor`)**:
   * If any evidence photo file is modified or its physical vault location is changed without authorization, an alert is broadcast to the lead detective.
4. **Builder Pattern (`ForensicCaseReportBuilder`)**:
   * Assembles the multi-section physical/digital case report step by step:
     `SetCaseDetails()` $\rightarrow$ `AddPhysicalExhibits()` $\rightarrow$ `AddDigitalEvidence()` $\rightarrow$ `AddUnifiedTimeline()` $\rightarrow$ `AddAIAnalysis()` $\rightarrow$ `GeneratePDF()`.

---

## 8. Mapping Data Structures & Algorithms (DSA) to Crime Solving

| Data Structure / Algorithm | Practical Crime Scene Application | Why It Is Essential |
| :--- | :--- | :--- |
| **Directed Graph / DAG (Adjacency List)** | **Crime Scene Relationship Map**:<br>`Suspect A` $\rightarrow$ `owns` $\rightarrow$ `Vehicle` $\rightarrow$ `seen at` $\rightarrow$ `Crime Scene` $\rightarrow$ `contains` $\rightarrow$ `Victim` | Solves multi-hop mysteries. Running **Breadth-First Search (BFS)** finds the shortest connection between a suspect and a murder weapon. |
| **Min-Heap (Priority Queue)** | **Unified Chronological Timeline**:<br>Merges physical time-of-death (Autopsy), door open events (Smart-Lock), CCTV sightings, and 911 calls. | Keeps thousands of events perfectly ordered in $O(\log N)$ time, preventing timeline disorder. |
| **Disjoint Set Union (DSU)** | **Identity Resolution**:<br>Groups `Phone Number #1`, `Car License Plate B`, `Alias "Ghost"`, and `Fingerprint Pattern X` into a single suspect profile. | Automatically merges multiple clues that belong to the same unknown person. |
| **Merkle Tree & Hash Chaining** | **Tamper-Evident Chain of Custody**:<br>Each time an officer handles an evidence bag or uploads a photo, a new block is hashed with the previous block. | Eliminates evidence tampering scandals in court. |
| **Trie (Prefix Tree)** | **Instant Serial Number & IOC Lookup**:<br>Stores 100,000 stolen gun serial numbers, vehicle VINs, and suspect phone prefixes. | Instant $O(K)$ lookup when an officer types a serial number in the field. |

---

## 9. Physical Crime Walkthrough: The Homicide & Robbery Case

Let's see how an investigator uses the PWA to solve a physical crime:

### Scenario: The Downtown Jewelry Store Murder & Robbery
1. **Scene Arrival (PWA on Mobile)**:
   * Officer arrives at the crime scene at 02:30 AM.
   * Takes photos of a broken glass display, a dropped 9mm shell casing, and a crowbar on the floor.
   * PWA computes SHA-256 hashes of the photos, tags GPS coordinates, and assigns Evidence Bag IDs (`BAG-991`, `BAG-992`).
2. **Medical Examiner Input (Lab Data)**:
   * Medical Examiner submits the autopsy report: Estimated time of death is **01:15 AM – 01:45 AM**.
3. **Digital Evidence Integration**:
   * Detective uploads nearby traffic camera footage and victim's cell phone call logs.
4. **Automated Graph & Min-Heap Processing**:
   * Min-Heap builds the sequence of events:
     * *01:10 AM*: Suspect vehicle (Black Sedan) enters alleyway (CCTV).
     * *01:20 AM*: Store silent alarm triggered (Physical Sensor).
     * *01:22 AM*: Gunshot audio detected by street sensor.
     * *01:25 AM*: Suspect vehicle speeds away heading North (CCTV).
5. **AI Detective & RAG Analysis**:
   * Detective asks the PWA AI: *"Check if the 9mm casing found at the scene matches any suspect registered in our case graph."*
   * AI Agent traverses the ballistics and suspect database, identifying that the casing markings match a firearm owned by `Suspect Mark Davis`.
6. **Alibi Check**:
   * `Mark Davis` claims he was at an all-night diner 20 miles away.
   * The AI cross-checks his phone cell tower pings at 01:22 AM, proving his phone connected to the tower 200 meters from the crime scene.
7. **Report Generation**:
   * PWA generates a complete, court-admissible PDF dossier with verified photos, ballistics charts, and the exact timeline.

---

## 10. Patent & Research-Paper-Worthy Architecture & Tech Stack

To make this project worthy of a **research paper (e.g., IEEE S&P, USENIX Security, ACM CCS, DFRWS)** or a **technology patent**, it cannot just be a basic CRUD app. It must introduce **novel algorithmic contributions** bridging physical and digital forensics with deterministic graph theory and neuro-symbolic AI.

---

### 🔬 Core Research & Patentable Innovations

```
                                  +-------------------------------------------------------------+
                                  |              PATENTABLE INNOVATION HIGHLIGHTS               |
                                  +-------------------------------------------------------------+
                                                                 |
            ┌────────────────────────────────────────────────────┼────────────────────────────────────────────────────┐
            ▼                                                    ▼                                                    ▼
+───────────────────────────────+            +──────────────────────────────────────+            +───────────────────────────────+
| 1. HETERO-TEMPORAL FORENSIC   |            | 2. VERIFIABLE MERKLE-DAG             |            | 3. NEURO-SYMBOLIC MULTI-AGENT |
|    GRAPH (HT-FG)              |            |    CHAIN OF CUSTODY                  |            |    CONTRADICTION ENGINE       |
| • Unifies physical crime      |            | • Cryptographically binds image hash,|            | • Blends deterministic graph  |
|   scene items & digital logs  |            |   GPS metadata, and custodian state  |            |   traversal (Symbolic AI) with|
|   into a single causal DAG.   |            |   transitions into an immutable DAG. |            |   Multimodal RAG (Neural AI). |
+───────────────────────────────+            +──────────────────────────────────────+            +───────────────────────────────+
```

1. **Heterogeneous Temporal-Spatial Forensic Graph (HTS-FG)**:
   * **The Novelty**: Existing forensic tools analyze digital logs or physical evidence in separate silos. Our system constructs a unified graph where nodes represent heterogeneous entities (`PhysicalWeapon`, `BiologicalSample`, `DigitalLog`, `SuspectIdentity`, `GeoCoordinate`) and edges represent probabilistic causal relationships with temporal validity windows.
2. **Tamper-Evident Merkle-DAG with Custody State Proofs**:
   * **The Novelty**: Binds physical evidence photos (SHA-256 hash), hardware EXIF metadata, GPS telemetry, and legal custody states into a directed acyclic cryptographic tree (Merkle-DAG), making evidence retroactively tamper-proof and verifiable.
3. **Neuro-Symbolic Multi-Agent Contradiction & Alibi Buster Engine**:
   * **The Novelty**: Solves the LLM hallucination problem in legal domains. Uses **Symbolic AI** (deterministic graph traversals, interval arithmetic for time-of-death vs. digital pings) as a strict constraint verifier over **Neural AI** (Multimodal RAG over images and autopsy documents).

---

### 💻 Comprehensive Production Tech Stack

| Layer | Technology | Role & Research Value |
| :--- | :--- | :--- |
| **Backend & Algorithms** | **Python 3.14** / **FastAPI** | High-performance asynchronous API; pure Python OOP domain models & custom DSA engine. |
| **Data Validation & Typing** | **Pydantic v2** + **pydantic-settings** | Strict schema validation, immutability, serialization, and 12-factor `.env`-based config for evidence integrity. |
| **Custom DSA Engine** | **Native Python (From Scratch)** | Custom `MinHeap` K-way merger, `HeteroTemporalGraph` (BFS/K-hop/Kahn), `MerkleDAG` ($O(\log N)$ proofs), `Trie`, `DisjointSetUnion` ($O(\alpha N)$). |
| **Database Persistence** ✅ | **SQLAlchemy 2.0 (async)** + `aiosqlite` / `asyncpg` | Full async ORM with `CaseORM`, `EvidenceORM`, `CustodyTransferORM`, `TimelineEventORM`. SQLite for dev/test; PostgreSQL for production. `rebuild_from_db()` restores in-memory DSA state on server restart. |
| **Graph Analytics & Viz** | **NetworkX** + **Cytoscape.js / Vis.js** | Complex network analysis, shortest-path calculation (BFS/Dijkstra), and interactive crime relationship mapping. |
| **Computer Vision** ✅ | **YOLO11n ONNX** (`onnxruntime 1.29`) + **MediaPipe Pose 1.0** + **opencv-python-headless 5.0** | Real object detection (10 forensic classes, NMS IoU=0.45, conf≥0.65) + 33-landmark world-coordinate pose estimation + cv2.VideoCapture keyframe decimation. Auto-downloads `yolo11n.onnx` (~6MB) on first startup. GPU (CUDA) → CPU fallback. |
| **Vector DB & Hybrid RAG** | **ChromaDB / Qdrant** + **BM25** | Hybrid Dense-Sparse search (combining exact keyword/IOC matching with semantic retrieval) with exact line/hash citation. |
| **Async Orchestration** ✅ | **`asyncio.PriorityQueue`** + **Redis 8.1** + **Celery 5.6** + **fakeredis 2.37** | `AsyncWorkerPool` (in-process, zero deps) + `CeleryWorkerPool` (distributed, Redis broker). `AsyncEventBus` + `RedisEventBus` (pub/sub + cross-process channel). Factory pattern: `get_event_bus()` / `get_worker_pool()` — switches mode via `REDIS_URL` env var. |
| **Cryptographic Layer** ✅ | **`cryptography`** / **`hashlib`** | 64KB-chunked streaming SHA-256/SHA-3, AES-256-GCM WORM vault, NIST P-256 ECDSA signing, JWT RBAC (HS256). |
| **PWA Frontend** | **React 19 + TypeScript + Vite + TailwindCSS** | Mobile-first Progressive Web App with responsive desktop lab dashboard. |
| **Field Mobile APIs** | **HTML5 Camera API + Geolocation API** | Native hardware photo capture and GPS coordinate tagging directly from crime scenes. |
| **Offline Storage & Sync** | **IndexedDB (Dexie.js) + Workbox** | Full offline evidence registration in no-signal zones with automated synchronization upon reconnection. |
| **Reporting** ✅ | **ReportLab** | Generates cryptographically verifiable, court-ready PDF forensic dossiers with Merkle tables & sworn attestations. |

---

### Codebase Directory Structure
```text
forensic-data-management/
├── PROJECT_CONCEPT_AND_BLUEPRINT.md    # Master architecture & research blueprint
├── SYSTEM_ARCHITECTURE_DESIGN.md       # Diagrammatic architecture blueprint
├── BACKEND_IMPLEMENTATION_PLAN.md      # Phase-by-phase implementation roadmap
├── backend/
│   ├── app/
│   │   ├── main.py                     # FastAPI application entrypoint + lifespan
│   │   ├── config.py                   # Pydantic Settings (12-factor, DATABASE_URL)
│   │   ├── db/                         # ✅ NEW: Async SQLAlchemy Persistence Layer
│   │   │   ├── base.py                 # DeclarativeBase shared by all ORM models
│   │   │   ├── models.py               # CaseORM, EvidenceORM, CustodyTransferORM, TimelineEventORM
│   │   │   ├── session.py              # Async engine, AsyncSessionLocal, get_db_session()
│   │   │   └── repositories/           # Async CRUD repository layer
│   │   │       ├── case_repository.py  # CaseRepository (create, list, seal_for_court, exists)
│   │   │       └── evidence_repository.py # EvidenceRepository + custody log + timeline events
│   │   ├── orchestration/              # CHRONOS Master Workflow Orchestrator
│   │   │   ├── orchestrator.py         # MasterOrchestrator (DB write-through + rebuild_from_db)
│   │   │   ├── worker_pool.py          # AsyncWorkerPool (priority queue, DLQ, exponential backoff)
│   │   │   └── event_bus.py            # AsyncEventBus (pub/sub + wildcard)
│   │   ├── domain/                     # Pure OOP Models (Entities, Enums, Value Objects)
│   │   │   ├── base_evidence.py        # Abstract BaseEvidence (Template Method Pattern)
│   │   │   ├── physical_evidence.py    # WeaponEvidence, BiologicalEvidence (16 CODIS STR loci)
│   │   │   ├── digital_evidence.py     # CCTVVideoEvidence, DigitalEvidence
│   │   │   ├── case.py                 # Case, SwornRoleEnum, IncidentTypeEnum
│   │   │   └── chain_of_custody.py     # ChainOfCustodyManager (State Pattern, 5-stage lifecycle)
│   │   ├── dsa/                        # Custom Data Structures & Algorithms (From scratch)
│   │   │   ├── temporal_graph.py       # HeteroTemporalGraph (BFS, K-hop, Kahn's sort)
│   │   │   ├── min_heap.py             # MinHeap K-way merger (O(M log K))
│   │   │   ├── merkle_dag.py           # MerkleDAG (O(log N) audit proofs)
│   │   │   ├── trie.py                 # Trie (O(K) prefix search)
│   │   │   └── dsu.py                  # DisjointSetUnion (O(α N) alias clustering)
│   │   ├── security/                   # Cryptographic Security Layer
│   │   │   ├── hasher.py               # BitstreamHasher (64KB chunked SHA-256/SHA-3)
│   │   │   ├── vault.py                # EncryptedVault (AES-256-GCM WORM)
│   │   │   ├── signer.py               # ECDSASigner (NIST P-256 SECP256R1)
│   │   │   └── auth.py                 # AuthManager (JWT RBAC, 4 sworn roles)
│   │   ├── vision/                     # Computer Vision & Biometric Layer
│   │   │   ├── frame_extractor.py      # VideoFrameExtractor (uniform keyframe decimation)
│   │   │   ├── detector.py             # ForensicObjectDetector (bounding box + color grounding)
│   │   │   └── gait_engine.py          # BiometricGaitEngine (33 landmarks, 128-D embedding)
│   │   ├── reasoning/                  # Neuro-Symbolic AI & Reasoning Layer
│   │   │   ├── physics_solver.py       # SMTPhysicsSolver (Z3 + Haversine)
│   │   │   ├── causal_sequencer.py     # CausalActionSequencer (movie-script trajectory)
│   │   │   └── graph_rag.py            # GraphRAGPromptBuilder (K-hop 100% citation grounding)
│   │   ├── reporting/                  # Court Dossier Generation
│   │   │   └── pdf_generator.py        # ForensicDossierGenerator (ReportLab PDF)
│   │   ├── cv_biometrics/              # Alias namespace → vision/ (blueprint parity)
│   │   ├── ai/                         # Alias namespace → reasoning/ (blueprint parity)
│   │   └── api/                        # REST & WebSocket Controllers
│   │       ├── deps.py                 # get_orchestrator(), require_roles(), get_db_session()
│   │       └── v1/
│   │           ├── auth_routes.py      # POST /auth/token
│   │           ├── case_routes.py      # CRUD /cases/ (DB-persisted)
│   │           ├── evidence_routes.py  # POST /evidence/weapon, /dna (DB-persisted)
│   │           ├── report_routes.py    # POST /reports/generate-dossier, GET /download/{id}
│   │           └── ws_routes.py        # WebSocket /ws/live-events
│   ├── harness/                        # CHRONOS Forensic Simulation & Evaluation Harness
│   │   ├── scenario_generator.py       # ScenarioGenerator (armed robbery + homicide)
│   │   ├── daubert_benchmark.py        # DaubertBenchmarkRunner (async, N cases)
│   │   └── red_team.py                 # RedTeamStressTester (5 attack vectors)
│   └── tests/                          # 67 passing tests
│       ├── test_db/                    # ✅ NEW: DB persistence tests (in-memory SQLite)
│       │   └── test_repositories.py    # 6 tests: CaseRepo, EvidenceRepo, TimelineEvent
│       ├── test_api/                   # FastAPI integration tests
│       ├── test_domain/                # OOP domain model tests
│       ├── test_dsa/                   # DSA algorithm tests
│       ├── test_security/              # Crypto vault & JWT tests
│       ├── test_vision/                # CV & gait engine tests
│       ├── test_reasoning/             # SMT, GraphRAG, causal sequencer tests
│       ├── test_reporting/             # PDF dossier generation tests
│       └── test_harness/              # Simulation harness tests
└── frontend-pwa/                       # React/TypeScript Progressive Web App (planned)
    ├── public/
    │   └── manifest.json               # PWA configuration & service worker
    └── src/
        ├── components/                 # Camera, Audio Recorder, Video Player, Graph View, Timeline
        ├── pages/                      # Crime Scene Field View, Lab Desk, Video Forensics, Dossier
        └── services/                   # Offline IndexedDB sync & REST client
```

---

## 11. Step-by-Step Development Roadmap

---

## 12. System Loopholes, Failure Modes & Engineering Mitigations

To maintain high academic integrity and defensibility in courtroom environments, the system anticipates real-world edge cases and failure modes:

---

## 13. Advanced Architectural Improvisations for Precision & Accuracy

To elevate the system from basic heuristic analysis to **courtroom-grade forensic precision**, the following architectural mechanisms are embedded into the engine:

| Precision Improvisation | Engineering Mechanism | Impact on Accuracy |
| :--- | :--- | :--- |
| **1. GraphRAG Subgraph Injection** | Extracts local topological subgraphs and feeds structured triples with text chunks to LLM. | Eliminates relational hallucinations in complex multi-hop suspect trails. |
| **2. Deterministic SMT Physics Solver** | Z3 Theorem Prover / Haversine distance engine calculates exact travel speed & time bounds. | Prevents LLM mathematical errors when testing spatial-temporal alibis. |
| **3. Adversarial Multi-Agent Debate** | Dual-agent dialectic: Prosecution Agent vs. Defense / Skeptic Agent with Judge synthesis. | Eliminates investigator confirmation bias and tests alternative hypotheses. |
| **4. Tree-of-Thoughts (ToT) Pruning** | Explores branching crime theories and deterministically prunes contradictory paths. | Prevents compounding errors along a single linear reasoning chain. |
| **5. Post-Generation Citation Guardrail** | Interceptor inspects all citations, checking SHA-256 hashes and line offsets before release. | Enforces 100% evidentiary grounding; zero ungrounded assertions allowed. |
| **6. Vision-Language Temporal Video Grounding** | Keyframe sampling + OpenCLIP / YOLOv11 detector maps natural language queries (*"red car"*) to exact video timestamps. | Enables sub-second visual search across hours of multi-camera CCTV footage without manual scrubbing. |
| **7. Biometric Gait & Stride Re-Identification** | 3D skeletal pose estimator + GaitSet metric learning re-identifies masked/hooded suspects from walking cadence and posture. | Solves cases where suspects disguise their faces; provides 90%+ biometric identification certainty. |
| **8. Causal Action Trajectory Sequencer** | Merges Min-Heap timeline with Graph topological traversal and SMT velocity calculation to reconstruct the chronological sequence of criminal actions. | Generates a complete, causal step-by-step movie-script narrative and mathematically interpolates unfilmed camera blind spots. |
| **9. Evidentiary Reliability Weighting** | Calibrated Bayesian confidence weighting (DNA: 0.99, Ballistics: 0.95, CCTV: 0.85, Eyewitness: 0.50). | Prevents weak rumors or hearsay from outweighing hard empirical lab proof. |




---


## 14. Comprehensive Data Protection & Security Architecture

Because forensic investigations handle highly sensitive criminal dossiers, victim autopsy reports, biological profiles, and digital device extractions, the system enforces **Defense-in-Depth** complying with **ISO/IEC 27037**, **NIST SP 800-86**, and **CJIS Security Policy**:

```
+--------------------------------------------------------------------------------------------------+
|                            CHRONOS 5-TIER DATA PROTECTION MATRIX                                 |
+--------------------------------------------------------------------------------------------------+
| 1. DATA AT REST (Vault & DB)     : AES-256-GCM Envelope Encryption with Master KMS Key Isolation |
| 2. DATA IN TRANSIT (API & PWA)   : TLS 1.3 + Certificate Pinning + Pre-Upload SHA-256 Bitstream  |
| 3. DATA ON MOBILE FIELD DEVICES  : W3C WebCrypto API + Biometric Lock + Auto-Purge upon Sync     |
| 4. DATA IN USE & AI PROCESSING   : Automated PII & Bystander Redaction + Zero-Data-Retention (ZDR)|
| 5. DATA IN CUSTODY (Integrity)   : Cryptographic Merkle-DAG + ECDSA Asymmetric Digital Signatures|
+--------------------------------------------------------------------------------------------------+
```

---

## 15. Human-in-the-Loop (HITL) Oversight & Legal Attestation Protocol

In compliance with the **EU AI Act (High-Risk AI Governance)**, **NIST AI Risk Management Framework**, and the **Sixth Amendment Confrontation Clause**, Project CHRONOS is engineered as an **Autonomous Decision-Support Copilot (Level-4 Forensic Autonomy)**:

```
+--------------------------------------------------------------------------------------------------+
|                            CHRONOS HUMAN-IN-THE-LOOP (HITL) WORKFLOW                             |
+--------------------------------------------------------------------------------------------------+
| 1. AUTONOMOUS AI ENGINE (95% WORKLOAD) : Graph correlation, timeline synthesis, alibi solving,   |
|                                          adversarial debate, and automated dossier drafting.     |
| 2. HUMAN EXPERT OVERSIGHT (5% WORKLOAD): Sworn officer validation, lead approval, and legal sign-off.|
+--------------------------------------------------------------------------------------------------+
```

---

## 16. Latency Analysis & Performance Optimization Matrix

To maintain real-time field responsiveness and low query latency across multi-modal evidence pipelines, the engine enforces strict sub-second performance budgets:

| Subsystem | Potential Bottleneck | Unoptimized Latency | Optimized Real-Time Latency | Architectural Optimization Applied |
| :--- | :--- | :--- | :--- | :--- |
| **1. Multi-Modal Video & 3D Pose Processing** | Synchronous 4K frame extraction & pose skeletonization on HTTP request thread. | $45.0\text{ s} - 120.0\text{ s}$ (Server freezes) | **$< 25\text{ ms}$** (Instant `202 Accepted`) | Decoupled Async Worker Pool (`WorkerPool`) with WebSockets live progress streaming. |
| **2. Mobile PWA Hash & Face Blur** | Single-threaded JavaScript hashing & canvas manipulation blocking main thread. | $2.5\text{ s} - 4.0\text{ s}$ (UI drops frames) | **$< 16\text{ ms}$** (Guaranteed 60 FPS) | Offloaded to background **Web Worker threads** with progressive hardware feature detection. |
| **3. Timeline Event Sorting** | $O(N \log N)$ sorting of 100,000+ multi-modal events across disjoint databases. | $4.2\text{ s}$ (Database sort queries) | **$< 15\text{ ms}$** | Custom **$K$-Way Min-Heap Priority Queue** in-memory stream merger. |
| **4. Multi-Hop Suspect Graph Traversal** | Deep nested relational SQL JOINs across 50,000 evidence nodes. | $3.8\text{ s} - 8.5\text{ s}$ | **$< 8\text{ ms}$** | Custom **Hetero-Temporal Graph (HT-FG)** with in-memory adjacency lists & BFS/Dijkstra. |
| **5. Tamper Proof Cryptographic Audit** | Recalculating entire chain of custody hash list linearly. | $1.2\text{ s}$ | **$< 2\text{ ms}$** | Custom **$O(\log N)$ Merkle-DAG Tree** with incremental root re-hashing. |
| **6. Serial / IOC Threat Matching** | Full-table SQL regex scans across 1,000,000+ stolen serials & malware IOCs. | $1.8\text{ s}$ | **$< 1\text{ ms}$** | Custom **Trie Prefix Matcher** with $O(K)$ lookup time bound. |
| **7. Spatial-Temporal Alibi Verification** | SMT solver non-linear timeout on unbounded coordinate spaces. | $15.0\text{ s} - \infty$ (Hangs) | **$< 120\text{ ms}$** | Bounded Haversine pre-filtering + 250ms deterministic Z3 solver timeout. |
| **8. Field Offline Sync over Patchy 2G/3G** | Network timeout drops entire upload, forcing user to restart from 0%. | Infinite retry loops / dropped data | **Resumable 2MB slices** | Chunked Idempotent Resumable Uploads + Dead-Letter Queue (DLQ) with exponential backoff. |

---


## 17. Hallucination Prevention & Zero-Fabrication Shield

In forensic intelligence and criminal prosecution, AI hallucination is fatal to courtroom admissibility. Project CHRONOS implements a **5-Layer Neuro-Symbolic Anti-Hallucination Shield**:

```
+--------------------------------------------------------------------------------------------------+
|                            CHRONOS 5-LAYER ZERO-FABRICATION SHIELD                               |
+--------------------------------------------------------------------------------------------------+
| 1. DETERMINISTIC GRAPH GROUNDING : Facts originate from the DSA Graph, never from LLM memory.   |
| 2. DETERMINISTIC SMT SOLVER (Z3) : Physics, distance, and speed calculations bypass LLM math.    |
| 3. ADVERSARIAL CROSS-EXAMINATION : Defense Agent actively audits and challenges ungrounded leaps.|
| 4. GRAPHRAG STRUCTURAL TRIPLES   : Explicit topological triples eliminate relational ambiguity.  |
| 5. POST-GENERATION GUARDRAIL     : Hard Python interceptor validates SHA-256 hashes & offsets.  |
+--------------------------------------------------------------------------------------------------+
```

### The Citation Guardrail Enforcement Flow
* **Mandatory Citation Format**: Every generated assertion must contain an immutable reference: `[REF: EV-ID, SHA256: HASH, OFFSET: LINE]`.
* **Deterministic Interception**: Before any report is displayed or exported, a Python guardrail cross-checks the citation against the encrypted vault.
* **Automatic Redaction**: Any claim lacking a verified cryptographic hash or valid line reference is automatically redacted and flagged with an evidentiary warning.









