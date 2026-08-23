# Project CHRONOS: System Architecture & Diagrammatic Design Blueprint
> **CHRONOS**: **C**hronological **H**eterogeneous **R**econstruction, **O**bject-oriented **N**etwork **O**rchestration & **S**ynthesis System
> *Comprehensive Visual, Structural, and Component-Level Specifications for Physical & Digital Forensics*
>
> 📊 **Accuracy & Metrics Ledger**: See [`ACCURACY_AND_METRICS_REPORT.md`](ACCURACY_AND_METRICS_REPORT.md) for per-subcomponent test coverage, Daubert benchmark scores, red-team results, and regression baselines.


---

## 📑 Table of Contents
1. [High-Level Master System Architecture Diagram](#1-high-level-master-system-architecture-diagram)
2. [Node Importance & Architectural Necessity Breakdown](#2-node-importance--architectural-necessity-breakdown)
3. [OOP Domain Model: Class & Pattern Hierarchy (UML)](#3-oop-domain-model-class--pattern-hierarchy-uml)
4. [Core Data Structures & Algorithms (DSA) Architecture](#4-core-data-structures--algorithms-dsa-architecture)
5. [Evidence Registration & Cryptographic Hashing Flow (Sequence Diagram)](#5-evidence-registration--cryptographic-hashing-flow-sequence-diagram)
6. [High-Precision Neuro-Symbolic & GraphRAG Pipeline](#6-high-precision-neuro-symbolic--graphrag-pipeline)
7. [Adversarial Multi-Agent Fact-Checking & Alibi Buster Sequence](#7-adversarial-multi-agent-fact-checking--alibi-buster-sequence)
8. [Vision-Language Temporal Video Grounding & CCTV Object Search Sequence](#8-vision-language-temporal-video-grounding--cctv-object-search-sequence)
9. [Biometric Gait Analysis & Masked Suspect Re-Identification Sequence](#9-biometric-gait-analysis--masked-suspect-re-identification-sequence)
10. [Human-in-the-Loop (HITL) Sworn Oversight & Attestation Sequence](#10-human-in-the-loop-hitl-sworn-oversight--attestation-sequence)
11. [PWA Offline-First & Field Mobile Architecture](#11-pwa-offline-first--field-mobile-architecture)
12. [Cryptographic Merkle-DAG Chain of Custody Structure](#12-cryptographic-merkle-dag-chain-of-custody-structure)
13. [Component & Layer Responsibility Matrix](#13-component--layer-responsibility-matrix)
14. [Database Persistence Layer Architecture](#14-database-persistence-layer-architecture)
15. [Vision Engine Architecture — YOLO11n ONNX + MediaPipe Pose](#15-vision-engine-architecture--yolo11n-onnx--mediapipe-pose)
16. [Redis EventBus + Celery Worker Pool Architecture](#16-redis-eventbus--celery-worker-pool-architecture)

---




## 1. High-Level Master System Architecture Diagram

```mermaid
flowchart TB
    subgraph ClientLayer ["1. Presentation & Field PWA Layer (React 19 + TypeScript + Vite)"]
        UI["Field PWA Interface\n(Mobile / Tablet / Desktop)"]
        Cam["HTML5 Camera API\n(Macro Photos & 360 Videos)"]
        AudioRec["Web Audio API\n(Witness & Culprit Voice Statements)"]
        BioTag["Barcode / QR Detector API\n(Physical Bags & DNA Tube Tags)"]
        GPS["Geolocation API\n(Crime Scene Lat/Long Coordinates)"]
        ClientCrypto["WebCrypto API\n(Client-Side SHA-256 Bitstream Hasher)"]
        OffSync["Service Worker & Workbox\n(Background Sync & Queue)"]
        IDB[("IndexedDB (Dexie.js)\nAES-GCM Encrypted Offline Storage")]
        
        UI <--> Cam
        UI <--> AudioRec
        UI <--> BioTag
        UI <--> GPS
        Cam --> ClientCrypto
        AudioRec --> ClientCrypto
        ClientCrypto --> OffSync
        UI <--> OffSync
        OffSync <--> IDB
    end


    subgraph APILayer ["2. Gateway & API Controllers (Python FastAPI)"]
        Router["FastAPI Async Gateway\n(REST & WebSockets)"]
        AuthMid["JWT & Role-Based Access Control\n(Investigator / Lab Tech / Admin)"]
        ValMid["Pydantic v2 Serialization\n& Request Validation"]
        WorkerPool["Async Background Worker Pool\n(Decoupled Keyframe & Pose Extraction)"]
        
        Router --> AuthMid --> ValMid
        ValMid --> WorkerPool
    end

    subgraph MasterOrchestration ["3. CHRONOS Master Workflow & Agent Orchestrator"]
        Orchestrator["Master Investigation Orchestrator\n(Temporal Workflow & Execution State Machine)"]
        TaskRouter["Agent & Pipeline Dispatcher\n(Coordinates Ingestion, Graph, AI & Legal Loops)"]
        EventBus["Asynchronous Event Bus & WebSockets\n(Pub/Sub for Real-Time Case Updates)"]
        
        Orchestrator <--> TaskRouter
        Orchestrator <--> EventBus
        WorkerPool <--> Orchestrator
    end

    subgraph CoreEngine ["4. Core OOP Domain & Custom DSA Engine"]
        Domain["OOP Domain Models\n(Physical, Biological & Digital Evidence, Cases)"]
        StateM["State Machine Pattern\n(Chain of Custody Transitions)"]
        
        subgraph DSA_Block ["Custom DSA Algorithms (From Scratch)"]
            HTG["Hetero-Temporal Graph (HT-FG)\n(Adjacency Lists & BFS/Dijkstra)"]
            MHeap["Min-Heap Priority Queue\n(Multi-Stream Timeline Merger)"]
            MDAG["Merkle-DAG Ledger\n(Tamper-Proof Audit Tree)"]
            TrieM["Trie Prefix Tree\n(Serial & IOC Matcher)"]
            DSU_M["Disjoint Set Union (DSU)\n(Identity & Alias Clusterer)"]
        end
        
        Domain <--> StateM
        Domain <--> DSA_Block
    end

    subgraph HighPrecisionAI ["5. High-Precision Neuro-Symbolic AI, Video Forensics & Biometric Layer"]
        subgraph VideoAndBiometrics ["Vision-Language Video & Biometric Gait Grounding"]
            VideoCV["Forensic Video Engine\n(Keyframe Sampler + YOLOv11 Object Grounder)"]
            GaitEngine["Biometric Gait Analysis Engine\n(3D Pose Skeletonizer + Kinematic Stride Matcher)"]
            VideoVector[("Time-Indexed Frame & Gait Vector Store\n(OpenCLIP / GaitSet Embeddings)")]
            
            VideoCV <--> VideoVector
            GaitEngine <--> VideoVector
        end

        subgraph DualRetrieval ["Dual Hybrid Knowledge Extraction"]
            V_RAG[("ChromaDB / Qdrant\nDense Vector Store")]
            G_RAG["GraphRAG Subgraph Injector\n(Topological Structural Triples)"]
            HierChunk["Parent-Child Hierarchical Chunking\n(High-Recall Indexer)"]
        end

        subgraph PrecisionEngines ["Deterministic Verification & Causal Engines"]
            SMT_Solver["Deterministic SMT Physics Solver\n(Z3 / Haversine Distance/Speed Engine)"]
            CausalSequencer["Causal Action Sequencer\n(Crime Trajectory Synthesizer & Gap Interpolator)"]
            ToT_Engine["Tree-of-Thoughts (ToT) Engine\n(Hypothesis Branching & Pruning)"]
            Rel_Weight["Evidentiary Reliability Calibrator\n(DNA: 0.99, CCTV: 0.85, Witness: 0.50)"]
            
            SMT_Solver --> CausalSequencer
        end

        subgraph AdversarialDebate ["Adversarial Multi-Agent Debate & Legal Review Loop"]
            Agent_Pros["Prosecution Agent\n(Builds Accusation Hypotheses)"]
            Agent_Def["Defense / Skeptic Agent\n(Hunts for Inconsistencies & Alibis)"]
            Agent_Legal["Legal & Constitutional Compliance Agent\n(Warrant Scope, Search & Seizure, FRE 902/65B, Privacy)"]
            JudgeAgent["Chief Forensic Synthesizer Agent\n(Consensus & Adjudication)"]
        end
        
        CitationGuard["Post-Generation Citation Guardrail\n(SHA-256 Hash & Offset Interceptor)"]

        VideoAndBiometrics --> AdversarialDebate
        DualRetrieval --> AdversarialDebate
        PrecisionEngines --> AdversarialDebate
        AdversarialDebate --> CitationGuard
    end

    subgraph HITL_Layer ["6. Human-in-the-Loop (HITL) Sworn Oversight & Attestation Gate"]
        HumanOfficer["Field Officer Review\n(Approves On-Scene Tags & GPS)"]
        HumanDetective["Lead Detective Gate\n(Validates AI Contradiction & Authorizes Warrants)"]
        HumanExaminer["Chief Medical / Forensic Examiner\n(Applies Cryptographic ECDSA Attestation Signature)"]
        
        HumanOfficer --> HumanDetective --> HumanExaminer
    end

    subgraph HarnessLayer ["7. CHRONOS Forensic Simulation & Evaluation Harness"]
        Harness["Automated Evaluation & Benchmark Harness\n(Daubert Standard Empirical Validator)"]
        ScenarioInjector["Synthetic Crime Scenario Generator\n(Robbery, Homicide, Insider Exfiltration)"]
        MetricsEngine["Forensic Accuracy & Precision Evaluator\n(FAR, Recall, Grounding Score, Latency)"]
        RedTeamEngine["Adversarial Stress-Testing Engine\n(Corrupted EXIF, Clock Skew, Tainted Warrants)"]
        
        Harness --> ScenarioInjector --> MetricsEngine
        Harness --> RedTeamEngine --> MetricsEngine
    end

    subgraph Persistence ["8. Tiered Storage & Evidence Vault Layer"]
        SQLiteDB[("SQLite / PostgreSQL\n(SQLAlchemy Async ORM)\nCases, Evidence, Custody Logs,\nTimeline Events")]
        BlobStore[("Encrypted File Vault\n(AES-256-GCM WORM)\nPhotos, Audio, Raw Logs")]
        ColdWORM[("Cold WORM Vault (Object Lock)\n(25-Year Tamper-Proof Evidence Retention)")]
        AuditLog[("Cryptographic Audit Chain\n(Signed Merkle Roots)")]
        CaseRepo["CaseRepository\n(Async CRUD + seal_for_court)"]
        EvidRepo["EvidenceRepository\n(Async CRUD + custody log + timeline)"]

        SQLiteDB --- CaseRepo
        SQLiteDB --- EvidRepo
    end

    ClientLayer <== "HTTPS / WSS" ==> APILayer
    ValMid --> Orchestrator
    Orchestrator <--> CoreEngine
    Orchestrator <--> HighPrecisionAI
    HighPrecisionAI --> HITL_Layer
    HITL_Layer --> Orchestrator
    Orchestrator <--> Persistence
    HarnessLayer <--> Orchestrator



```

---

## 2. Node Importance & Architectural Necessity Breakdown

Every component in the architecture has a mission-critical forensic role. The table below details **why each node exists, what it does, and what fails if it is removed**:

```
+--------------------------------------------------------------------------------------------------+
|                            LAYER 1: PRESENTATION & FIELD PWA LAYER                               |
+--------------------------------------------------------------------------------------------------+
```

| Node Name | Architectural Role | Why It Is Crucial (Necessity) | What Fails If Removed |
| :--- | :--- | :--- | :--- |
| **`UI` (Field PWA Interface)** | Unified mobile and desktop web interface. | Provides field detectives on smartphones and forensic lab technicians on desktop computers with a single, responsive app. | Field officers cannot access the system at physical crime scenes. |
| **`Cam` (HTML5 Camera API)** | Live macro photo & 360 walkthrough video capture. | Captures authentic, unedited hardware photos and video walkthroughs of physical crime scenes. | Pre-edited or fake gallery photos could be uploaded; crime scene geometry cannot be documented. |
| **`AudioRec` (Web Audio API)** | Live on-scene voice statement recording. | Records high-fidelity audio statements from eyewitnesses, suspects, and victims directly on scene. | Crucial preliminary witness recollections and on-scene confessions are forgotten or lost. |
| **`BioTag` (Barcode / QR Detector API)** | Scans evidence bags & sterile DNA tube barcodes. | Binds physical evidence bags and DNA tubes to digital records instantaneously via hardware camera. | Misplaced physical tubes or mislabeled evidence bags lead to fatal evidence mix-ups in court. |
| **`GPS` (Geolocation API)** | Real-time crime scene coordinate capture. | Binds latitude and longitude to physical evidence bags at the exact moment of collection. | Evidence location cannot be proved in court; spatial alibi verification becomes impossible. |
| **`ClientCrypto` (WebCrypto API)** | Client-side SHA-256 bitstream hasher. | Generates immutable SHA-256 cryptographic fingerprints on mobile devices before network transmission. | Data altered in transit between phone and server goes undetected. |
| **`OffSync` (Service Worker)** | Background synchronization & network resilience. | Enables the app to work seamlessly in rural zones, basements, or crime scenes with zero cellular reception. | Officers lose all unsynced data if mobile signal drops. |
| **`IDB` (IndexedDB / Dexie.js)** | AES-GCM encrypted local browser database. | Temporarily buffers captured evidence photos, videos, custody signatures, and notes until connection is restored. | Mobile browser crash causes complete loss of freshly collected crime scene data. |


```
+--------------------------------------------------------------------------------------------------+
|                             LAYER 2: GATEWAY & API CONTROLLERS                                   |
+--------------------------------------------------------------------------------------------------+
```

| Node Name | Architectural Role | Why It Is Crucial (Necessity) | What Fails If Removed |
| :--- | :--- | :--- | :--- |
| **`Router` (FastAPI Gateway)** | Asynchronous REST & WebSocket gateway. | Manages high-throughput evidence submissions and broadcasts live updates when evidence states change. | System cannot handle concurrent evidence streaming from multiple field units. |
| **`AuthMid` (JWT & RBAC Middleware)** | Cryptographic authentication & role-based access. | Enforces strict legal boundaries: only Lead Investigators can modify case files; lab techs can only submit analysis reports. | Unauthorized officers could view sealed cases or alter evidence records, violating chain of custody laws. |
| **`ValMid` (Pydantic v2 Serialization)** | Strict schema validation & type enforcement. | Guarantees incoming payloads adhere to strict immutable schemas before hitting domain logic. | Malformed JSON or corrupted payloads crash backend services and corrupt data integrity. |
| **`WorkerPool` (Async Worker Pool)** | Background worker queue for heavy CV & AI compute. | Offloads 4K video frame sampling, 3D pose extraction, and embedding generation from the HTTP loop. | Synchronous heavy processing blocks the REST API, freezing the application for all field officers. |


```
+--------------------------------------------------------------------------------------------------+
|                   LAYER 3: CHRONOS MASTER WORKFLOW & AGENT ORCHESTRATOR                          |
+--------------------------------------------------------------------------------------------------+
```

| Node Name | Architectural Role | Why It Is Crucial (Necessity) | What Fails If Removed |
| :--- | :--- | :--- | :--- |
| **`Orchestrator` (Master State Controller)** | Central nervous system; manages the temporal case execution state machine. | Sequences multi-step workflows (Ingestion $\rightarrow$ Hashing $\rightarrow$ Graph Construction $\rightarrow$ Adversarial Multi-Agent Debate $\rightarrow$ Legal Audit $\rightarrow$ Dossier Synthesis). | Subsystems operate in chaotic silos; agents cannot coordinate dependencies or know when an alibi check is finished. |
| **`TaskRouter` (Agent Dispatcher)** | Dynamic task routing and pipeline scheduler. | Dispatches evidence payloads to the exact specialized agent (e.g. sends ballistics reports to Correlation Agent and search warrants to Legal Compliance Agent). | Every agent would receive irrelevant raw data, causing extreme token bloat and processing bottlenecks. |
| **`EventBus` (Asynchronous Pub/Sub)** | Real-time event streaming across workers. | Broadcasts live WebSocket alerts when a new contradiction is flagged, an evidence hash fails, or an alibi is broken. | Frontend UI remains static; investigators have to manually refresh to see live forensic discoveries. |

```
+--------------------------------------------------------------------------------------------------+
|                        LAYER 4: CORE OOP DOMAIN & CUSTOM DSA ENGINE                              |
+--------------------------------------------------------------------------------------------------+
```

| Node Name | Architectural Role | Why It Is Crucial (Necessity) | What Fails If Removed |
| :--- | :--- | :--- | :--- |
| **`Domain` (OOP Models)** | Encapsulates domain logic (`BaseEvidence`, `PhysicalEvidence`, `DigitalEvidence`, `Case`). | Organizes complex real-world forensic concepts into clean, extensible, type-safe class hierarchies. | Spaghetti code; impossible to distinguish physical properties (dimensions/lockers) from digital ones (pcap/macb). |
| **`StateM` (State Pattern Machine)** | Enforces the legal Chain of Custody lifecycle. | Ensures evidence transitions strictly in legal order (`COLLECTED` $\rightarrow$ `VAULT` $\rightarrow$ `LAB` $\rightarrow$ `COURT`). | Evidence could skip intake and be illegally presented in court without vault verification. |
| **`HTG` (Hetero-Temporal Graph)** | Directed Acyclic Graph (DAG) for crime entities. | Connects physical items (`Weapon`), digital clues (`Phone Call`), actors (`Suspect`), and places (`Scene`) in a multi-hop web. | System cannot solve multi-hop crimes (e.g. connecting a suspect to a weapon via an intermediate vehicle). |
| **`MHeap` (Min-Heap Priority Queue)** | $O(\log N)$ chronological event merger. | Merges thousands of events from CCTV, autopsies, smart locks, and phone logs into a clean, unified chronological storyline. | Timeline reconstruction takes hours of manual sorting; events from different devices appear out of order. |
| **`MDAG` (Merkle-DAG Ledger)** | Cryptographic tamper-evident audit tree. | Hashes every custody transfer and file modification into an immutable directed tree. | Corrupt insiders could alter evidence timestamps or swap files without leaving a trace. |
| **`TrieM` (Trie Prefix Matcher)** | Rapid $O(K)$ serial number & IOC lookup. | Matches 100,000+ stolen gun serials, VINs, and malware IP addresses in sub-millisecond time. | Linear search across massive IOC databases slows the system down to a crawl. |
| **`DSU_M` (Disjoint Set Union)** | Identity resolution & alias clustering. | Merges multiple phone numbers, car plates, and aliases belonging to the same unknown suspect into one profile. | Disconnected clues left by the same criminal remain unlinked. |

```
+--------------------------------------------------------------------------------------------------+
|               LAYER 5: HIGH-PRECISION NEURO-SYMBOLIC AI & GRAPHRAG LAYER                         |
+--------------------------------------------------------------------------------------------------+
```

| Node Name | Architectural Role | Why It Is Crucial (Necessity) | What Fails If Removed |
| :--- | :--- | :--- | :--- |
| **`VideoCV` (Forensic Video Engine)** | Keyframe extractor & YOLOv11/OpenCLIP object detector. | Analyzes multi-hour CCTV footage, detecting vehicles, colors, weapons, and persons, returning exact timestamp intervals. | Detectives must manually scrub through hundreds of hours of video footage to find a suspect vehicle. |
| **`GaitEngine` (Biometric Gait Recognizer)** | 3D skeletal pose estimator & kinematic stride matcher. | Identifies masked/disguised perpetrators by extracting walking cadence, stride length, and joint kinematics from night CCTV. | Suspects wearing ski masks and hoodies remain completely unidentifiable when faces are hidden. |
| **`VideoVector` (Time-Indexed Frame Vector Store)** | Temporal vector index for visual frame embeddings. | Enables natural language visual queries (*"Show me the red car in the CCTV footage"*), jumping instantly to matching frame timestamps. | Visual evidence cannot be searched via natural language; disconnected from AI reasoning. |
| **`V_RAG` (Dense Vector Store)** | Semantic text & image retrieval. | Enables natural language searching across autopsy PDFs, ballistics reports, and witness transcripts. | Search fails whenever exact keywords differ (e.g., searching "handgun" misses "revolver"). |


| **`G_RAG` (GraphRAG Subgraph Injector)** | Injects topological graph triples into LLM prompts. | Provides the AI with explicit, multi-hop relationship facts (`[Mark] -> (owns) -> [Car] -> (seen_at) -> [01:10]`). | The LLM hallucinates non-existent relationships or misses multi-hop clues. |
| **`HierChunk` (Parent-Child Chunker)** | Small child token search with full parent context. | Finds tiny details (e.g., a specific bullet serial number) while providing the entire page context to the AI. | Short chunks lack context; large chunks dilute small, crucial forensic numbers. |
| **`SMT_Solver` (Z3 Physics Solver)** | Deterministic speed/distance/time verification. | Mathematically calculates whether a suspect could physically travel from Point A to Point B during the crime window. | The LLM produces flawed arithmetic, validating false alibis or making wrong accusations. |
| **`CausalSequencer` (Crime Trajectory Synthesizer)** | Predicts step-by-step sequence of criminal actions and fills camera blind spots. | Synthesizes a coherent, causal movie-script timeline (`[Arrive] -> [Break-in] -> [Shoot] -> [Loot] -> [Escape]`) and calculates physics bounds across unfilmed minutes. | Investigators see disconnected timestamps without understanding the true causal progression of the crime. |
| **`ToT_Engine` (Tree-of-Thoughts)** | Branching crime hypothesis explorer. | Evaluates multiple crime theories in parallel (Robbery vs Murder vs Staged Scene) and prunes invalid ones. | Single-track AI gets trapped in the first assumption it makes (tunnel vision). |

| **`Rel_Weight` (Reliability Calibrator)** | Source reliability weighting ($0.0 - 1.0$). | Mathematically weights DNA (0.99) higher than vague eyewitness memory (0.50). | Weak rumors are treated with equal weight to incontrovertible scientific lab proof. |
| **`Agent_Pros` (Prosecution Agent)** | Builds investigative prosecution hypotheses. | Proactively hunts for incriminating linkages, weapon ownership, and digital footprints. | Investigation lacks direction and fails to assemble a cohesive theory of the crime. |
| **`Agent_Def` (Defense/Skeptic Agent)** | Searches for reasonable doubt and alternative theories. | Actively searches for alibis, broken custody links, or alternative suspects to test the prosecution's case. | System develops severe confirmation bias, framing innocent suspects. |
| **`Agent_Legal` (Legal & Constitutional Compliance Agent)** | Audits search warrants, Miranda rights, FRE 902/65B admissibility & privacy laws. | Identifies "Fruit of the Poisonous Tree" illegal searches, verifies chain-of-custody statutory compliance, redacts non-involved bystander PII, and maps facts to penal codes. | Illegally seized evidence or flawed custody leads to entire cases being thrown out in court. |
| **`JudgeAgent` (Chief Synthesizer)** | Adjudicates consensus between prosecution, defense & legal counsel. | Evaluates the debate and only admits legally compliant, battle-tested conclusions into the dossier. | Reports contain unverified hypotheses, inadmissible evidence, and speculative conclusions. |
| **`CitationGuard` (Citation Guardrail)** | Cryptographic hash & line offset validator. | Intercepts the generated report, verifies that every citation points to a real SHA-256 hash in the database, and redacts ungrounded claims. | AI hallucinations slip into courtroom documents, destroying the prosecution's credibility. |

```
+--------------------------------------------------------------------------------------------------+
|               LAYER 6: CHRONOS FORENSIC SIMULATION & EVALUATION HARNESS                          |
+--------------------------------------------------------------------------------------------------+
```

| Node Name | Architectural Role | Why It Is Crucial (Necessity) | What Fails If Removed |
| :--- | :--- | :--- | :--- |
| **`Harness` (Evaluation Suite)** | Automated empirical test harness satisfying the legal *Daubert Standard*. | Evaluates the entire forensic engine against standardized, reproducible ground-truth crime scenarios. | The platform cannot scientifically prove its accuracy in academic papers or legal certifications. |
| **`ScenarioInjector` (Synthetic Crime Injector)** | Injects complex multi-modal test scenarios (Homicide, Robbery, Insider Exfiltration). | Provides reproducible benchmarking data with known ground-truth suspects, timestamps, and evidence bags. | Developers cannot test edge cases without real-world police crime data. |
| **`MetricsEngine` (Precision & Accuracy Evaluator)** | Calculates quantitative forensic metrics (Precision, Recall, False Accusation Rate, Grounding Fidelity). | Provides rigorous empirical validation numbers needed for research publications (IEEE, ACM, DFRWS). | Claims of system accuracy remain subjective and unquantified. |
| **`RedTeamEngine` (Adversarial Stress-Tester)** | Injects corrupted EXIF data, drifted timestamps, forged alibis, and prompt injection attacks. | Stresses the system against adversarial hacking attempts, clock drift, and corrupted evidence. | System fails silently when deployed in messy, hostile real-world crime environments. |

```
+--------------------------------------------------------------------------------------------------+
|                        LAYER 7: STORAGE & EVIDENCE VAULT LAYER                                   |
+--------------------------------------------------------------------------------------------------+
```

| Node Name | Architectural Role | Why It Is Crucial (Necessity) | What Fails If Removed |
| :--- | :--- | :--- | :--- |
| **`SQLiteDB / PostgreSQL` (Async ORM)** | Durable relational store for `CaseORM`, `EvidenceORM`, `CustodyTransferORM`, `TimelineEventORM`. | Survives server restarts; all cases, evidence, custody chains, and timeline events are persisted and restored via `rebuild_from_db()` on every startup. Without this, all forensic state is lost whenever the FastAPI process is stopped. | Every restart wipes all registered cases, ingested evidence, and sealed Merkle roots — a catastrophic data loss in a live investigation. |
| **`CaseRepository` / `EvidenceRepository`** | Async CRUD layer between orchestrator and database. | Provides type-safe, session-scoped async queries (`get_by_case_number`, `seal_for_court`, `list_timeline_by_case`) without exposing raw SQL to route handlers. | Routes access the DB directly with raw queries, bypassing transaction safety and making DB logic untestable in isolation. |
| **`BlobStore` (Encrypted Asset Vault)** | Secure AES-256-GCM WORM storage for binary evidence files. | Stores multi-gigabyte crime scene photos, CCTV videos, and phone extractions with WORM immutability protection. | High-resolution forensic media cannot be stored or retrieved. |
| **`AuditLog` (Cryptographic Audit Chain)** | Immutable append-only log of signed Merkle roots. | Provides a legally admissible record of every action taken in the system since case creation. | Defense attorneys can argue evidence logs were tampered with or modified after the fact. |

---


## 3. OOP Domain Model: Class & Pattern Hierarchy (UML)

```mermaid
classDiagram
    %% Abstract Base Class
    class BaseEvidence {
        <<abstract>>
        +String evidence_id
        +String case_id
        +String title
        +String description
        +DateTime timestamp_found
        +GeoLocation location_gps
        +String collector_id
        +String sha256_hash
        +EvidenceState current_state
        +Float reliability_coefficient
        +compute_hash()* String
        +verify_integrity() Boolean
        +transition_state(EvidenceState next_state)
    }

    %% Physical Evidence Branch
    class PhysicalEvidence {
        +String barcode_tag_id
        +String storage_locker_num
        +Dimensions physical_dimensions
        +String photo_attachment_uri
        +LabAnalysisStatus lab_status
        +inspect_condition()
    }

    class WeaponEvidence {
        +String weapon_type
        +String caliber_or_blade_length
        +String serial_number
        +Boolean is_firing_pin_matched
    }

    class BiologicalEvidence {
        +String sample_type
        +String victim_or_suspect_donor
        +String dna_profile_hash
        +Float temperature_storage_celsius
        +String codis_match_id
        +verify_cold_chain() Boolean
    }

    class DocumentEvidence {
        +String document_type
        +Boolean is_handwritten
        +String extracted_text_ocr
    }

    %% Digital Evidence Branch
    class DigitalEvidence {
        +String source_device_type
        +String file_format
        +Integer byte_size
        +MACBTimestamps macb_metadata
        +String raw_file_path
        +extract_telemetry()
    }

    class LogEvidence {
        +String log_facility
        +Integer line_count
        +List~LogEntry~ parsed_entries
    }

    class CCTVVideoEvidence {
        +String camera_id
        +Duration video_duration
        +Integer frame_count
        +Float fps
        +List~TimeIndexedFrame~ keyframes
        +List~DetectedObject~ detected_objects
        +search_objects_nl(String query) List~TimestampInterval~
        +extract_frame_thumbnail(Float timestamp) String
    }


    class CallRecordEvidence {
        +String caller_msisdn
        +String receiver_msisdn
        +String cell_tower_id
        +Duration call_duration
    }

    %% Case & Chain of Custody
    class Case {
        +String case_id
        +String case_title
        +CaseStatus status
        +DateTime created_at
        +List~BaseEvidence~ evidence_items
        +List~Investigator~ assigned_team
        +add_evidence(BaseEvidence item)
        +generate_dossier()
    }

    class ChainOfCustody {
        +String custody_id
        +String evidence_id
        +List~CustodyTransferRecord~ history
        +String current_custodian_id
        +String merkle_root_signature
        +transfer_custody(from_id, to_id, reason)
        +audit_chain_integrity() Boolean
    }

    %% Relationships & Inheritance
    BaseEvidence <|-- PhysicalEvidence
    BaseEvidence <|-- DigitalEvidence
    PhysicalEvidence <|-- WeaponEvidence
    PhysicalEvidence <|-- BiologicalEvidence
    PhysicalEvidence <|-- DocumentEvidence
    DigitalEvidence <|-- LogEvidence
    DigitalEvidence <|-- CCTVVideoEvidence
    DigitalEvidence <|-- CallRecordEvidence

    Case "1" o-- "0..*" BaseEvidence : manages
    BaseEvidence "1" *-- "1" ChainOfCustody : tracks
```

---

## 4. Core Data Structures & Algorithms (DSA) Architecture

```mermaid
graph LR
    subgraph DSA1 ["1. Temporal Priority Queue (Min-Heap)"]
        direction TB
        H1["Event 1: 01:10 (CCTV Car)"] --> H2["Event 2: 01:20 (Alarm Tripped)"]
        H2 --> H3["Event 3: 01:22 (Gunshot Audio)"]
        H3 --> H4["Event 4: 01:25 (Phone Cell Ping)"]
        style H1 fill:#e1f5fe,stroke:#03a9f4
    end

    subgraph DSA2 ["2. Hetero-Temporal Graph (HT-FG)"]
        direction TB
        Node_Suspect["Node: Suspect Mark"] -- "owns (w=1.0)" --> Node_Car["Node: Black Sedan"]
        Node_Car -- "seen_at [01:10] (w=0.85)" --> Node_Scene["Node: Jewelry Store"]
        Node_Scene -- "contains (w=1.0)" --> Node_Gun["Node: 9mm Casing"]
        Node_Gun -- "ballistics_match (w=0.99)" --> Node_Suspect
        style Node_Suspect fill:#fff3e0,stroke:#ff9800
        style Node_Gun fill:#ffebee,stroke:#f44336
    end

    subgraph DSA3 ["3. Trie Prefix Tree (IOC Matcher)"]
        direction TB
        Root["(Root)"] --> T_B["'B'"] --> T_BA["'BA'"] --> T_BAG["'BAG-991' (Weapon Tag)"]
        Root --> T_S["'S'"] --> T_SE["'SE'"] --> T_SER["'SER-88419' (Stolen Gun)"]
        style T_BAG fill:#e8f5e9,stroke:#4caf50
        style T_SER fill:#e8f5e9,stroke:#4caf50
    end

    subgraph DSA4 ["4. Disjoint Set Union (DSU)"]
        direction TB
        P1["Phone: +1-555-0199"] --- RootCluster["Cluster ID: Suspect_Alpha"]
        P2["Car Plate: 7XYZ89"] --- RootCluster
        P3["Alias: 'Ghost'"] --- RootCluster
        style RootCluster fill:#ede7f6,stroke:#673ab7
    end
```

---

## 5. Evidence Registration & Cryptographic Hashing Flow (Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor FieldOfficer as Field Investigator (PWA)
    participant PWA as PWA Frontend (Client)
    participant API as FastAPI Backend Gateway
    participant Domain as OOP Evidence Factory
    participant Merkle as Merkle-DAG Engine
    participant Vault as Encrypted Evidence Vault

    FieldOfficer->>PWA: Capture Evidence Photo + Scan Barcode
    PWA->>PWA: Get GPS Coordinates (HTML5 Geo API)
    PWA->>PWA: Compute Client-Side SHA-256 Bitstream Hash
    
    alt Device is Offline
        PWA->>PWA: Store in IndexedDB (Pending Sync Queue)
    else Device is Online
        PWA->>API: POST /api/v1/evidence (Image, Metadata, ClientHash, GPS)
        API->>Domain: EvidenceFactory.create_evidence(payload)
        Domain->>Domain: Validate Pydantic Schema & Recompute SHA-256
        
        alt Hash Mismatch (Tampering Alert)
            Domain-->>API: 400 Bad Request (Integrity Verification Failed)
            API-->>PWA: Alert: Evidence Image Tampered in Transit!
        else Hash Verified
            Domain->>Merkle: Append Leaf Node (EvidenceHash + Timestamp + GPS + Custodian)
            Merkle->>Merkle: Recompute Root Merkle Hash & Sign
            Domain->>Vault: Store Encrypted Asset & Metadata
            Domain-->>API: 201 Created (EvidenceRegistered + MerkleReceipt)
            API-->>PWA: Show Success + Generated Chain-of-Custody Barcode
        end
    end
```

---

## 6. High-Precision Neuro-Symbolic & GraphRAG Pipeline

```mermaid
flowchart TD
    UserQuery["Investigator Query:\n'Does Suspect Mark have a valid alibi for the murder between 01:15 and 01:45?'"]
    
    subgraph Orchestrator ["Agent Orchestration Layer"]
        AO["Lead Agent Supervisor\n(LangGraph State Controller)"]
    end
    
    subgraph DualKnowledge ["Dual Hybrid Knowledge Extraction"]
        V_RAG[("ChromaDB Vector Store\n(Autopsy & Witness Texts)")]
        G_RAG["GraphRAG Subgraph Injector\n(Deterministic Entity Triples)"]
        HierChunk["Parent-Child Chunker\n(Full-Page Context Injector)"]
    end

    subgraph SymbolicVerification ["Symbolic Mathematical & Temporal Constraints"]
        SMT_Engine["Z3 Physics Solver\n(Distance: 20 mi, Max Speed: 65 mph, Min Time: 18.5 min)"]
        MinHeapTimeline["Min-Heap Timeline Merger\n(01:22 AM Cell Ping, 01:25 AM CCTV)"]
    subgraph AdversarialDebateEngine ["Adversarial Fact-Checking & Legal Audit Loop"]
        ProsAgent["Prosecution Agent:\n- Claims Mark was at crime scene\n- Cites 9mm Casing + 01:22 Cell Ping"]
        DefAgent["Defense Agent:\n- Argues Mark was at Diner 20 mi away\n- Claims phone was left behind"]
        LegalAgent["Legal & Constitutional Agent:\n- Audits 4th Amendment Search Warrant\n- Verifies FRE 902/65B Chain of Custody\n- Checks Miranda & Privacy Redactions"]
        ConsensusCheck{"Adversarial & Legal Check:\nDoes the theory survive defense doubt\nAND meet all constitutional rules?"}
    end

    subgraph OutputGuard ["Grounded Output Verification"]
        CitationVerifier["Citation Guardrail Interceptor\n(Validates SHA-256 & Offsets)"]
        CourtDossier["Court-Admissible AI Intelligence Dossier"]
    end

    UserQuery --> AO
    AO --> V_RAG --> HierChunk --> ProsAgent & DefAgent & LegalAgent
    AO --> G_RAG --> ProsAgent & DefAgent & LegalAgent
    AO --> SMT_Engine & MinHeapTimeline --> ConsensusCheck
    ProsAgent & DefAgent & LegalAgent --> ConsensusCheck
    ConsensusCheck -->|"Approved & Constitutionally Compliant"| CitationVerifier
    CitationVerifier --> CourtDossier
```

---

## 7. Adversarial Multi-Agent Fact-Checking & Alibi Buster Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Detective as Lead Detective
    participant Pros as Prosecution Agent
    participant Def as Defense / Skeptic Agent
    participant SMT as Z3 Physics Solver
    participant Legal as Legal & Constitutional Agent
    participant Judge as Judge Synthesizer Agent

    Detective->>Pros: Evaluate Case Theory against 'Suspect Mark Davis'
    Pros->>Pros: Formulate Accusation (Mark placed at scene during TOD)
    
    Judge->>Def: Cross-Examine Accusation (Hunt for doubts/alibis)
    Def->>SMT: Calculate Feasibility (Diner is 20 mi away; 5 min interval)
    SMT-->>Def: ❌ FEASIBILITY: 0.0% (Requires 240 mph speed)
    Def-->>Judge: Alibi Broken: Travel physically impossible
    
    Judge->>Legal: Audit Evidentiary Admissibility & Constitutional Legality
    Legal->>Legal: Check Search Warrant Scope for Cell Tower Data (Carpenter Rule / 4th Amend)
    Legal->>Legal: Verify Chain of Custody Hash Proofs (FRE 902 / Sec 65B)
    Legal-->>Judge: ✅ LEGAL AUDIT PASSED: Warrant is valid, custody unbroken, bystander PII redacted
    
    Judge-->>Detective: 🚨 UNIFIED VERDICT: Alibi disproved with 99.2% certainty & full constitutional admissibility.
```

---

## 8. Vision-Language Temporal Video Grounding & CCTV Object Search Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Detective as Lead Detective / Video Analyst
    participant UI as Video Forensics Workspace
    participant VideoAPI as Video Query Gateway
    participant VideoEngine as Temporal Video Forensic Engine
    participant FrameStore as Time-Indexed Vector Store
    participant MinHeap as Min-Heap Timeline Synthesizer
    participant Graph as Hetero-Temporal Graph

    Detective->>UI: Natural Language Query: "Show me all occurrences of the red car in the CCTV footage"
    UI->>VideoAPI: POST /api/v1/video/search (query="red car", case_id="CR-2026-881")
    VideoAPI->>VideoEngine: Dispatch Video Grounding Job
    
    VideoEngine->>VideoEngine: Compute OpenCLIP Text Embedding for "red car"
    VideoEngine->>FrameStore: Query Keyframe Embeddings & YOLO Object Bounding Boxes (class='car', color='red')
    FrameStore-->>VideoEngine: Matches Found:
    Note over VideoEngine,FrameStore: • Alley Cam #2: [01:10:14 - 01:10:32] (Confidence: 0.94)<br/>• Main St Cam #5: [01:24:45 - 01:25:10] (Confidence: 0.91)
    
    VideoEngine->>MinHeap: Inject Verified Sightings into Timeline:
    Note over VideoEngine,MinHeap: 01:10:14 - Red Car arrives at Alley<br/>01:24:45 - Red Car flees Main St
    
    VideoEngine->>Graph: Create Temporal Graph Relationship Edges:
    Note over VideoEngine,Graph: [Red Car Plate 7XYZ89] --(seen_at [01:10:14])--> [Alley Cam #2]<br/>[Red Car Plate 7XYZ89] --(seen_at [01:24:45])--> [Main St Cam #5]
    
    VideoEngine-->>VideoAPI: Return Matching Timestamps, Cropped Bounding Boxes, & Clip Segments
    VideoAPI-->>UI: 200 OK (VideoSightingPayload)
    UI-->>Detective: Render Interactive Video Player with Seekable Timestamp Markers & Bounding Box Overlays
    Detective->>UI: Click on 01:24:45 marker -> Video seeks directly to fleeing suspect car
```

---

## 9. Biometric Gait Analysis & Masked Suspect Re-Identification Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Detective as Lead Detective / Video Analyst
    participant UI as Biometric Forensics Workspace
    participant GaitAPI as Biometrics Gateway
    participant GaitEngine as Biometric Gait Analysis Engine
    participant PoseExtractor as 3D Pose Estimator (YOLO-Pose/MediaPipe)
    participant VectorStore as Gait & Video Vector Index
    participant MinHeap as Min-Heap Timeline Synthesizer
    participant Graph as Hetero-Temporal Graph

    Detective->>UI: Selects CCTV Clip of Masked Intruder & Clicks "Perform Biometric Gait Match against Suspect Mark"
    UI->>GaitAPI: POST /api/v1/biometrics/gait-match (video_id="CAM-02", suspect_id="SUSP-001")
    GaitAPI->>GaitEngine: Dispatch Gait Re-Identification Job
    
    GaitEngine->>PoseExtractor: Extract 33 Skeletal Keypoints across 120 Video Frames
    PoseExtractor-->>GaitEngine: Return Joint Angles, Stride Length (1.42m), Cadence (112 spm), & Torso Lean (8.5 deg)
    
    GaitEngine->>GaitEngine: Compute Spatiotemporal Gait Energy Image (GEI) & GaitSet Deep Embedding
    GaitEngine->>VectorStore: Compare Masked Intruder Gait Vector vs. Suspect Mark's Known Daytime Walk Vector
    VectorStore-->>GaitEngine: 🎯 BIOMETRIC MATCH DETECTED (Cosine Similarity: 0.924, Conf: 92.4%)
    
    GaitEngine->>MinHeap: Inject Biometric Identity Sighting Event:
    Note over GaitEngine,MinHeap: 01:22:10 AM - Masked Intruder identified as Suspect Mark (92.4% Gait Match)
    
    GaitEngine->>Graph: Create Probabilistic Entity Link in Graph:
    Note over GaitEngine,Graph: [Masked Intruder #1] --(biometric_gait_match, w=0.92)--> [Suspect Mark Davis]
    
    GaitEngine-->>GaitAPI: Return Kinematic Curves, Stride Metrics, Matching Overlay Video, & Confidence Score
    GaitAPI-->>UI: 200 OK (GaitAnalysisReport)
    UI-->>Detective: Render Side-by-Side 3D Skeleton Wireframe Overlay & Biometric Match Probability (92.4%)
```

---

## 10. Human-in-the-Loop (HITL) Sworn Oversight & Attestation Sequence



```mermaid
sequenceDiagram
    autonumber
    actor Officer as Field Officer / Detective
    participant Copilot as CHRONOS AI Copilot & Orchestrator
    participant LegalAgent as Legal & Compliance Agent
    actor ChiefExaminer as Chief Medical / Forensic Examiner
    participant Merkle as Merkle-DAG Ledger
    participant Court as Courtroom & Prosecution Dossier

    Note over Officer,Copilot: Phase A: On-Scene Ingestion Checkpoint
    Officer->>Copilot: Upload On-Scene Evidence Photo + GPS
    Copilot->>Copilot: Auto-Detect Object ("9mm Glock 19") & Extract Serial
    Copilot-->>Officer: Display Proposed Tag for Human Review
    Officer->>Copilot: ✅ CONFIRM TAG (Field Officer Sign-off)
    Copilot->>Merkle: Append Sealed Evidence Leaf (Signed by Officer ID)

    Note over Officer,Copilot: Phase B: Investigative Lead Approval Checkpoint
    Copilot->>Copilot: Run Min-Heap Timeline + SMT Physics Solver + Graph Triples
    Copilot->>Copilot: Detect Alibi Contradiction (Suspect Speed Impossible)
    Copilot-->>Officer: Present Disproved Alibi as Actionable Hypothesis Lead
    Officer->>Officer: Evaluate Lead & Request Search Warrant
    Officer->>Copilot: ✅ APPROVE HYPOTHESIS FOR FORMAL PROSECUTION

    Note over ChiefExaminer,Court: Phase C: Final Courtroom Attestation Checkpoint
    Copilot->>LegalAgent: Perform 4th Amend & FRE 902/65B Legal Admissibility Audit
    LegalAgent-->>Copilot: Admissibility Verified & PII Redacted
    Copilot->>Copilot: Generate Draft Forensic Dossier with SHA-256 Citations
    Copilot-->>ChiefExaminer: Present Full Dossier for Sworn Human Review
    ChiefExaminer->>ChiefExaminer: Review Ballistics, Autopsy, & Custody Chain
    ChiefExaminer->>Merkle: 🔏 APPLY SWORN DIGITAL SIGNATURE (ECDSA Key)
    Merkle-->>Court: Deliver Legally Admissible, Expert-Attested Court Dossier
```

---

## 11. PWA Offline-First & Field Mobile Architecture

```mermaid
flowchart TB
    subgraph Device ["Mobile / Tablet Device (Field Officer)"]
        UI_Screen["PWA React Screen\n(60 FPS Main UI Thread)"]
        WebWorker["Dedicated Web Worker\n(SHA-256 Hasher & PII Blur Engine)"]
        ServiceWorker["Service Worker (Workbox Engine)"]
        SyncManager["Background Sync & Retry Manager\n(Exponential Backoff: 2s -> 4s -> 8s)"]
        LocalIDB[("IndexedDB (Dexie.js)\n- Pending Uploads\n- Encrypted Cases\n- Unsent Photos")]
        DLQ[("Dead-Letter Queue (DLQ)\n(Failed Items with Officer Alert)")]
    end

    subgraph NetworkCondition ["Network State Detection"]
        Detector{"Is Device Online?"}
    end

    subgraph CloudServer ["Central Forensic Server (FastAPI)"]
        BackendSync["/api/v1/sync/batch-upload\n(Chunked & Resumable 2MB Slices)"]
        ServerDB[("Central Database & Vault")]
    end

    UI_Screen -->|"1. Live Photo / Voice Capture"| WebWorker
    WebWorker -->|"2. Fast Non-Blocking Hashing"| UI_Screen
    UI_Screen -->|"3. Enqueue Evidence Item"| ServiceWorker
    ServiceWorker --> Detector
    
    Detector -->|"NO (Offline in basement)"| LocalIDB
    LocalIDB -->|"Stored safely locally"| UI_Screen
    
    Detector -->|"YES (Connected to 4G/5G/WiFi)"| SyncManager
    LocalIDB -->|"Fetch Sync Queue"| SyncManager
    SyncManager -->|"4. Stream Chunks"| BackendSync
    BackendSync --> ServerDB
    
    SyncManager -->|"Repeated Failure (> 5 retries)"| DLQ
    DLQ -->|"Alert Field Officer"| UI_Screen
```


---

## 12. Cryptographic Merkle-DAG Chain of Custody Structure

```mermaid
graph TD
    subgraph MerkleRootNode ["Root Hash (Current Court-Admissible State)"]
        RootHash["Merkle Root Hash: \n<code>SHA256(H_AB + H_CD)</code>\nSigned by Chief Medical Examiner"]
    end

    subgraph IntermediateNodes ["Intermediate Cryptographic Nodes"]
        H_AB["Branch AB Hash:\n<code>SHA256(Node_A + Node_B)</code>"]
        H_CD["Branch CD Hash:\n<code>SHA256(Node_C + Node_D)</code>"]
    end

    subgraph LeafNodes ["Leaf Evidence Custody Blocks"]
        Node_A["Block A (Scene Collection):\n- Item: 9mm Shell Casing\n- Officer: Badge #402\n- Photo Hash: <code>a1b2...</code>\n- GPS: 37.7749, -122.4194\n- State: SCENE_COLLECTED"]
        Node_B["Block B (Vault Intake):\n- Vault Custodian: Sgt. Miller\n- Locker: #409\n- Time: 03:30 AM\n- State: STORED_IN_VAULT"]
        Node_C["Block C (Lab Transfer):\n- Transferred to: Ballistics Lab\n- Tech: Dr. Aris\n- State: UNDER_LAB_ANALYSIS"]
        Node_D["Block D (Court Exhibit):\n- Checked out for: District Court\n- State: PRESENTED_IN_COURT"]
    end

    RootHash --> H_AB
    RootHash --> H_CD
    H_AB --> Node_A
    H_AB --> Node_B
    H_CD --> Node_C
    H_CD --> Node_D

    style RootHash fill:#f3e5f5,stroke:#8e24aa,stroke-width:2px
    style Node_A fill:#e8f5e9,stroke:#4caf50
    style Node_B fill:#e8f5e9,stroke:#4caf50
    style Node_C fill:#e8f5e9,stroke:#4caf50
    style Node_D fill:#e8f5e9,stroke:#4caf50
```

---

## 13. Component & Layer Responsibility Matrix

| Subsystem | Key Classes / Modules | Core Responsibility |
| :--- | :--- | :--- |
| **Master Orchestration** | `MasterOrchestrator`, `AsyncEventBus`, `AsyncWorkerPool` | Manages end-to-end case execution state machine, dispatches specialized agents, and streams WebSocket events. Write-through persists evidence and timeline events to DB on every ingestion. |
| **Domain OOP** | `BaseEvidence`, `PhysicalEvidence`, `BiologicalEvidence`, `DigitalEvidence`, `Case`, `ChainOfCustody` | Encapsulates domain rules, state transitions (5-stage State Pattern), polymorphic behaviors, and data validation. |
| **Custom DSA Engine** | `HeteroTemporalGraph`, `MinHeap`, `MerkleDAG`, `Trie`, `DisjointSetUnion` | High-efficiency event sorting ($O(\log N)$), relationship graph traversals (BFS/K-hop), $O(\alpha N)$ alias clustering, and tamper verification ($O(\log N)$ Merkle proofs). |
| **Cryptographic Security** | `BitstreamHasher`, `EncryptedVault`, `ECDSASigner`, `AuthManager` | 64KB-chunked streaming SHA-256/SHA-3, AES-256-GCM WORM vault, NIST P-256 ECDSA signing, JWT RBAC with 4 sworn roles. |
| **Database Persistence** | `CaseORM`, `EvidenceORM`, `CustodyTransferORM`, `TimelineEventORM`, `CaseRepository`, `EvidenceRepository` | Durable async SQLAlchemy persistence (SQLite dev / PostgreSQL prod). `rebuild_from_db()` restores full DSA in-memory state on server restart. All routes inject `AsyncSession` via `get_db_session()`. |
| **Vision & Biometrics** | `VideoFrameExtractor`, `ForensicObjectDetector`, `BiometricGaitEngine` | Uniform keyframe decimation, bounding-box color grounding, 33-landmark 3D skeletal gait with 128-D spatiotemporal embedding and cosine+decay metric. |
| **Reasoning & AI** | `SMTPhysicsSolver`, `CausalActionSequencer`, `GraphRAGPromptBuilder` | Z3 SMT Haversine alibi verification, movie-script crime trajectory synthesis, K-hop GraphRAG 100%-grounded context prompt builder. |
| **Reporting** | `ForensicDossierGenerator` | ISO 19005-1 ReportLab PDF with Merkle inclusion tables, sworn attestation blocks, and evidence exhibits. |
| **REST / WebSocket API** | `auth_routes`, `case_routes`, `evidence_routes`, `report_routes`, `ws_routes` | FastAPI async routes with RBAC guards (`require_roles`), DB session injection, and WebSocket live-event streaming. |
| **Forensic Harness** | `ScenarioGenerator`, `DaubertBenchmarkRunner`, `RedTeamStressTester` | Synthetic armed robbery + homicide scenario generation, Daubert-standard empirical benchmarking (citation/SMT/Merkle/custody precision), 5-vector red-team attack simulation. |

---

## 14. Database Persistence Layer Architecture

Added in **Improvement #1** (commit `1b4a4ca`). Replaces all in-memory `dict`/`list` state with a durable async SQLAlchemy ORM layer.

### 14.1 ORM Schema

```mermaid
erDiagram
    CASES {
        string id PK
        string case_number UK
        string title
        string incident_type
        string status
        string lead_investigator_id
        json   incident_location
        float  incident_datetime
        string merkle_root_hash
        string court_attestation_signature
        bool   is_court_sealed
        datetime created_at
        datetime updated_at
    }

    EVIDENCE {
        string id PK
        string evidence_tag
        string case_id FK
        string evidence_type
        string description
        string collected_by
        datetime collected_at
        float  gps_latitude
        float  gps_longitude
        string sha256_hash
        string sha3_256_hash
        string vault_path
        string custody_state
        bool   tamper_seal_broken
        json   extra_metadata
    }

    CUSTODY_TRANSFERS {
        string id PK
        string evidence_id FK
        string case_id FK
        string from_state
        string to_state
        string transferred_by
        datetime transferred_at
        string destination
        string ecdsa_signature
    }

    TIMELINE_EVENTS {
        string id PK
        string case_id FK
        string event_id
        float  timestamp_epoch
        string event_type
        string title
        string description
        string sha256_hash
        json   location
        float  confidence
    }

    CASES ||--o{ EVIDENCE : "contains"
    CASES ||--o{ CUSTODY_TRANSFERS : "has"
    CASES ||--o{ TIMELINE_EVENTS : "has"
    EVIDENCE ||--o{ CUSTODY_TRANSFERS : "logged_by"
```

### 14.2 Persistence Flow

```mermaid
sequenceDiagram
    autonumber
    participant Route as FastAPI Route
    participant Deps as deps.py (get_db_session)
    participant Orch as MasterOrchestrator
    participant DSA as In-Memory DSA (MinHeap, Graph, Trie, Merkle)
    participant EvidRepo as EvidenceRepository
    participant CaseRepo as CaseRepository
    participant DB as SQLite / PostgreSQL

    Route->>Deps: Inject AsyncSession per request
    Route->>Orch: ingest_evidence(evidence, db=session)
    Orch->>DSA: push to MinHeap, add to Graph, update Merkle
    Orch->>EvidRepo: create(EvidenceORM)
    EvidRepo->>DB: INSERT INTO evidence ...
    Orch->>EvidRepo: create_timeline_event(TimelineEventORM)
    EvidRepo->>DB: INSERT INTO timeline_events ...
    Orch->>CaseRepo: update_merkle_root(case_number, new_root)
    CaseRepo->>DB: UPDATE cases SET merkle_root_hash = ?
    Deps->>DB: COMMIT (auto on success)
```

### 14.3 Startup State Rebuild

```mermaid
sequenceDiagram
    autonumber
    participant Lifespan as FastAPI Lifespan (startup)
    participant Engine as SQLAlchemy Async Engine
    participant Orch as MasterOrchestrator
    participant DB as SQLite / PostgreSQL
    participant DSA as In-Memory DSA Structures

    Lifespan->>Engine: create_all_tables() — CREATE IF NOT EXISTS
    Lifespan->>Orch: rebuild_from_db(session)
    Orch->>DB: SELECT * FROM cases
    DB-->>Orch: All CaseORM rows
    Orch->>DSA: Restore Case domain objects + HeteroTemporalGraph nodes
    Orch->>DB: SELECT * FROM timeline_events ORDER BY timestamp_epoch
    DB-->>Orch: All TimelineEventORM rows
    Orch->>DSA: Push to MinHeap + rebuild Merkle DAG root
    Note over Orch,DSA: DSA structures fully restored from DB<br/>Server ready — zero data loss on restart
```

### 14.4 Database Configuration

| Environment | `DATABASE_URL` | Driver |
| :--- | :--- | :--- |
| **Development / Tests** | `sqlite+aiosqlite:///./chronos_forensics.db` | `aiosqlite` |
| **Production** | `postgresql+asyncpg://user:pass@host:5432/chronos` | `asyncpg` |

Switch by setting `DATABASE_URL` in the `.env` file. No code changes required.

### 14.5 Implemented Files

| File | Role |
| :--- | :--- |
| [`backend/app/db/base.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/app/db/base.py) | `DeclarativeBase` shared by all ORM models |
| [`backend/app/db/models.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/app/db/models.py) | `CaseORM`, `EvidenceORM`, `CustodyTransferORM`, `TimelineEventORM` |
| [`backend/app/db/session.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/app/db/session.py) | `create_async_engine`, `AsyncSessionLocal`, `get_db_session()` |
| [`backend/app/db/repositories/case_repository.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/app/db/repositories/case_repository.py) | `CaseRepository` — async CRUD, `seal_for_court`, `exists` |
| [`backend/app/db/repositories/evidence_repository.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/app/db/repositories/evidence_repository.py) | `EvidenceRepository` — evidence CRUD, custody transfer log, timeline events |
| [`backend/tests/test_db/test_repositories.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/tests/test_db/test_repositories.py) | 6 in-memory SQLite repository tests |

---

## 15. Vision Engine Architecture — YOLO11n ONNX + MediaPipe Pose

> **Improvement #2** — Commit `95fd197` — 75/75 tests passing

### 15.1 Vision Pipeline Flow

```mermaid
sequenceDiagram
    participant API as FastAPI Route
    participant WP  as AsyncWorkerPool
    participant FE  as VideoFrameExtractor
    participant ML  as model_loader
    participant DET as ForensicObjectDetector
    participant GE  as BiometricGaitEngine
    participant WS  as WebSocket /ws/live-events

    API->>WP: submit(vision_task, priority=HIGH) → 202 Accepted
    WP->>ML: get_onnx_session(yolo11n.onnx)
    ML-->>WP: InferenceSession (cached)
    WP->>FE: extract_keyframes(video_path, n=10)
    Note over FE: cv2.VideoCapture → uniform decimation<br/>JPEG encode each frame (85% quality)
    FE-->>WP: List[VideoKeyframe(bytes, hash, ts)]
    loop Each frame
        WP->>DET: detect_from_frame(frame_bgr, session)
        Note over DET: resize→640² · ONNX forward pass<br/>filter forensic classes · NMS(IoU=0.45)<br/>HSV color grounding per bbox
        DET-->>WP: List[DetectedObject]
        WP->>GE: extract_landmarks_from_frame(frame_bgr)
        Note over GE: MediaPipe Pose (model_complexity=1)<br/>33 world landmarks (x,y,z)
        GE-->>WP: SkeletalKeypoints3D | None
        WP->>WS: push(detection_event + landmarks)
    end
    WP->>GE: extract_kinematic_profile(pose_sequence)
    GE-->>WP: GaitKinematicProfile(128-D embedding)
    WP->>WS: push(gait_profile_complete)
```

### 15.2 YOLO11n ONNX Preprocessing

| Step | Detail |
| :--- | :--- |
| Input size | 640 × 640 px (letterbox resize) |
| Normalisation | `/255.0` → `float32` |
| Tensor layout | `NCHW` (1, 3, 640, 640) |
| Output shape | (1, 84, 8400) → transposed to (8400, 84) |
| Columns 0–3 | cx, cy, w, h (pixel coords in 640 space) |
| Columns 4–83 | Class confidence scores (80 COCO classes) |
| NMS IoU threshold | 0.45 |
| Confidence threshold | `settings.MIN_VIDEO_DETECTION_CONFIDENCE` (default 0.65) |

### 15.3 Forensic Class Filter

Only 10 of 80 COCO classes are relevant for forensic analysis:

| Class ID | COCO Label | Forensic Relevance |
| :---: | :--- | :--- |
| 0 | person | Primary suspect/victim identification |
| 1 | bicycle | Vehicle tracking |
| 2 | car | Vehicle tracking |
| 3 | motorcycle | Vehicle tracking |
| 5 | bus | Vehicle tracking |
| 7 | truck | Vehicle tracking |
| 24 | backpack | Property evidence |
| 26 | handbag | Property evidence |
| 28 | suitcase | Property evidence |
| 43 | knife | Weapon evidence |

### 15.4 MediaPipe Pose Configuration

| Parameter | Value | Rationale |
| :--- | :--- | :--- |
| `static_image_mode` | `True` | Per-frame analysis (not video stream) |
| `model_complexity` | `1` | Balanced accuracy/speed (0=lite, 2=heavy) |
| `min_detection_confidence` | `0.5` | Standard forensic threshold |
| `min_tracking_confidence` | `0.5` | Per-frame, tracking unused in static mode |
| Output | `pose_world_landmarks` | Metric world coords (metres), camera-independent |
| Landmark count | 33 keypoints | Full body skeleton |
| Coordinate space | (x, y, z) normalised world | z = relative depth |

### 15.5 Model Loader Behaviour

```mermaid
flowchart LR
    A[Server Startup] --> B{yolo11n.onnx<br/>exists?}
    B -- Yes --> C[Skip download<br/>log INFO]
    B -- No --> D[urllib.request.urlretrieve<br/>Ultralytics GitHub ~6MB]
    D --> E{Download OK?}
    E -- Yes --> F[Cache InferenceSession<br/>GPU → CPU fallback]
    E -- No --> G[Log WARNING<br/>detector uses mock mode]
    C --> F
    F --> H[ONNX session ready<br/>process-level singleton]
```

### 15.6 Fallback Strategy

| Condition | Fallback | Impact |
| :--- | :--- | :--- |
| No video file / bad path | Synthetic keyframes | All existing tests pass |
| `onnx_session=None` | Empty detections list | `filter_detections()` + NL query still work |
| MediaPipe not installed | `None` landmarks | Gait analysis skipped gracefully |
| Inference exception | Empty list / None | Logged at WARNING level, no crash |

### 15.7 Implemented Files

| File | Role |
| :--- | :--- |
| [`backend/app/vision/model_loader.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/app/vision/model_loader.py) | `ensure_yolo_model()`, `get_onnx_session()` (singleton), `reset_session_cache()` |
| [`backend/app/vision/frame_extractor.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/app/vision/frame_extractor.py) | `extract_keyframes()` (real cv2), `generate_uniform_keyframes()` (synthetic fallback) |
| [`backend/app/vision/detector.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/app/vision/detector.py) | `detect_from_frame()` (YOLO11n ONNX), `filter_detections()`, `match_natural_language_query()` |
| [`backend/app/vision/gait_engine.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/app/vision/gait_engine.py) | `extract_landmarks_from_frame()` (MediaPipe), full kinematic analysis unchanged |
| [`backend/models/yolo11n.onnx`](file:///d:/ASEP/Forensic%20Data%20Management/backend/models/) | Auto-downloaded at startup (gitignored) |
| [`backend/tests/test_vision/test_vision_integration.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/tests/test_vision/test_vision_integration.py) | 8 new integration tests |

---

## 16. Redis EventBus + Celery Worker Pool Architecture

> **Improvement #4** — Commit `26a4644` — 84/84 tests passing

### 16.1 Design Philosophy

The existing `AsyncEventBus` and `AsyncWorkerPool` are **preserved unchanged** — all Phase 1–8 code and tests run exactly as before. Improvement #4 adds Redis and Celery as optional upgrades activated by setting `REDIS_URL` in the environment:

| `REDIS_URL` | EventBus | WorkerPool | Use case |
| :--- | :--- | :--- | :--- |
| `` (empty, default) | `AsyncEventBus` | `AsyncWorkerPool` | Dev, test, single-instance |
| `redis://host:6379/0` | `RedisEventBus` | `CeleryWorkerPool` | Multi-process, horizontal scale |

### 16.2 EventBus Architecture

```mermaid
flowchart TB
    subgraph "get_event_bus() factory"
        F{REDIS_URL set?}
        F -- No --> IE[AsyncEventBus\nin-memory]
        F -- Yes --> PING{Redis.ping OK?}
        PING -- Yes --> RE[RedisEventBus\nredis-py client]
        PING -- No --> IE2[AsyncEventBus\nfallback]
    end

    subgraph "RedisEventBus.publish(event)"
        P1["① super().publish()\nIn-process handlers (immediate)"]
        P2["② redis.publish()\nchronos:{topic} channel (async)"]
        P1 --> P2
        P2 -. Redis error .-> LOG[Log WARNING\nno exception raised]
    end

    subgraph "RedisEventBus.start_listener()"
        L1["pubsub.psubscribe('chronos:*')"]
        L1 --> L2[listen loop]
        L2 --> L3[Parse JSON → EventMessage]
        L3 --> L4[Route to local handlers]
        L4 --> L2
    end
```

| Property | `AsyncEventBus` | `RedisEventBus` |
| :--- | :--- | :--- |
| Scope | Single process | Multi-process / multi-host |
| Persistence | In-memory (lost on restart) | Redis stream (survives process restart) |
| Dependency | None | `redis 8.1.0` |
| Test mode | Direct | `fakeredis.FakeRedis()` |
| Failure mode | N/A | Falls back gracefully, no exception |

### 16.3 Worker Pool Architecture

```mermaid
flowchart TB
    subgraph "get_worker_pool() factory"
        W{REDIS_URL set?}
        W -- No --> AW[AsyncWorkerPool\nasyncio PriorityQueue]
        W -- Yes --> CW[CeleryWorkerPool\ncelery + Redis broker]
        CW -. Celery unavailable .-> AW2[fallback AsyncWorkerPool\nnum_workers=2]
    end

    subgraph "CeleryWorkerPool.submit(coro_fn, ...)"
        S1["Build WorkerTask"]
        S2["celery.send_task('chronos.generic_task')\npriority: 0→9 inversion"]
        S3{Send OK?}
        S4["return WorkerTask\nprocessed_count++"]
        S5["fallback.submit()\nAsyncWorkerPool fallback"]
        S1 --> S2 --> S3
        S3 -- Yes --> S4
        S3 -- No --> S5
    end
```

### 16.4 Priority Mapping

| `WorkerTask.priority` | Meaning | Celery `priority` |
| :---: | :--- | :---: |
| 0 | Critical | 9 (highest) |
| 1 | High | 6 |
| 2 | Normal (default) | 3 |
| 3 | Low | 0 (lowest) |

### 16.5 Celery Configuration

| Setting | Value | Rationale |
| :--- | :--- | :--- |
| `task_serializer` | `json` | Interoperability |
| `task_acks_late` | `True` | At-least-once delivery |
| `worker_prefetch_multiplier` | `1` | Fair dispatch — one task per worker |
| `task_soft_time_limit` | `300 s` | 5-min graceful warning |
| `task_time_limit` | `360 s` | 6-min hard kill |
| `task_queue_max_priority` | `4` | Maps 0-3 forensic priority levels |
| `broker_connection_retry_on_startup` | `True` | Auto-reconnect on broker restart |

### 16.6 Dev/Test Pattern (fakeredis, no Docker)

```python
import fakeredis
from backend.app.orchestration.event_bus import RedisEventBus, reset_event_bus

# Zero-setup test — no real Redis needed
fake_redis = fakeredis.FakeRedis(decode_responses=True)
bus = RedisEventBus(fake_redis)
await bus.publish(event)  # In-process dispatch + fakeredis PUBLISH
```

For Celery tests, pass `task_always_eager=True` or mock `celery.send_task` to verify dispatch without a broker.

### 16.7 Production Activation

```bash
# .env
REDIS_URL=redis://localhost:6379/0

# Optional: docker-compose for local Redis
# docker run -d -p 6379:6379 redis:7-alpine

# Start Celery worker
celery -A backend.app.orchestration.celery_app worker --loglevel=info
```

### 16.8 Implemented Files

| File | Role |
| :--- | :--- |
| [`backend/app/config.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/app/config.py) | `REDIS_URL: str = ""` setting added |
| [`backend/app/orchestration/celery_app.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/app/orchestration/celery_app.py) | **NEW** — `make_celery_app()`, `make_generic_task()` |
| [`backend/app/orchestration/event_bus.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/app/orchestration/event_bus.py) | `RedisEventBus`, `get_event_bus()`, `reset_event_bus()` added |
| [`backend/app/orchestration/worker_pool.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/app/orchestration/worker_pool.py) | `CeleryWorkerPool`, `get_worker_pool()`, `reset_worker_pool()` added |
| [`backend/tests/test_orchestration/test_redis_celery.py`](file:///d:/ASEP/Forensic%20Data%20Management/backend/tests/test_orchestration/test_redis_celery.py) | **NEW** — 9 integration tests (all using `fakeredis`) |
