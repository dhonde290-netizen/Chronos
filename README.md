<p align="center">
  <img src="docs/images/chronos-logo.png" alt="Project CHRONOS" width="380" />
</p>

# Project CHRONOS 🛡️⏱️
> **CHRONOS**: **C**hronological **H**eterogeneous **R**econstruction, **O**bject-oriented **N**etwork **O**rchestration & **S**ynthesis System
> *An Autonomous Physical & Digital Forensic Intelligence Platform (Forensic PWA)*

[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.12+-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React%2019%20PWA-61DAFB.svg)](https://react.dev/)
[![Architecture](https://img.shields.io/badge/Architecture-OOP%20%2B%20DSA%20%2B%20Neuro--Symbolic-orange.svg)]()

---

## 📖 Overview

**Project CHRONOS** is a next-generation, court-admissible forensic intelligence platform that unifies **physical crime scene investigation** (weapons, ballistics, autopsies, fingerprint/DNA swabs, GPS) with **digital forensics** (network packet captures, server logs, phone extractions, CCTV timelines).

Built from the ground up on strong **Object-Oriented Programming (OOP)** design patterns, custom **Data Structures & Algorithms (DSA)**, **Multimodal RAG**, and an **Adversarial Multi-Agent Debate System with Constitutional & Legal Compliance**.

---

## 🏛️ Core Architecture Pillars

1. **Object-Oriented Domain Layer (OOP)**
   * Polymorphic Evidence Hierarchy (`BaseEvidence`, `PhysicalEvidence`, `DigitalEvidence`).
   * State Pattern-driven Chain of Custody (`COLLECTED` $\rightarrow$ `VAULT` $\rightarrow$ `LAB` $\rightarrow$ `COURT`).
2. **High-Performance Custom DSA Engine**
   * **Hetero-Temporal Graph (HT-FG)**: Directed Acyclic Graph (DAG) for multi-hop crime scene correlation.
   * **Min-Heap Priority Queue**: $O(\log N)$ chronological timeline synthesis across disparate devices.
   * **Merkle-DAG**: Cryptographically signed, tamper-evident audit ledger.
   * **Trie / Aho-Corasick**: Sub-millisecond IOC & weapon serial number prefix matching.
   * **Disjoint Set Union (DSU)**: Identity resolution & alias clustering.
3. **High-Precision Neuro-Symbolic AI & Multimodal GraphRAG**
   * **GraphRAG Subgraph Injection**: Fuses structural knowledge triples with dense vector search.
   * **Deterministic SMT Physics Solver (Z3)**: Validates time, distance, and speed bounds for alibis.
   * **Adversarial Multi-Agent Fact-Checking**: Prosecution Agent vs. Defense Agent vs. Legal & Constitutional Compliance Agent vs. Judge Synthesizer.
   * **Post-Generation Citation Guardrail**: Guarantees zero hallucinations with strict SHA-256 hash citations.
4. **Field-Ready Progressive Web App (PWA)**
   * Mobile camera photo capture with instant client-side SHA-256 hashing.
   * Offline-first IndexedDB buffer with automated background sync.
   * Barcode/QR tag scanner for physical evidence bags.

---

## 📂 Documentation & Blueprints

Detailed architectural specifications, research designs, and user flows can be found in:
* 📄 **[PROJECT_CONCEPT_AND_BLUEPRINT.md](PROJECT_CONCEPT_AND_BLUEPRINT.md)**: Master concept, beginner's glossary, comparative analysis, tech stack, and roadmap.
* 📐 **[SYSTEM_ARCHITECTURE_DESIGN.md](SYSTEM_ARCHITECTURE_DESIGN.md)**: Complete diagrammatic design, UML class diagrams, sequence flows, and node necessity breakdown.
* 🔄 **[USER_FLOW_AND_INVESTIGATION_LIFECYCLE.md](USER_FLOW_AND_INVESTIGATION_LIFECYCLE.md)**: Comprehensive user flows, sequence diagrams, persona matrix, and screen wireflows.
* 🚀 **[BACKEND_IMPLEMENTATION_PLAN.md](BACKEND_IMPLEMENTATION_PLAN.md)**: End-to-end backend roadmap, module structure, algorithmic specifications, and Phase 1–8 milestones.



---

## 🚀 Quick Start

To launch both the FastAPI backend and Vite frontend together:

```cmd
# Option 1: Double-click or run the batch launcher
start.bat

# Option 2: PowerShell launcher
.\run_chronos.ps1

# Option 3: npm
npm start
```

Or run them individually:
* **Backend**: `.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload`
* **Frontend**: `cd frontend && npm run dev`

Access the services:
* **Web Terminal**: [http://localhost:5173](http://localhost:5173)
* **Backend Swagger API**: [http://localhost:8000/docs](http://localhost:8000/docs)

### Authentication and Database Records

At startup, the backend creates missing tables and applies idempotent additive migrations to existing databases. The database stores case records and metadata, evidence metadata and analysis fields, custody transfers, timeline events, officer identities, and authentication events. Officer identities and assigned roles are synchronized from the `OFFICER_ACCOUNTS` JSON setting into the `officers` table. The database stores salted PBKDF2 passcode hashes, never the original passcodes. Configure a unique `SECRET_KEY` and non-demo officer accounts before using a production environment; the backend rejects the built-in development secret and account in production.

Successful logins, failed credential or role checks, and logouts are recorded in `authentication_events` with UTC timestamps, officer and role identifiers, session ID, client IP, and user agent. Passcodes and bearer tokens are excluded from these records. The `GET /api/v1/auth/audit` endpoint provides paginated access to these events for Lead Detectives and Vault Custodians. Logging out records the session ID and causes later API and WebSocket requests using that token to be rejected.

Database datetime fields are normalized to UTC. SQLite values are returned with an explicit `+00:00` offset, matching PostgreSQL timestamp behavior. Forensic event times also retain their Unix epoch value and include an ISO 8601 UTC representation in API responses. Original evidence files remain encrypted in the WORM vault; the database stores their vault path, cryptographic hashes, custody data, and extracted metadata. Derived graph structures are rebuilt from these durable records at startup.

For deployment, set `VITE_API_BASE_URL` in the Vercel project to the backend's public API root (for example, `https://<backend-host>/api/v1`). Set `DATABASE_URL`, `SECRET_KEY`, `ENVIRONMENT=production`, and the production `OFFICER_ACCOUNTS` JSON on the backend host. The frontend uses bearer-token authentication and does not send cookies. A production frontend build without `VITE_API_BASE_URL` now reports a backend configuration error instead of silently trying to connect to the visitor's localhost.

To inspect the configured database from the repository root in PowerShell, run:

```powershell
.\.venv\Scripts\python.exe -m backend.app.db.cli status
.\.venv\Scripts\python.exe -m backend.app.db.cli officers
.\.venv\Scripts\python.exe -m backend.app.db.cli auth --limit 50
```

You can also connect pgAdmin or DBeaver to the PostgreSQL instance using the connection settings in `.env`; keep those credentials private. The CLI status output reports row counts without printing the connection URL.

---

## 🛠️ Technology Stack

* **Backend**: Python 3.12+, FastAPI, Pydantic v2
* **DSA & Graph Analytics**: Custom Python implementations, NetworkX
* **AI & RAG**: Google Gemini Vision / OpenCLIP, LangGraph, ChromaDB / Qdrant
* **Formal Verification**: Z3 Theorem Prover
* **Cryptographic Vault**: `cryptography`, `hashlib` (SHA-256 Merkle-DAG)
* **Frontend PWA**: React 19, TypeScript, Vite, TailwindCSS, IndexedDB (Dexie.js), Workbox

---

## 📜 License
This project is licensed under the MIT License.
