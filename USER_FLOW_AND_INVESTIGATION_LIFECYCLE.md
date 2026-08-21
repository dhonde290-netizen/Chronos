# Project CHRONOS: Comprehensive User Flow & Investigation Lifecycle
> **CHRONOS**: **C**hronological **H**eterogeneous **R**econstruction, **O**bject-oriented **N**etwork **O**rchestration & **S**ynthesis System
> *Field-First Multi-Modal Ingestion, Forensic Video Analysis, PWA Data Management, and End-to-End Lifecycles*

---

## 📑 Table of Contents
1. [Core Design Philosophy: The On-Scene First Responder Hub](#1-core-design-philosophy-the-on-scene-first-responder-hub)
2. [User Personas & Role Matrix](#2-user-personas--role-matrix)
3. [Master Investigation Macro Journey (From Scene to Courtroom)](#3-master-investigation-macro-journey-from-scene-to-courtroom)
4. [User Flow 1: Crime Scene Arrival & Case Initialization on PWA](#4-user-flow-1-crime-scene-arrival--case-initialization-on-pwa)
5. [User Flow 2: Multi-Modal Evidence Collection on Field PWA (Photos, Videos, Biological/DNA Swabs, Statements, Barcodes)](#5-user-flow-2-multi-modal-evidence-collection-on-field-pwa-photos-videos-biologicaldna-swabs-statements-barcodes)
6. [User Flow 3: How the PWA Organizes, Encrypts, & Manages Ingested Field Data](#6-user-flow-3-how-the-pwa-organizes-encrypts--manages-ingested-field-data)
7. [User Flow 4: Evidence Locker Intake & Dual-Custodian Chain of Custody](#7-user-flow-4-evidence-locker-intake--dual-custodian-chain-of-custody)
8. [User Flow 5: Forensic Lab Analysis & Bulk Digital Telemetry Ingestion](#8-user-flow-5-forensic-lab-analysis--bulk-digital-telemetry-ingestion)
9. [User Flow 6: Automated Timeline Synthesis & Graph Reconstruction](#9-user-flow-6-automated-timeline-synthesis--graph-reconstruction)
10. [User Flow 7: Forensic Video Analysis & Natural Language CCTV Object Search (e.g. "Find the Red Car")](#10-user-flow-7-forensic-video-analysis--natural-language-cctv-object-search-eg-find-the-red-car)
11. [User Flow 8: Biometric Gait Analysis & Masked Suspect Re-Identification](#11-user-flow-8-biometric-gait-analysis--masked-suspect-re-identification)
12. [User Flow 9: AI Copilot & Alibi Buster Query Flow](#12-user-flow-9-ai-copilot--alibi-buster-query-flow)
13. [User Flow 10: Legal & Constitutional Admissibility Audit](#13-user-flow-10-legal--constitutional-admissibility-audit)
14. [User Flow 11: Sworn Attestation & Court Dossier Export](#14-user-flow-11-sworn-attestation--court-dossier-export)
15. [User Flow 12: Automated Simulation & Benchmark Test Harness](#15-user-flow-12-automated-simulation--benchmark-test-harness)
16. [UI Screen Progression & Navigation Wireflow](#16-ui-screen-progression--navigation-wireflow)
17. [Summary of Key Human-in-the-Loop (HITL) Checkpoints](#17-summary-of-key-human-in-the-loop-hitl-checkpoints)

---


## 1. Core Design Philosophy: The On-Scene First Responder Hub

In Project CHRONOS, the entire forensic lifecycle begins **physically on the scene** with the **On-Field Officer or First Responder**.

Crime scenes are chaotic, unpredictable, and multi-layered. The first responder collects **all heterogeneous forms of evidence** simultaneously:
* 📸 **Macro & Contextual Photos**: Weapons, fired shell casings, blood spatter patterns, forced entry locks, footprints, tire tracks.
* 🎥 **Videos & CCTV Feeds**: 360-degree crime scene walkthroughs, bodycam footage, nearby security camera downloads, drone overview shots.
* 🧬 **Biological & Trace Evidence**: DNA swabs (saliva, skin cells, blood), fingerprint lifts, hair/fiber samples, gunshot residue (GSR) swabs, soil trace, toxicological samples.
* 🎙️ **Recorded Statements & Audio Transcripts**:
  * **Eyewitness Statements**: Bystanders, nearby shopkeepers, neighborhood residents.
  * **Culprit / Suspect Preliminary Statements**: On-scene confessions, denials, or initial alibis.
  * **Victim / Informant Statements**: Attacker descriptions, stolen item inventories, chronological sequence.
* 🏷️ **Physical Evidence Bags**: Barcode scanning, tamper-proof seal tagging, temperature requirement markers.
* 📍 **Environmental Telemetry**: Automatic GPS coordinates, ambient timestamp, weather conditions.

**The PWA acts as the Intelligent Frontline Hub**: It buffers all this data offline with zero data loss, calculates cryptographic SHA-256 bitstream hashes on the spot, and synchronizes with the central engine to trigger automated timeline sorting, video computer vision extraction, graph construction, and alibi contradiction detection.

---

## 2. User Personas & Role Matrix

```
+--------------------------------------------------------------------------------------------------+
|                                    CHRONOS USER PERSONA MATRIX                                   |
+--------------------------------------------------------------------------------------------------+
```

| Persona Role | Primary Device | Primary Objectives | Key Capabilities & Permissions |
| :--- | :--- | :--- | :--- |
| **1. Field Officer / First Responder** | Smartphone / Tablet (PWA) | Secure the physical crime scene, capture weapon/biological photos, collect DNA swabs, record 360 videos, interview witnesses/culprits, scan evidence bags. | • Live camera photo & video capture<br>• Biological sample barcode tagging<br>• Audio voice memo / statement recorder<br>• Offline IndexedDB local buffer |
| **2. Forensic Lab Specialist / Medical Examiner** | Lab Workstation / Desktop | Perform ballistics rifling analysis, toxicology, DNA STR profiling, autopsy time-of-death (TOD) estimation. | • Chain of custody intake & transfer<br>• Upload structured lab reports<br>• Update item state (`LAB_ANALYSIS`) |
| **3. Lead Detective / Criminal Investigator** | Workstation / Laptop | Correlate multi-source clues, search CCTV footage via natural language, explore the crime graph, test alibis, cross-examine hypotheses via AI Copilot. | • Natural language video object search<br>• Full case orchestration & timeline review<br>• Graph traversal & entity clustering<br>• Query AI Copilot & approve leads (HITL) |
| **4. Legal Prosecutor / Chief Examiner** | Desktop / Courtroom Tablet | Verify constitutional compliance (warrants, FRE 902), inspect Merkle hash proofs, sign court dossier. | • 4th/5th Amendment warrant audits<br>• Privacy & PII redaction checks<br>• Apply sworn cryptographic ECDSA signature |

---

## 3. Master Investigation Macro Journey (From Scene to Courtroom)

```mermaid
flowchart TD
    subgraph SceneResponse ["PHASE 1: ON-SCENE MULTI-MODAL FIELD CAPTURE"]
        S1["1. First Responder Arrives at Crime Scene\n(Opens CHRONOS PWA on Mobile/Tablet)"]
        S2["2. Multi-Modal Capture:\n• Photos (Weapons, Blood, Locks)\n• 360 Scene Videos & CCTV Feeds\n• DNA Swabs & Biological Samples\n• Audio/Text Statements (Witnesses, Culprits, Victims)\n• Scans Barcodes on Evidence Bags"]
        S3["3. Instant Client-Side SHA-256 Hashing & GPS Tagging\n(WebCrypto Background Worker)"]
        S1 --> S2 --> S3
    end

    subgraph PWAManagement ["PHASE 2: PWA INGESTION & DATA MANAGEMENT"]
        S4["4. PWA Local Ingestion & Storage:\n• IndexedDB Encrypted Offline Storage\n• Auto-categorizes items (Physical, DNA, Video, Statement)\n• Syncs to Server when 4G/5G/WiFi available"]
        S5["5. Merkle-DAG appends Leaf Node & Seals Initial Chain of Custody"]
        S3 --> S4 --> S5
    end

    subgraph CentralProcessing ["PHASE 3: AUTOMATED CORE ENGINES & VIDEO CV"]
        S6["6. Multi-Modal Ingestion Pipeline:\n• Video Forensic Engine samples keyframes & indexes objects (YOLO/CLIP)\n• Whisper AI Transcribes Statements\n• Min-Heap sorts all timestamps into unified timeline\n• Hetero-Temporal Graph links Suspects, Vehicles, Weapons, & Places"]
        S5 --> S6
    end

    subgraph AIAnalysis ["PHASE 4: VIDEO SEARCH, AI COPILOT & ALIBI BUSTING"]
        S7["7. Natural Language Video Search:\n'Show me the red car in CCTV footage' -> Returns exact timestamps & bounding boxes"]
        S8["8. AI Copilot Adversarial Debate & SMT Physics Solver:\n• Compares Culprit Statement vs. Video Sighting & Phone Pings\n• Calculates Travel Speed Feasibility\n• Disproves False Alibis"]
        S9["9. Lead Detective Reviews Finding & Approves Lead (HITL)"]
        S6 --> S7 --> S8 --> S9
    end

    subgraph CourtroomAttestation ["PHASE 5: SWORN ATTESTATION & TRIAL"]
        S10["10. Legal & Constitutional Audit (FRE 902 / 4th Amend)"]
        S11["11. Dual ECDSA Cryptographic Signatures (Detective & Medical Examiner)"]
        S12["12. Courtroom-Admissible PDF/A Forensic Dossier Exported"]
        S9 --> S10 --> S11 --> S12
    end
```

---

## 4. User Flow 1: Crime Scene Arrival & Case Initialization on PWA

* **Primary Actor**: Field Officer / First Responder
* **Device**: Mobile Smartphone or Tablet (PWA)

```mermaid
sequenceDiagram
    autonumber
    actor Officer as First Responder (Field Officer)
    participant PWA as CHRONOS Field PWA
    participant IDB as Local IndexedDB (Dexie.js)
    participant API as FastAPI Backend Gateway
    participant Merkle as Merkle-DAG Ledger

    Officer->>PWA: Open PWA & Authenticate (Biometric / PIN)
    alt New Scene Incident
        Officer->>PWA: Tap "Quick Scene Intake"
        PWA->>PWA: Automatically acquire Hardware GPS (Lat/Long) & Current Timestamp
        Officer->>PWA: Enter Incident Title ("Downtown Jewelry Store Robbery/Homicide") & Sector
        PWA->>IDB: Save Local Genesis Case Record
        alt Online (4G/5G)
            PWA->>API: POST /api/v1/cases/initialize
            API->>Merkle: Append Genesis Block
            Merkle-->>API: Signed Genesis Hash
            API-->>PWA: 201 Created (Case #CR-2026-881)
        else Offline (Dead Zone / Basement)
            PWA-->>Officer: Case #CR-2026-881 Initialized (Offline Mode Active)
        end
    else Joining Existing Dispatched Case
        Officer->>PWA: Select Dispatched Case from Today's Queue
    end
    PWA-->>Officer: Ready for Multi-Modal Evidence Ingestion
```

---

## 5. User Flow 2: Multi-Modal Evidence Collection on Field PWA (Photos, Videos, Biological/DNA Swabs, Statements, Barcodes)

The first responder captures all forms of evidence on the physical scene:

```mermaid
flowchart TD
    OfficerSelect(["First Responder selects Evidence Type to Capture"]) --> EvidenceType{"Choose Media / Evidence Type"}

    %% 1. PHOTO FLOW
    EvidenceType -->|"1. Physical Photo"| PhotoFlow["📸 Photo Mode (HTML5 Camera API)\n• Macro photos of weapons, shell casings, forced locks\n• Background Worker computes SHA-256\n• On-device AI suggests: '9mm Semi-Automatic Pistol'"]
    
    %% 2. VIDEO FLOW
    EvidenceType -->|"2. Scene Video / CCTV"| VideoFlow["🎥 Video Mode (MediaStream Recorder)\n• Records 360° crime scene walkthrough\n• Ingests local CCTV dashcam/security clips\n• Computes video bitstream SHA-256"]

    %% 3. BIOLOGICAL / DNA FLOW
    EvidenceType -->|"3. DNA / Biological Swab"| DNAFlow["🧬 Biological / DNA Mode\n• Sample Type: [Blood Swab | Saliva Swab | Hair/Fiber | Fingerprint Lift]\n• Temperature requirement tag (e.g. -20°C freezer)\n• Suspect/Victim/Unknown donor selection\n• Scans sterile tube barcode (e.g., 'DNA-9042')"]

    %% 4. STATEMENT FLOW
    EvidenceType -->|"4. Statement / Voice Memo"| StatementFlow["🎙️ Audio/Statement Mode (Web Audio API)\n• Select Speaker: [Witness | Culprit/Suspect | Victim]\n• Records live audio interview\n• Transcribes audio on-device or via Whisper\n• Tags Miranda Warning timestamp if suspect"]

    %% 5. BARCODE FLOW
    EvidenceType -->|"5. Physical Bag Seal"| BarcodeFlow["🏷️ Barcode Mode (BarcodeDetector API)\n• Scans QR / 1D barcode on tamper-proof evidence bag\n• Links physical bag ID to photo/swab metadata"]

    PhotoFlow --> ReviewItem["Officer Reviews Metadata & GPS (HITL Checkpoint A)"]
    VideoFlow --> ReviewItem
    DNAFlow --> ReviewItem
    StatementFlow --> ReviewItem
    BarcodeFlow --> ReviewItem

    ReviewItem --> LocalStore["PWA Encrypts & Stores in Local IndexedDB Queue"]
    LocalStore --> AutoSyncCheck{"Is Network Connected?"}
    
    AutoSyncCheck -->|"YES"| ServerUpload["Background Sync uploads Payload to Server"]
    AutoSyncCheck -->|"NO"| WaitSync["Keep in IndexedDB until signal returns"]
```

---

## 6. User Flow 3: How the PWA Organizes, Encrypts, & Manages Ingested Field Data

Once data is captured, the PWA manages the information through a multi-tier pipeline:

```mermaid
flowchart LR
    subgraph PWA_Client ["PWA Client-Side Management (Mobile)"]
        RawData["Raw Field Capture\n(Photos, 360 Videos, DNA Swabs, Audio Statements)"] --> HashEngine["1. WebCrypto Engine\nComputes SHA-256 Bitstream Hash"]
        HashEngine --> LocalEncrypt["2. Local AES-GCM Encryption\n(Zero plaintext stored on phone)"]
        LocalEncrypt --> IDB_Store[("3. IndexedDB Vault (Dexie.js)\nOffline Case Queue")]
    end

    subgraph SyncEngine ["Network Synchronization & Transmission"]
        IDB_Store --> NetDetect{"Network Active?"}
        NetDetect -->|"Yes"| StreamSync["4. Chunked TLS 1.3 Upload\nwith Client SHA-256 Header"]
    end

    subgraph Backend_Routing ["Central Backend Data Routing & Synthesis"]
        StreamSync --> ServerVerify["5. FastAPI Re-verifies SHA-256 Hash"]
        
        ServerVerify --> MediaRouter{"Evidence Dispatcher"}
        
        MediaRouter -->|"Videos & CCTV"| VideoCV["• Video Forensic Engine\n• Frame Sampling & YOLO Object Detection\n• Temporal Vector Search Indexing"]
        MediaRouter -->|"Photos"| MediaVault["• AES-256 Blob Storage\n• OpenCLIP Feature Embeddings"]
        MediaRouter -->|"DNA / Biological"| BioVault["• Biological Registry\n• Cold-Chain Storage Monitor\n• STR Profile Linker"]
        MediaRouter -->|"Audio / Statements"| AudioVault["• Whisper AI Speech-to-Text\n• Entity & Timestamp Extractor\n• Vector RAG Indexing"]
        MediaRouter -->|"Physical Items"| GraphRouter["• Hetero-Temporal Graph Node\n• Min-Heap Timeline Queue"]

        VideoCV --> MerkleLeaf["6. Merkle-DAG appends Leaf Block & Seals Root"]
        MediaVault --> MerkleLeaf
        BioVault --> MerkleLeaf
        AudioVault --> MerkleLeaf
        GraphRouter --> MerkleLeaf
    end
```

---

## 7. User Flow 4: Evidence Locker Intake & Dual-Custodian Chain of Custody

* **Primary Actors**: Releasing Field Officer & Receiving Vault Custodian
* **Device**: Evidence Room Terminal (Barcode Scanner + Tablet)

```mermaid
sequenceDiagram
    autonumber
    actor Officer as Field Officer (Releasing)
    actor Custodian as Vault Custodian (Receiving)
    participant Terminal as Vault Intake Terminal
    participant CoC as ChainOfCustody State Machine
    participant Merkle as Merkle-DAG Engine

    Officer->>Terminal: Bring physical evidence bags (e.g. `BAG-9041` and `DNA-9042`)
    Custodian->>Terminal: Scan Evidence Bag Barcode
    Terminal->>Terminal: Fetch Evidence Metadata & Current State (`SCENE_COLLECTED`)
    
    Custodian->>Terminal: Enter Assigned Physical Locker Number (`Locker #402, Cold Storage B`)
    Custodian->>Terminal: Tap "Initiate Custody Transfer"
    
    Terminal-->>Officer: Prompt Releasing Officer Signature / PIN
    Officer->>Terminal: Authenticate (Officer Badge #402 Signature)
    
    Terminal-->>Custodian: Prompt Receiving Custodian Signature / PIN
    Custodian->>Terminal: Authenticate (Vault Sergeant Badge #108 Signature)
    
    Terminal->>CoC: execute_transition(evidence_id, from=COLLECTED, to=STORED_IN_VAULT)
    CoC->>CoC: Validate Legal State Progression Rule
    CoC->>Merkle: Append Dual-Signed Transfer Block (H_transfer = Hash(Item + ReleasingID + ReceivingID + Locker))
    Merkle->>Merkle: Recompute Root Hash
    Merkle-->>Terminal: Custody Transfer Sealed & Verified
    Terminal-->>Custodian: Print Physical Tamper-Proof Locker Label & Sound Confirmation Tone
```

---

## 8. User Flow 5: Forensic Lab Analysis & Bulk Digital Telemetry Ingestion

* **Primary Actor**: Forensic Lab Specialist (Ballistics / DNA / Digital)
* **Device**: Laboratory Workstation

```mermaid
flowchart TD
    LabStart(["Lab Tech receives Evidence Item"]) --> ScanIn["1. Scan Bag Barcode & Check Out for Analysis\n(State: UNDER_LAB_ANALYSIS)"]
    
    ScanIn --> PerformTest{"Select Analysis Type"}
    
    PerformTest -->|"Ballistics Lab"| BalTest["Examine Casing Rifling Marks & Caliber\nExtract Firearm Serial Number"]
    PerformTest -->|"DNA / Toxicology Lab"| BioTest["Extract STR DNA Profile & Match against CODIS\nPerform Blood Toxicology Screening"]
    PerformTest -->|"Digital Forensics"| DigTest["Parse Cellebrite Phone Extractions\nExtract Call Logs, SMS, and Cell Pings"]
    PerformTest -->|"CCTV Video Analysis"| VidTest["Run High-FPS Frame Extraction & Super-Resolution\nExtract Timestamped Vehicle & Person Sightings"]

    BalTest --> UploadReport["2. Upload Structured Lab PDF & Extracted Metadata"]
    BioTest --> UploadReport
    DigTest --> UploadReport
    VidTest --> UploadReport

    UploadReport --> AutoIngest["3. Ingestion Engine Pipeline:\n• Asynchronous Vector & Text Chunking\n• OpenCLIP Visual Embedding Generation\n• Trie Prefix Matching against Stolen Weapons / IOCs\n• Hetero-Temporal Graph Edge Creation"]

    AutoIngest --> Done["4. Item Returned to Vault\nState: ANALYSIS_COMPLETE"]
```

---

## 9. User Flow 6: Automated Timeline Synthesis & Graph Reconstruction

* **Primary Actor**: Lead Detective
* **Device**: Desktop Investigation Dashboard

```mermaid
sequenceDiagram
    autonumber
    actor Detective as Lead Detective
    participant UI as Interactive Timeline & Graph View
    participant TimelineAPI as Timeline Controller
    participant MinHeap as Min-Heap Timeline Synthesizer (DSA)
    participant HTG as Hetero-Temporal Graph Engine (DSA)

    Detective->>UI: Open "Case Timeline & Graph"
    UI->>TimelineAPI: Fetch Case Events & Entity Relationships
    TimelineAPI->>MinHeap: Merge Field Statements + DNA Results + CCTV Detections + Cell Pings
    MinHeap-->>TimelineAPI: Return O(M log K) Chronologically Sorted Timeline
    
    TimelineAPI->>HTG: Build Graph (Suspects -> DNA Matches -> Statements -> Weapons -> Locations)
    HTG-->>TimelineAPI: Return Adjacency Graph Triples
    
    TimelineAPI-->>UI: Deliver Unified Multi-Modal Timeline & Interactive Graph Canvas
    UI-->>Detective: Render Swimlane Timeline & Interactive Network Graph
```

---

## 10. User Flow 7: Forensic Video Analysis & Natural Language CCTV Object Search (e.g. "Find the Red Car")

* **Primary Actor**: Lead Detective / Video Analyst
* **Device**: Video Forensics & AI Copilot Workstation

```mermaid
sequenceDiagram
    autonumber
    actor Detective as Lead Detective
    participant UI as Video Forensics Panel
    participant VideoEngine as Temporal Video Forensic Engine
    participant VideoVector as Time-Indexed Frame Vector Store
    participant MinHeap as Min-Heap Timeline Synthesizer
    participant Graph as Hetero-Temporal Graph

    Detective->>UI: Types Query: "Show me all occurrences of the red car in the CCTV footage"
    UI->>VideoEngine: POST /api/v1/video/query (query="red car", case_id="CR-2026-881")
    
    VideoEngine->>VideoEngine: Generate Text Query Embedding (OpenCLIP / ViT)
    VideoEngine->>VideoVector: Search Frame Embeddings & YOLO Detections (class="car", color="red")
    VideoVector-->>VideoEngine: Matches Found:
    Note over VideoEngine,VideoVector: 1. Alley Cam #2: [01:10:14 - 01:10:32] (Conf: 0.94)<br/>2. Main St Cam #5: [01:24:45 - 01:25:10] (Conf: 0.91)
    
    VideoEngine->>VideoEngine: Extract Bounding Box Thumbnails & Clip Segments
    VideoEngine->>MinHeap: Automatically inject Visual Sightings into Case Timeline:
    Note over VideoEngine,MinHeap: • 01:10:14 AM: Red Sedan seen entering alley<br/>• 01:24:45 AM: Red Sedan seen fleeing south
    
    VideoEngine->>Graph: Create Temporal Graph Edges:
    Note over VideoEngine,Graph: [Red Sedan Plate 7XYZ89] --(seen_at [01:10:14])--> [Alley Cam #2]<br/>[Red Sedan Plate 7XYZ89] --(seen_at [01:24:45])--> [Main St Cam #5]
    
    VideoEngine-->>UI: Return Timestamps, Bounding Boxes, Clip Previews, & Camera IDs
    UI-->>Detective: Display Interactive Video Player with Timestamp Seek Markers + Cropped Bounding Box Previews
    Detective->>UI: Clicks on "01:24:45" marker -> Video jumps instantly to fleeing red car
```

---

## 11. User Flow 8: Biometric Gait Analysis & Masked Suspect Re-Identification

* **Primary Actor**: Lead Detective / Video Biometrics Analyst
* **Device**: Video Forensics & Biometrics Workspace

```mermaid
sequenceDiagram
    autonumber
    actor Detective as Lead Detective
    participant UI as Biometric Forensics Panel
    participant GaitEngine as Biometric Gait Analysis Engine
    participant PoseExtractor as 3D Pose Estimator (YOLO-Pose/MediaPipe)
    participant VectorStore as Gait & Video Vector Index
    participant MinHeap as Min-Heap Timeline Synthesizer
    participant Graph as Hetero-Temporal Graph

    Detective->>UI: Selects CCTV Video of Masked Burglar & Clicks "Match Gait against Suspect Mark Davis"
    UI->>GaitEngine: POST /api/v1/biometrics/gait-match (video_id="CAM-02", suspect_id="SUSP-001")
    
    GaitEngine->>PoseExtractor: Extract 33 Skeletal Keypoints across 120 Video Frames
    PoseExtractor-->>GaitEngine: Return Joint Angles, Stride Length (1.42m), Cadence (112 spm), & Torso Lean (8.5 deg)
    
    GaitEngine->>GaitEngine: Compute Spatiotemporal Gait Energy Image (GEI) & GaitSet Deep Embedding
    GaitEngine->>VectorStore: Compare Masked Intruder Gait Vector vs. Suspect Mark's Known Daytime Walk Vector
    VectorStore-->>GaitEngine: 🎯 BIOMETRIC MATCH DETECTED (Cosine Similarity: 0.924, Conf: 92.4%)
    
    GaitEngine->>MinHeap: Inject Biometric Identity Sighting Event:
    Note over GaitEngine,MinHeap: 01:22:10 AM - Masked Intruder identified as Suspect Mark (92.4% Gait Match)
    
    GaitEngine->>Graph: Create Probabilistic Entity Link in Graph:
    Note over GaitEngine,Graph: [Masked Intruder #1] --(biometric_gait_match, w=0.92)--> [Suspect Mark Davis]
    
    GaitEngine-->>UI: Return Kinematic Curves, Stride Metrics, Matching Overlay Video, & Confidence Score
    UI-->>Detective: Render Side-by-Side 3D Skeleton Wireframe Overlay & Biometric Match Probability (92.4%)
```

---

## 12. User Flow 9: AI Copilot & Alibi Buster Query Flow


* **Primary Actor**: Lead Detective
* **Device**: AI Copilot Chat Drawer

```mermaid
sequenceDiagram
    autonumber
    actor Detective as Lead Detective
    participant CopilotUI as AI Copilot Panel
    participant Orch as Master Workflow Orchestrator
    participant DualRAG as GraphRAG + Vector Store
    participant VideoEngine as Temporal Video Forensic Engine
    participant SMT as Z3 Deterministic Physics Solver
    participant MultiAgent as Adversarial Multi-Agent Loop
    participant Guardrail as Citation Guardrail Interceptor

    Detective->>CopilotUI: "Suspect Mark claims in his on-scene statement that he was at the West Diner during the shooting (01:15 - 01:45 AM). Is his alibi valid?"
    CopilotUI->>Orch: POST /api/v1/ai/investigate-alibi
    
    Orch->>DualRAG: Retrieve Mark's Statement, Autopsy TOD, and Video Sighting
    Orch->>VideoEngine: Cross-reference Mark's Red Sedan CCTV detection at 01:24:45 AM
    DualRAG-->>Orch: Suspect statement: "At West Diner", Video: Red Sedan fleeing at 01:24:45 AM, Distance to Diner: 20 miles
    
    Orch->>SMT: Calculate travel speed: Distance=20 mi, Delta_T=5 min (01:25 AM to 01:30 AM)
    SMT-->>Orch: ❌ Required Speed = 240 mph (PHYSICALLY IMPOSSIBLE)
    
    Orch->>MultiAgent: Dispatch Parallel Adversarial Debate (Prosecution vs. Defense vs. Legal)
    MultiAgent-->>Orch: Defense concedes alibi is impossible; Legal verifies CCTV camera warrant is valid
    
    Orch->>Guardrail: Pass Drafted Report for Verification
    Guardrail->>Guardrail: Verify SHA-256 Hashes for Statement Transcript & CCTV Video Clip Hash
    Guardrail-->>Orch: 100% Grounded & Verified
    
    Orch-->>CopilotUI: Return Formatted Verdict with Speed Math & Evidence Citations
    CopilotUI-->>Detective: 🚨 Display "ALIBI DISPROVED (99.2% Certainty)" + [Approve Lead for Prosecution]
```

---

## 13. User Flow 10: Legal & Constitutional Admissibility Audit

* **Primary Actor**: Legal Compliance Officer / Prosecutor
* **Device**: Legal Audit Dashboard

```mermaid
flowchart TD
    TriggerAudit["Prosecutor triggers 'Pre-Trial Admissibility Audit'"] --> AgentScan["1. Legal & Constitutional Compliance Agent scans Case Dossier"]
    
    AgentScan --> AuditChecks{"Automated Legal Scans"}
    
    AuditChecks --> WarrantAudit["2. 4th Amendment Search Warrant Scope Check:\nDid CCTV footage / cell dump exceed judicial warrant boundaries?"]
    AuditChecks --> CustodyAudit["3. FRE 902 / Sec 65B Chain of Custody Audit:\nAre all cryptographic Merkle hashes unbroken?"]
    AuditChecks --> MirandaAudit["4. 5th Amendment Miranda Rights Check:\nWas culprit's on-scene recorded statement voluntary?"]
    AuditChecks --> PrivacyAudit["5. PII & Bystander Redaction:\nDetects and blurs innocent bystanders in CCTV video & photos"]

    WarrantAudit --> MergeResults["6. Merge Audit Findings"]
    CustodyAudit --> MergeResults
    MirandaAudit --> MergeResults
    PrivacyAudit --> MergeResults

    MergeResults --> EvalStatus{"Are All Rules Satisfied?"}
    
    EvalStatus -->|"Violation Found"| FlagIssue["🚨 Flag Inadmissible Evidence:\nTag item as 'Fruit of Poisonous Tree' & redact from trial"]
    EvalStatus -->|"Compliant"| IssueCert["✅ Issue Certificate of Statutory Admissibility\nCase approved for Trial Exhibit"]
```

---

## 14. User Flow 11: Sworn Attestation & Court Dossier Export

* **Primary Actors**: Lead Detective & Chief Medical Examiner
* **Device**: Secure Desk Workstation

```mermaid
sequenceDiagram
    autonumber
    actor Detective as Lead Detective
    actor Examiner as Chief Medical Examiner
    participant UI as Dossier Builder Screen
    participant Builder as ReportBuilder (OOP)
    participant Merkle as Merkle-DAG Engine
    participant PDFEngine as Cryptographic PDF/A Generator

    Detective->>UI: Select Evidence Exhibits to include in Court Dossier
    Detective->>UI: Click "Assemble Formal Forensic Dossier"
    UI->>Builder: ReportBuilder.build_court_dossier(case_id, exhibits)
    Builder->>Builder: Assemble Executive Summary, Incident Timeline, Physical & DNA Exhibits, CCTV Video Timestamp Stills, Ballistics Charts, and Merkle Proofs
    Builder-->>UI: Render Interactive Draft Dossier for Final Review
    
    Detective->>UI: Review findings & click "Attest as Lead Investigator"
    Detective->>UI: Authenticate via Cryptographic ECDSA Key
    
    Examiner->>UI: Review Autopsy, DNA & Physical Evidence findings
    Examiner->>UI: Authenticate via Cryptographic ECDSA Key ("Sworn Medical Attestation")
    
    UI->>Merkle: Seal Dossier State & Bind Dual-ECDSA Signatures to Root Node
    Merkle-->>UI: Merkle Root Hash Sealed
    
    UI->>PDFEngine: Generate Courtroom-Admissible PDF/A Document
    PDFEngine-->>UI: Return Downloadable, Tamper-Evident Signed PDF Dossier
    UI-->>Detective: Display Download Link + QR Verification Code for Judges/Attorneys
```

---

## 15. User Flow 12: Automated Simulation & Benchmark Test Harness

* **Primary Actor**: Forensic QA Engineer / Academic Researcher
* **Device**: Terminal / Automated CI/CD Pipeline

```mermaid
flowchart LR
    StartHarness["Researcher launches CHRONOS Benchmark Harness"] --> SelectDataset["1. Select Synthetic Scenario:\n'Armed Robbery with Spoofed Alibi & Video Footage'"]
    
    SelectDataset --> Injector["2. ScenarioInjector feeds synthetic crime data:\n• 100+ Physical & DNA photos\n• 10+ Multi-Camera CCTV Video streams\n• 50,000+ System/Cell Logs\n• 5 Suspect Profiles (1 True Perpetrator)"]
    
    Injector --> EngineRun["3. CHRONOS Core Engine processes case:\n• Hashing & Ingestion\n• Video Temporal Object Search\n• Min-Heap Timeline Sorting\n• Graph Traversal & SMT Physics Check\n• Adversarial Multi-Agent Debate"]
    
    EngineRun --> MetricsCalc["4. MetricsEngine evaluates engine output against known Ground Truth:\n• Precision: 98.4%\n• Recall: 96.8%\n• Video Timestamp Accuracy: 99.1%\n• False Accusation Rate (FAR): 0.0%\n• Grounding Score: 100.0%\n• Latency: 4.2 seconds"]
    
    MetricsCalc --> ExportReport["5. Export LaTeX / CSV Benchmark Table for Research Paper Publication"]
```

---

## 16. UI Screen Progression & Navigation Wireflow

```
+--------------------------------------------------------------------------------------------------+
|                                  PWA & DASHBOARD SCREEN FLOW                                     |
+--------------------------------------------------------------------------------------------------+

  [LOGIN / BIOMETRIC AUTH]
             │
             ▼
  [PRECINCT DASHBOARD] ───► [INITIALIZE NEW SCENE]
             │
             ├────────────────────────────────────────┬────────────────────────────────────────┐
             ▼                                        ▼                                        ▼
   [PWA MOBILE FIELD VIEW]                 [CASE INVESTIGATION ROOM]               [EVIDENCE VAULT TERMINAL]
   • 📸 Photo Macro Capture                • Swimlane Chrono Timeline              • Barcode Scanner View
   • 🎥 360 Walkthrough & CCTV Upload      • Interactive Graph Canvas              • Dual-Custodian Intake
   • 🧬 DNA / Bio Swab Scanner             • 🎬 Video Object Search ("Red Car")    • Storage Locker & Freezers
   • 🎙️ Witness/Culprit Voice Memos        • 🚶‍♂️ Biometric Gait Matcher             • Chain of Custody History
   • 🏷️ Barcode Evidence Bag Scanner       • AI Copilot Chat Drawer                • Merkle Proof Inspector
   • 📍 GPS & Offline Queue Status         • Multi-Agent Debate Inspector          • Cold-Chain Temp Logs
             │                                        │                                        │
             └────────────────────────────────────────┼────────────────────────────────────────┘
                                                      │
                                                      ▼
                                       [LEGAL & CONSTITUTIONAL AUDIT]
                                       • 4th Amendment Warrant Checker
                                       • Video Bystander Blur / PII Redactor
                                       • FRE 902 / 65B Cert Generator
                                                      │
                                                      ▼
                                       [SWORN COURT DOSSIER EXPORT]
                                       • Dual ECDSA Signature Pad
                                       • Merkle-DAG Verification Seal
                                       • Download Court-Admissible PDF/A
```

---

## 17. Summary of Key Human-in-the-Loop (HITL) Checkpoints

| Checkpoint | UI Screen | Sworn User Action | Legal / Evidentiary Effect |
| :--- | :--- | :--- | :--- |
| **Checkpoint A: Field Tagging** | PWA Camera / Audio / Bio Screen | Officer confirms auto-detected weapon/DNA label & statement speaker. | Prevents misclassification before cryptographic hashing. |
| **Checkpoint B: Video & Lead Approval** | Video Forensics / AI Copilot | Lead Detective confirms AI-detected video timestamps & disproved alibi. | Guarantees human review before legal search warrants are filed. |
| **Checkpoint C: Sworn Attestation** | Dossier Builder | Detective & Medical Examiner apply ECDSA digital signatures. | Satisfies 6th Amendment Confrontation Clause & Daubert Standard. |

