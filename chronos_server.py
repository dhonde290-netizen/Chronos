"""
Project CHRONOS Live Forensic REST API Server.
Zero-dependency, pure Python standard library HTTP service connected to chronos_forensics.db.
Fully compatible with Windows Smart App Control (no native C wheels or unsigned DLLs).
Provides real-time CRUD synchronization between the React web UI and the SQLite forensic database.
"""

import sys
import os
import json
import sqlite3
import uuid
import datetime
import urllib.parse
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

PORT = 8000
DB_FILE = os.path.join(os.path.dirname(__file__), "chronos_forensics.db")

def get_db():
    con = sqlite3.connect(DB_FILE, timeout=10)
    con.row_factory = sqlite3.Row
    return con

class ChronosAPIHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        # Keep terminal output clean
        sys.stderr.write(f"[{datetime.datetime.now().strftime('%H:%M:%S')}] {args[0]} -> {args[1]}\n")

    def _send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, HEAD")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, Range")

    def _send_json(self, status_code, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status_code)
        self._send_cors_headers()
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json(self):
        content_length = int(self.headers.get("Content-Length", 0))
        if content_length > 0:
            raw = self.rfile.read(content_length).decode("utf-8")
            try:
                return json.loads(raw)
            except Exception:
                return {}
        return {}

    def do_OPTIONS(self):
        self.send_response(204)
        self._send_cors_headers()
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/")
        if not path:
            path = "/"
        
        # 1. OpenAPI specification (Enables checkSuspectSupport in frontend)
        if path == "/openapi.json":
            spec = {
                "openapi": "3.0.0",
                "info": {"title": "CHRONOS API", "version": "1.0.0"},
                "paths": {
                    "/api/v1/cases/{case_number}/suspects": {"get": {}, "put": {}, "delete": {}},
                    "/api/v1/cases/": {"get": {}, "post": {}},
                    "/api/v1/evidence/": {"get": {}, "post": {}}
                }
            }
            return self._send_json(200, spec)

        # 2. List all cases
        if path == "/api/v1/cases":
            con = get_db()
            cases = con.execute("SELECT * FROM cases ORDER BY created_at DESC").fetchall()
            result = []
            for c in cases:
                ev_count = con.execute("SELECT count(*) FROM evidence WHERE case_id = ?", (c["id"],)).fetchone()[0]
                loc = c["incident_location"]
                try:
                    loc = json.loads(loc) if loc else {"address": "Crime Scene"}
                except Exception:
                    loc = {"address": str(loc)}
                result.append({
                    "id": c["id"],
                    "case_number": c["case_number"],
                    "title": c["title"],
                    "incident_type": c["incident_type"],
                    "description": c["description"] or "",
                    "status": c["status"],
                    "lead_investigator_id": c["lead_investigator_id"],
                    "incident_location": loc,
                    "incident_datetime": c["incident_datetime"],
                    "merkle_root_hash": c["merkle_root_hash"],
                    "is_court_sealed": bool(c["is_court_sealed"]),
                    "evidence_count": ev_count
                })
            con.close()
            return self._send_json(200, result)

        # 3. Get single case
        if path.startswith("/api/v1/cases/") and not path.endswith("/suspects"):
            case_number = path.split("/api/v1/cases/")[1]
            con = get_db()
            c = con.execute("SELECT * FROM cases WHERE case_number = ? OR id = ?", (case_number, case_number)).fetchone()
            con.close()
            if c:
                loc = c["incident_location"]
                try:
                    loc = json.loads(loc) if loc else {"address": "Crime Scene"}
                except Exception:
                    loc = {"address": str(loc)}
                return self._send_json(200, {
                    "id": c["id"],
                    "case_number": c["case_number"],
                    "title": c["title"],
                    "incident_type": c["incident_type"],
                    "description": c["description"] or "",
                    "status": c["status"],
                    "lead_investigator_id": c["lead_investigator_id"],
                    "incident_location": loc,
                    "incident_datetime": c["incident_datetime"],
                    "merkle_root_hash": c["merkle_root_hash"]
                })
            return self._send_json(404, {"detail": "Case not found"})

        # 4. List suspects for a case
        if path.startswith("/api/v1/cases/") and path.endswith("/suspects"):
            parts = path.split("/")
            case_number = parts[4]
            con = get_db()
            rows = con.execute("SELECT * FROM suspects WHERE case_number = ? ORDER BY created_at ASC", (case_number,)).fetchall()
            con.close()
            result = []
            for r in rows:
                result.append({
                    "id": r["id"],
                    "name": r["name"],
                    "alias": r["alias"] or "",
                    "role": r["role"] or "Person of Interest",
                    "threatLevel": r["threat_level"] or "ELEVATED",
                    "gaitMatchConfidence": float(r["gait_match_confidence"] or 80.0),
                    "alibiStatus": r["alibi_status"] or "VERIFYING",
                    "avatarUrl": r["avatar_url"] or "",
                    "knownLocation": r["known_location"] or "",
                    "vehicle": r["vehicle"] or "",
                    "notes": r["notes"] or ""
                })
            return self._send_json(200, result)

        # 5. List evidence for a case
        if path.startswith("/api/v1/evidence/case/"):
            case_number = path.split("/api/v1/evidence/case/")[1]
            con = get_db()
            c = con.execute("SELECT id FROM cases WHERE case_number = ? OR id = ?", (case_number, case_number)).fetchone()
            case_id = c["id"] if c else case_number
            rows = con.execute("SELECT * FROM evidence WHERE case_id = ? ORDER BY collected_at DESC", (case_id,)).fetchall()
            con.close()
            result = []
            for r in rows:
                meta = {}
                if r["extra_metadata"]:
                    try:
                        meta = json.loads(r["extra_metadata"])
                    except Exception:
                        pass
                result.append({
                    "id": r["id"],
                    "evidence_tag": r["evidence_tag"],
                    "case_id": r["case_id"],
                    "evidence_type": r["evidence_type"],
                    "description": r["description"],
                    "collected_by": r["collected_by"],
                    "collected_at": r["collected_at"],
                    "sha256_hash": r["sha256_hash"],
                    "custody_state": r["custody_state"],
                    "tamper_seal_broken": bool(r["tamper_seal_broken"]),
                    "extra_metadata": meta
                })
            return self._send_json(200, result)

        # 6. List timeline events for a case
        if path.startswith("/api/v1/evidence/timeline/"):
            case_number = path.split("/api/v1/evidence/timeline/")[1]
            con = get_db()
            c = con.execute("SELECT id FROM cases WHERE case_number = ? OR id = ?", (case_number, case_number)).fetchone()
            case_id = c["id"] if c else case_number
            rows = con.execute("SELECT * FROM timeline_events WHERE case_id = ? ORDER BY timestamp_epoch ASC", (case_id,)).fetchall()
            con.close()
            result = []
            for r in rows:
                loc = r["location"]
                try:
                    loc = json.loads(loc) if loc else {"address": "Scene"}
                except Exception:
                    loc = {"address": str(loc)}
                result.append({
                    "id": r["id"],
                    "event_id": r["event_id"],
                    "timestamp_epoch": r["timestamp_epoch"],
                    "event_type": r["event_type"],
                    "title": r["title"],
                    "description": r["description"],
                    "source_ref": r["source_ref"],
                    "sha256_hash": r["sha256_hash"],
                    "location": loc,
                    "confidence": r["confidence"]
                })
            return self._send_json(200, result)

        return self._send_json(404, {"detail": "Endpoint not found"})

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/")
        data = self._read_json()

        # Auth token endpoint
        if path == "/api/v1/auth/token":
            return self._send_json(200, {
                "access_token": "chronos_authenticated_session_token",
                "token_type": "bearer",
                "officer": {"badge": "MH-8831", "role": "LEAD_DETECTIVE"}
            })

        # Create new case
        if path == "/api/v1/cases":
            case_number = data.get("case_number", f"CASE-MH-{datetime.datetime.now().strftime('%M%S')}")
            title = data.get("title", f"Investigation {case_number}")
            inc_type = data.get("incident_type", "BURGLARY")
            desc = data.get("description", "")
            lead = data.get("lead_investigator_id", "OFF-8821")
            loc_json = json.dumps(data.get("incident_location", {"address": "Field Scene"}))
            case_id = str(uuid.uuid4())
            now_iso = datetime.datetime.now().isoformat()
            
            con = get_db()
            con.execute("""
                INSERT INTO cases (id, case_number, title, incident_type, description, status, lead_investigator_id, incident_location, incident_datetime, merkle_root_hash, is_court_sealed, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, 'ACTIVE_INVESTIGATION', ?, ?, ?, 'UNSEALED', 0, ?, ?)
            """, (case_id, case_number, title, inc_type, desc, lead, loc_json, now_iso, now_iso, now_iso))
            con.commit()
            con.close()
            return self._send_json(201, {
                "id": case_id,
                "case_number": case_number,
                "title": title,
                "status": "ACTIVE_INVESTIGATION",
                "lead_investigator_id": lead
            })

        # Ingest evidence
        if path.startswith("/api/v1/evidence/"):
            case_num = data.get("case_number", "CASE-MH-8821")
            tag = data.get("evidence_tag", f"MH-POL-TAG-{datetime.datetime.now().strftime('%M%S')}")
            desc = data.get("description", data.get("title", "Recovered evidentiary item"))
            ev_type = path.split("/")[-1].upper()
            if ev_type in ("WEAPON", "PHYSICAL"):
                ev_type = "BALLISTIC_CASING" if "bullet" in desc.lower() or "casing" in desc.lower() else "PHYSICAL_DEVICE"
            elif ev_type == "DNA":
                ev_type = "BIOLOGICAL_SAMPLE"
            elif ev_type == "PHOTO":
                ev_type = "DIGITAL_PHOTO"
            
            con = get_db()
            c = con.execute("SELECT id FROM cases WHERE case_number = ? OR id = ?", (case_num, case_num)).fetchone()
            case_id = c["id"] if c else str(uuid.uuid4())
            ev_id = str(uuid.uuid4())
            now_iso = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S IST")
            sha256 = data.get("sha256_hash", uuid.uuid4().hex + uuid.uuid4().hex[:32])
            
            con.execute("""
                INSERT OR REPLACE INTO evidence (id, evidence_tag, case_id, evidence_type, description, collected_by, collected_at, gps_latitude, gps_longitude, sha256_hash, custody_state, tamper_seal_broken)
                VALUES (?, ?, ?, ?, ?, 'Inspector Ramesh Sawant (Badge #MH-8831)', ?, 19.0760, 72.8777, ?, 'EVIDENCE_LOCKER', 0)
            """, (ev_id, tag, case_id, ev_type, desc, now_iso, sha256))
            con.commit()
            con.close()
            return self._send_json(201, {
                "id": ev_id,
                "evidence_tag": tag,
                "sha256_hash": sha256,
                "status": "SUCCESS"
            })

        # Add timeline event
        if path.startswith("/api/v1/evidence/timeline") or path == "/api/v1/evidence/timeline-event":
            case_num = data.get("case_number", "CASE-MH-8821")
            title = data.get("title", "Forensic Event")
            desc = data.get("description", "")
            ev_type = data.get("event_type", "DIGITAL")
            source = data.get("source_ref", "System Gateway")
            event_id = data.get("id", f"EVT-{datetime.datetime.now().strftime('%M%S')}")
            
            con = get_db()
            c = con.execute("SELECT id FROM cases WHERE case_number = ? OR id = ?", (case_num, case_num)).fetchone()
            case_id = c["id"] if c else case_num
            now_epoch = datetime.datetime.now().timestamp()
            row_id = str(uuid.uuid4())
            sha256 = uuid.uuid4().hex[:32]
            
            con.execute("""
                INSERT INTO timeline_events (id, case_id, event_id, timestamp_epoch, event_type, title, description, source_ref, sha256_hash, location, confidence, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, '{"address": "Crime Scene"}', 0.98, CURRENT_TIMESTAMP)
            """, (row_id, case_id, event_id, now_epoch, ev_type, title, desc, source, sha256))
            con.commit()
            con.close()
            return self._send_json(201, {"status": "SUCCESS", "event_id": event_id})

        return self._send_json(404, {"detail": "Endpoint not found"})

    def do_PUT(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/")
        data = self._read_json()

        # Save / Update Suspect
        # Route: /api/v1/cases/{case_number}/suspects/{suspect_id}
        if "/suspects/" in path:
            parts = path.split("/")
            case_number = parts[4]
            suspect_id = parts[6]
            
            name = data.get("name", "Unknown Person of Interest")
            alias = data.get("alias", "")
            role = data.get("role", "Suspect")
            threat = data.get("threatLevel", data.get("threat_level", "ELEVATED"))
            gait = float(data.get("gaitMatchConfidence", data.get("gait_match_confidence", 75.0)))
            alibi = data.get("alibiStatus", data.get("alibi_status", "VERIFYING"))
            avatar = data.get("avatarUrl", data.get("avatar_url", ""))
            location = data.get("knownLocation", data.get("known_location", ""))
            vehicle = data.get("vehicle", "")
            notes = data.get("notes", "")

            con = get_db()
            con.execute("""
                INSERT OR REPLACE INTO suspects (id, case_number, name, alias, role, threat_level, gait_match_confidence, alibi_status, avatar_url, known_location, vehicle, notes, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            """, (suspect_id, case_number, name, alias, role, threat, gait, alibi, avatar, location, vehicle, notes))
            con.commit()
            con.close()
            
            return self._send_json(200, {
                "id": suspect_id,
                "case_number": case_number,
                "name": name,
                "alias": alias,
                "role": role,
                "threatLevel": threat,
                "alibiStatus": alibi
            })

        return self._send_json(404, {"detail": "Endpoint not found"})

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/")

        # 1. Delete Suspect: /api/v1/cases/{case_number}/suspects/{suspect_id}
        if "/suspects/" in path:
            parts = path.split("/")
            case_number = parts[4]
            suspect_id = parts[6]
            
            con = get_db()
            con.execute("DELETE FROM suspects WHERE id = ? OR (case_number = ? AND id = ?)", (suspect_id, case_number, suspect_id))
            con.commit()
            con.close()
            
            self.send_response(204)
            self._send_cors_headers()
            self.end_headers()
            return

        # 2. Delete Case: /api/v1/cases/{case_number}
        if path.startswith("/api/v1/cases/"):
            case_number = path.split("/api/v1/cases/")[1]
            con = get_db()
            c = con.execute("SELECT id FROM cases WHERE case_number = ? OR id = ?", (case_number, case_number)).fetchone()
            if c:
                case_id = c["id"]
                con.execute("DELETE FROM evidence WHERE case_id = ?", (case_id,))
                con.execute("DELETE FROM timeline_events WHERE case_id = ?", (case_id,))
                con.execute("DELETE FROM custody_transfers WHERE case_id = ?", (case_id,))
                con.execute("DELETE FROM suspects WHERE case_number = ?", (case_number,))
                con.execute("DELETE FROM cases WHERE id = ?", (case_id,))
                con.commit()
            con.close()
            
            self.send_response(204)
            self._send_cors_headers()
            self.end_headers()
            return

        # 3. Delete Timeline Event: /api/v1/evidence/timeline/{case_number}/{event_id}
        if "/timeline/" in path:
            parts = path.split("/")
            event_id = parts[-1]
            con = get_db()
            con.execute("DELETE FROM timeline_events WHERE event_id = ? OR id = ?", (event_id, event_id))
            con.commit()
            con.close()
            
            self.send_response(204)
            self._send_cors_headers()
            self.end_headers()
            return

        # 4. Delete Evidence Item: /api/v1/evidence/{evidence_tag}
        if path.startswith("/api/v1/evidence/"):
            parts = path.split("/")
            tag = parts[-1]
            con = get_db()
            con.execute("DELETE FROM custody_transfers WHERE evidence_id IN (SELECT id FROM evidence WHERE evidence_tag = ? OR id = ?)", (tag, tag))
            con.execute("DELETE FROM evidence WHERE evidence_tag = ? OR id = ?", (tag, tag))
            con.commit()
            con.close()
            
            self.send_response(204)
            self._send_cors_headers()
            self.end_headers()
            return

        return self._send_json(404, {"detail": "Endpoint not found"})

def run_server():
    server = ThreadingHTTPServer(("127.0.0.1", PORT), ChronosAPIHandler)
    print(f"[*] CHRONOS Forensic Backend running live on http://127.0.0.1:{PORT}")
    print(f"[*] Connected Database: {DB_FILE}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[*] Server stopped.")
        server.server_close()

if __name__ == "__main__":
    run_server()
