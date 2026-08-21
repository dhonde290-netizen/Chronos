# Project CHRONOS: Comprehensive User Flow & Investigation Lifecycle
> **CHRONOS**: **C**hronological **H**eterogeneous **R**econstruction, **O**bject-oriented **N**etwork **O**rchestration & **S**ynthesis System
> *End-to-End User Experience, Role-Based Workflows, UI Interactions, and Operational Lifecycles*

---

## 📑 Table of Contents
1. [User Personas & Role Matrix](#1-user-personas--role-matrix)
2. [High-Level Master Investigation Lifecycle (Macro Journey)](#2-high-level-master-investigation-lifecycle-macro-journey)
3. [User Flow 1: Case Creation & Team Briefing](#3-user-flow-1-case-creation--team-briefing)
4. [User Flow 2: On-Scene Physical & Digital Evidence Ingestion (PWA Mobile Flow)](#4-user-flow-2-on-scene-physical--digital-evidence-ingestion-pwa-mobile-flow)
5. [User Flow 3: Evidence Locker Intake & Dual-Custodian Chain of Custody](#5-user-flow-3-evidence-locker-intake--dual-custodian-chain-of-custody)
6. [User Flow 4: Lab Forensic Analysis & Multi-Source Log Ingestion](#6-user-flow-4-lab-forensic-analysis--multi-source-log-ingestion)
7. [User Flow 5: Chronological Timeline Reconstruction & Anomaly Detection](#7-user-flow-5-chronological-timeline-reconstruction--anomaly-detection)
8. [User Flow 6: Visual Crime Graph Exploration & Multi-Hop Traversal](#8-user-flow-6-visual-crime-graph-exploration--multi-hop-traversal)
9. [User Flow 7: AI Forensic Copilot & Alibi Buster Query Flow](#9-user-flow-7-ai-forensic-copilot--alibi-buster-query-flow)
10. [User Flow 8: Legal & Constitutional Admissibility Audit](#10-user-flow-8-legal--constitutional-admissibility-audit)
11. [User Flow 9: Sworn Attestation & Court Dossier Export](#11-user-flow-9-sworn-attestation--court-dossier-export)
12. [User Flow 10: Automated Simulation & Benchmark Test Harness](#12-user-flow-10-automated-simulation--benchmark-test-harness)
13. [UI Screen Progression & Navigation Wireflow](#13-ui-screen-progression--navigation-wireflow)

---

## 1. User Personas & Role Matrix

Project CHRONOS is engineered around **4 distinct sworn forensic roles**, each with strictly governed privileges and dedicated UI workflows:

```
+--------------------------------------------------------------------------------------------------+
|                                    CHRONOS USER PERSONA MATRIX                                   |
+--------------------------------------------------------------------------------------------------+
```

| Persona Role | Primary Device | Primary Objectives | Key Capabilities & Permissions |
| :--- | :--- | :--- | :--- |
| **1. Field Officer / First Responder** | Smartphone / Tablet (PWA) | Secure the physical crime scene, capture weapon/biological photos, scan evidence bags, record GPS. | • Live camera evidence photo capture<br>• Offline IndexedDB local buffer<br>• Barcode & QR tag registration |
| **2. Forensic Lab Specialist / Medical Examiner** | Lab Desktop / Tablet | Perform ballistics, DNA matching, toxicological screening, autopsy time-of-death (TOD) estimation. | • Chain of custody intake & transfer<br>• Upload structured lab reports<br>• Update item physical state (`LAB_ANALYSIS`) |
| **3. Lead Detective / Criminal Investigator** | Workstation / Laptop | Correlate multi-source clues, explore the crime graph, test alibis, cross-examine hypotheses via AI. | • Full case orchestration & timeline review<br>• Graph traversal & entity clustering<br>• Query AI Copilot & approve leads (HITL) |
| **4. Legal Prosecutor / Chief Examiner** | Desktop / Courtroom Tablet | Verify constitutional compliance (warrants, FRE 902), inspect Merkle hash proofs, sign court dossier. | • 4th/5th Amendment warrant audits<br>• Privacy & PII redaction checks<br>• Apply sworn cryptographic ECDSA signature |

---

## 2. High-Level Master Investigation Lifecycle (Macro Journey)

```mermaid
flowchart TD
    subgraph Phase1 ["PHASE 1: ON-SCENE RESPONSE"]
        Step1["1. Case Initialized\n(Lead Detective)"] --> Step2["2. Physical Evidence Photographed & Bagged\n(Field Officer on PWA)"]
        Step2 --> Step3["3. Instant SHA-256 Hashing & GPS Tagging\n(Client-Side WebCrypto)"]
    end

    subgraph Phase2 ["PHASE 2: LAB INTAKE & BULK INGESTION"]
        Step3 --> Step4["4. Evidence Locker Dual-Custodian Handshake\n(State: STORED_IN_VAULT)"]
        Step4 --> Step5["5. Lab Reports & Digital Phone/CCTV Logs Ingested\n(State: UNDER_LAB_ANALYSIS)"]
    end

    subgraph Phase3 ["PHASE 3: CORE DSA & TIMELINE ENGINE"]
        Step5 --> Step6["6. Min-Heap Multi-Stream Timeline Synthesis\n(Slices events into sorted chronology)"]
        Step6 --> Step7["7. Hetero-Temporal Graph Construction\n(Links Suspects -> Weapons -> Locations)"]
    end

    subgraph Phase4 ["PHASE 4: NEURO-SYMBOLIC AI & ALIBI BREAKING"]
        Step7 --> Step8["8. AI Copilot Adversarial Debate & SMT Solver\n(Pros vs. Def vs. Legal cross-examination)"]
        Step8 --> Step9["9. Alibi Contradiction Flagged & Lead Approved\n(HITL Detective Checkpoint)"]
    end

    subgraph Phase5 ["PHASE 5: COURT ATTESTATION & TRIAL"]
        Step9 --> Step10["10. Legal Admissibility & Privacy Audit\n(FRE 902 / 4th Amend Warrant verification)"]
        Step10 --> Step11["11. Sworn ECDSA Digital Signature Applied\n(Chief Medical Examiner / Prosecutor)"]
        Step11 --> Step12["12. Courtroom PDF/A Dossier Exported"]
    end
```

---

## 3. User Flow 1: Case Creation & Team Briefing

* **Primary Actor**: Lead Detective / Precinct Supervisor
* **Device**: Desktop / Laptop Dashboard

```mermaid
sequenceDiagram
    autonumber
    actor Detective as Lead Detective
    participant UI as CHRONOS Case Dashboard
    participant API as FastAPI Cases Router
    participant Domain as Case Aggregate (OOP)
    participant Merkle as Merkle-DAG Ledger

    Detective->>UI: Click "Initialize New Investigation"
    UI->>Detective: Render Case Initialization Modal
    Detective->>UI: Enter Case Title ("Armed Robbery - Downtown Jewelry Store"), Incident Type ("Armed Robbery / Homicide"), Crime Window Estimate, and Assign Detective Badges
    UI->>API: POST /api/v1/cases (CasePayload)
    API->>Domain: CaseFactory.create_case(payload)
    Domain->>Domain: Generate Case UUID & Initial Status (ACTIVE)
    Domain->>Merkle: Append Genesis Case Node (CaseID + CreatorBadge + Timestamp)
    Merkle-->>Domain: Signed Genesis Hash
    Domain-->>API: CaseCreatedResponse
    API-->>UI: 201 Created (Redirect to Case Workspace)
    UI-->>Detective: Display Interactive Case Room & Broadcast WebSocket Alert to Assigned Officers
```

---

## 4. User Flow 2: On-Scene Physical & Digital Evidence Ingestion (PWA Mobile Flow)

* **Primary Actor**: Field Forensic Officer
* **Device**: Mobile Phone / Field Tablet (Progressive Web App)

```mermaid
flowchart TD
    Start(["Officer arrives at physical crime scene"]) --> OpenPWA["1. Open CHRONOS PWA on Mobile"]
    OpenPWA --> CheckNet{"Is Network Available?"}
    
    CheckNet -->|"NO (Basement / Dead Zone)"| OfflineMode["Activate Offline Mode\n(Local IndexedDB Buffer)"]
    CheckNet -->|"YES (4G / 5G / WiFi)"| OnlineMode["Direct Cloud Ingestion Mode"]

    OfflineMode --> SnapPhoto["2. Tap Camera Button & Snap Evidence Photo\n(Weapon / Shell Casing / Footprint)"]
    OnlineMode --> SnapPhoto

    SnapPhoto --> LocalHash["3. WebCrypto Background Worker Computes SHA-256 Bitstream Hash\n& Reads Hardware Geolocation (Lat/Long)"]
    LocalHash --> AIDetect["4. On-Device AI Auto-Suggests Category:\n'9mm Shell Casing - Fired'"]
    
    AIDetect --> HITL_A{"HITL Checkpoint A:\nOfficer reviews photo & tag\nDoes tag match reality?"}
    
    HITL_A -->|"Officer Edits Tag"| UpdateTag["Update Description & Category"]
    HITL_A -->|"Officer Confirms"| ScanBag["5. Camera Scans Barcode on Physical Evidence Bag\n(e.g., 'BAG-2026-9041')"]
    
    UpdateTag --> ScanBag
    ScanBag --> SealItem["6. Item Sealed in Tamper-Proof Bag\nEntry saved to IndexedDB"]
    
    SealItem --> SyncTrigger{"Device Back Online?"}
    SyncTrigger -->|"YES"| AutoSync["7. Background Sync uploads Payload & Hash to Central Server"]
    AutoSync --> MerkleAppend["8. Merkle-DAG appends Leaf Node & returns Signed Custody Receipt"]
    MerkleAppend --> Success["Screen shows Green Verified Checkmark\nReady for next evidence item"]
```

---

## 5. User Flow 3: Evidence Locker Intake & Dual-Custodian Chain of Custody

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

    Officer->>Terminal: Bring physical evidence bags (e.g. `BAG-9041`)
    Custodian->>Terminal: Scan Evidence Bag Barcode
    Terminal->>Terminal: Fetch Evidence Metadata & Current State (`SCENE_COLLECTED`)
    
    Custodian->>Terminal: Enter Assigned Physical Locker Number (`Locker #402, Shelf B`)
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

## 6. User Flow 4: Lab Forensic Analysis & Multi-Source Log Ingestion

* **Primary Actor**: Forensic Lab Specialist (Ballistics / DNA / Digital)
* **Device**: Laboratory Workstation

```mermaid
flowchart TD
    LabStart(["Lab Tech receives Evidence Item"]) --> ScanIn["1. Scan Bag Barcode & Check Out for Analysis\n(State: UNDER_LAB_ANALYSIS)"]
    
    ScanIn --> PerformTest{"Select Analysis Type"}
    
    PerformTest -->|"Ballistics Lab"| BalTest["Examine Casing Rifling Marks & Caliber\nExtract Firearm Serial Number"]
    PerformTest -->|"Autopsy / Toxicology"| MedTest["Estimate Time of Death (TOD) Window\nExtract Toxicology & Cause of Death"]
    PerformTest -->|"Digital Forensics"| DigTest["Parse Cellebrite Phone Extractions\nExtract Call Logs, SMS, and Cell Pings"]
    PerformTest -->|"CCTV Video"| VidTest["Run Object Tracking & Vehicle Plate Recognition\nExtract Timestamped Sightings"]

    BalTest --> UploadReport["2. Upload Structured Lab PDF & Extracted Metadata"]
    MedTest --> UploadReport
    DigTest --> UploadReport
    VidTest --> UploadReport

    UploadReport --> AutoIngest["3. Ingestion Engine Pipeline:\n• Asynchronous Vector & Text Chunking\n• OpenCLIP Visual Embedding Generation\n• Trie Prefix Matching against Stolen Weapons / IOCs\n• Hetero-Temporal Graph Edge Creation"]

    AutoIngest --> Done["4. Item Returned to Vault\nState: ANALYSIS_COMPLETE"]
```

---

## 7. User Flow 5: Chronological Timeline Reconstruction & Anomaly Detection

* **Primary Actor**: Lead Detective
* **Device**: Interactive Desktop Workspace

```mermaid
sequenceDiagram
    autonumber
    actor Detective as Lead Detective
    participant UI as Interactive Timeline View
    participant TimelineAPI as Timeline Controller
    participant MinHeap as Min-Heap Timeline Synthesizer (DSA)
    participant AnomalyEngine as Clock Skew & Drift Anomaly Detector

    Detective->>UI: Navigate to "Case Timeline" Tab
    Detective->>UI: Select Time Window [00:00 AM - 04:00 AM] & Filter by (CCTV, Cell Pings, Sensors, Autopsy)
    UI->>TimelineAPI: GET /api/v1/timeline?case_id=CASE-99&start=...&end=...
    TimelineAPI->>MinHeap: merge_event_streams(sources=[cctv, call_logs, alarm_logs, autopsy])
    MinHeap->>MinHeap: Execute O(M log K) Heap Extraction
    MinHeap-->>TimelineAPI: Chronologically Ordered Unified Event Stream
    
    TimelineAPI->>AnomalyEngine: scan_temporal_anomalies(event_stream)
    AnomalyEngine->>AnomalyEngine: Detect 14-minute clock drift on Alley CCTV Camera #3
    AnomalyEngine-->>TimelineAPI: Stream with Highlighted Anomaly Flags
    
    TimelineAPI-->>UI: Return Structured Timeline JSON
    UI-->>Detective: Render Interactive Zoomable Swimlane Timeline with Color-Coded Event Types & Anomaly Banners
```

---

## 8. User Flow 6: Visual Crime Graph Exploration & Multi-Hop Traversal

* **Primary Actor**: Lead Detective
* **Device**: Case Investigation Workspace (Vis.js / Cytoscape Graph Canvas)

```mermaid
flowchart TD
    OpenGraph["Detective opens Interactive Graph Canvas"] --> RenderGraph["1. Engine renders Hetero-Temporal Graph (HT-FG)\n(Nodes: Suspects, Weapons, Cars, Phones, Scene)"]
    
    RenderGraph --> ActionSelect{"Detective Action"}
    
    ActionSelect -->|"Select Node"| InspectNode["2. Click 'Suspect Mark Davis'\nSidebar displays phone, vehicles, alibi statements"]
    ActionSelect -->|"Find Connection"| MultiHopQuery["3. Click 'Find Shortest Path between Mark & Murder Weapon'"]
    ActionSelect -->|"Cluster Aliases"| RunDSU["4. Trigger DSU Entity Resolution\n(Merges 'Ghost' alias + Phone + Plate into 1 Cluster)"]

    MultiHopQuery --> GraphAlgo["4. Backend runs BFS / Dijkstra Path Traversal on DAG"]
    GraphAlgo --> HighlightPath["5. UI highlights the exact causal pathway:\n[Mark] -> owns -> [Black Sedan] -> seen_at [01:10] -> [Scene] -> contains -> [9mm Casing]"]
    
    HighlightPath --> AddExhibit["6. Detective clicks 'Pin Path to Case Theory'"]
```

---

## 9. User Flow 7: AI Forensic Copilot & Alibi Buster Query Flow

* **Primary Actor**: Lead Detective
* **Device**: AI Copilot Chat Panel

```mermaid
sequenceDiagram
    autonumber
    actor Detective as Lead Detective
    participant CopilotUI as AI Copilot Panel
    participant Orch as Master Workflow Orchestrator
    participant DualRAG as GraphRAG + Vector Store
    participant SMT as Z3 Deterministic Physics Solver
    participant MultiAgent as Adversarial Multi-Agent Loop
    participant Guardrail as Citation Guardrail Interceptor

    Detective->>CopilotUI: Types: "Verify if Suspect Mark Davis has a valid alibi for the murder between 01:15 and 01:45 AM"
    CopilotUI->>Orch: POST /api/v1/ai/investigate-alibi
    
    Orch->>DualRAG: Retrieve Suspect Statements, Autopsy TOD, and Graph Triples
    DualRAG-->>Orch: Suspect claim: "At Diner 20 mi away", TOD: [01:15, 01:45], Phone Ping: 01:22 AM near scene
    
    Orch->>SMT: Calculate travel speed: Distance=20 mi, Delta_T=5 min (Ping at 01:22 to Diner at 01:27)
    SMT-->>Orch: ❌ Speed required = 240 mph (PHYSICALLY IMPOSSIBLE)
    
    Orch->>MultiAgent: Dispatch Parallel Adversarial Debate (Prosecution vs. Defense vs. Legal)
    MultiAgent-->>Orch: Defense concedes impossibility; Legal confirms cell ping search warrant is valid
    
    Orch->>Guardrail: Pass Drafted Report for Verification
    Guardrail->>Guardrail: Verify SHA-256 Hashes for Autopsy p.3 & Cell Tower Log #881
    Guardrail-->>Orch: 100% Grounded & Verified
    
    Orch-->>CopilotUI: Return Formatted Verdict with Exact Citations & Speed Breakdown
    CopilotUI-->>Detective: 🚨 Display "ALIBI DISPROVED (99.2% Confidence)" + Button: [Approve Lead for Prosecution]
```

---

## 10. User Flow 8: Legal & Constitutional Admissibility Audit

* **Primary Actor**: Legal Compliance Officer / Prosecutor
* **Device**: Legal Audit Dashboard

```mermaid
flowchart TD
    TriggerAudit["Prosecutor triggers 'Pre-Trial Admissibility Audit'"] --> AgentScan["1. Legal & Constitutional Compliance Agent scans Case Dossier"]
    
    AgentScan --> AuditChecks{"Automated Legal Scans"}
    
    AuditChecks --> WarrantAudit["2. 4th Amendment Search Warrant Scope Check:\nDid cell tower dump exceed judicial warrant boundaries?"]
    AuditChecks --> CustodyAudit["3. FRE 902 / Sec 65B Chain of Custody Audit:\nAre all cryptographic Merkle hashes unbroken?"]
    AuditChecks --> MirandaAudit["4. 5th Amendment Miranda Rights Check:\nWas suspect statement voluntary and recorded?"]
    AuditChecks --> PrivacyAudit["5. PII & Bystander Redaction:\nDetects innocent bystanders in bulk logs"]

    WarrantAudit --> MergeResults["6. Merge Audit Findings"]
    CustodyAudit --> MergeResults
    MirandaAudit --> MergeResults
    PrivacyAudit --> MergeResults

    MergeResults --> EvalStatus{"Are All Rules Satisfied?"}
    
    EvalStatus -->|"Violation Found"| FlagIssue["🚨 Flag Inadmissible Evidence:\nTag item as 'Fruit of Poisonous Tree' & redact from trial"]
    EvalStatus -->|"Compliant"| IssueCert["✅ Issue Certificate of Statutory Admissibility\nCase approved for Trial Exhibit"]
```

---

## 11. User Flow 9: Sworn Attestation & Court Dossier Export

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
    Builder->>Builder: Assemble Executive Summary, Incident Timeline, Physical Exhibits, Ballistics Charts, and Merkle Proofs
    Builder-->>UI: Render Interactive Draft Dossier for Final Review
    
    Detective->>UI: Review findings & click "Attest as Lead Investigator"
    Detective->>UI: Authenticate via Cryptographic ECDSA Key
    
    Examiner->>UI: Review Autopsy & Physical Evidence findings
    Examiner->>UI: Authenticate via Cryptographic ECDSA Key ("Sworn Medical Attestation")
    
    UI->>Merkle: Seal Dossier State & Bind Dual-ECDSA Signatures to Root Node
    Merkle-->>UI: Merkle Root Hash Sealed
    
    UI->>PDFEngine: Generate Courtroom-Admissible PDF/A Document
    PDFEngine-->>UI: Return Downloadable, Tamper-Evident Signed PDF Dossier
    UI-->>Detective: Display Download Link + QR Verification Code for Judges/Attorneys
```

---

## 12. User Flow 10: Automated Simulation & Benchmark Test Harness

* **Primary Actor**: Forensic QA Engineer / Academic Researcher
* **Device**: Terminal / Automated CI/CD Pipeline

```mermaid
flowchart LR
    StartHarness["Researcher launches CHRONOS Benchmark Harness"] --> SelectDataset["1. Select Synthetic Scenario:\n'Armed Robbery with Spoofed Alibi'"]
    
    SelectDataset --> Injector["2. ScenarioInjector feeds synthetic crime data:\n• 100+ Physical photos\n• 50,000+ System/Cell Logs\n• 5 Suspect Profiles (1 True Perpetrator)"]
    
    Injector --> EngineRun["3. CHRONOS Core Engine processes case:\n• Hashing & Ingestion\n• Min-Heap Timeline Sorting\n• Graph Traversal & SMT Physics Check\n• Adversarial Multi-Agent Debate"]
    
    EngineRun --> MetricsCalc["4. MetricsEngine evaluates engine output against known Ground Truth:\n• Precision: 98.4%\n• Recall: 96.8%\n• False Accusation Rate (FAR): 0.0%\n• Grounding Score: 100.0%\n• Latency: 4.2 seconds"]
    
    MetricsCalc --> ExportReport["5. Export LaTeX / CSV Benchmark Table for Research Paper Publication"]
```

---

## 13. UI Screen Progression & Navigation Wireflow

```
+--------------------------------------------------------------------------------------------------+
|                                  PWA & DASHBOARD SCREEN FLOW                                     |
+--------------------------------------------------------------------------------------------------+

  [LOGIN / BIOMETRIC AUTH]
             │
             ▼
  [PRECINCT DASHBOARD] ───► [INITIALIZE NEW CASE]
             │
             ├────────────────────────────────────────┬────────────────────────────────────────┐
             ▼                                        ▼                                        ▼
   [PWA MOBILE FIELD VIEW]                 [CASE INVESTIGATION ROOM]               [EVIDENCE VAULT TERMINAL]
   • Camera Live View                      • Swimlane Chrono Timeline              • Barcode Scanner View
   • GPS Coordinate Tag                    • Interactive Graph Canvas              • Dual-Custodian Intake
   • Auto-Tag Confirm (HITL)               • AI Copilot Chat Drawer                • Storage Locker Grid
   • Offline Queue Status                  • Multi-Agent Debate Inspector          • Chain of Custody History
             │                                        │                                        │
             └────────────────────────────────────────┼────────────────────────────────────────┘
                                                      │
                                                      ▼
                                       [LEGAL & CONSTITUTIONAL AUDIT]
                                       • 4th Amendment Warrant Checker
                                       • PII & Bystander Redactor
                                       • FRE 902 / 65B Cert Generator
                                                      │
                                                      ▼
                                       [SWORN COURT DOSSIER EXPORT]
                                       • Dual ECDSA Signature Pad
                                       • Merkle-DAG Verification Seal
                                       • Download Court-Admissible PDF/A
```

---

## 14. Summary of Key Human-in-the-Loop (HITL) Checkpoints

| Checkpoint | UI Screen | Sworn User Action | Legal / Evidentiary Effect |
| :--- | :--- | :--- | :--- |
| **Checkpoint A: Field Tagging** | PWA Camera Screen | Officer confirms auto-detected weapon/item label. | Prevents misclassification before cryptographic hashing. |
| **Checkpoint B: Lead Approval** | AI Copilot Drawer | Lead Detective reviews disproved alibi & approves formal pursuit. | Guarantees human intent before legal search warrants are filed. |
| **Checkpoint C: Sworn Attestation** | Dossier Builder | Detective & Medical Examiner apply ECDSA digital signatures. | Satisfies 6th Amendment Confrontation Clause & Daubert Standard. |
