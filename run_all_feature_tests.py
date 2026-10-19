"""
Project CHRONOS — Interactive Feature-by-Feature Test Suite Runner
Execute, demonstrate, and verify every single feature of the platform.
"""
import sys
import subprocess
import argparse
from pathlib import Path

# Ensure UTF-8 output on Windows consoles
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

# ANSI Color codes for terminal demonstration
CYAN = "\033[96m"
GREEN = "\033[92m"
YELLOW = "\033[93m"
RED = "\033[91m"
BOLD = "\033[1m"
RESET = "\033[0m"


FEATURES = {
    "1": {
        "title": "Evidence Hierarchy & Chain of Custody (OOP Domain Layer)",
        "description": "Polymorphic evidence types, tamper seals, cold chain, and State-Pattern statutory custody transitions.",
        "cmd": [sys.executable, "-m", "pytest", "backend/tests/test_domain", "-v"],
        "cwd": ".",
    },
    "2": {
        "title": "Custom Data Structures & Algorithms (DSA Engine)",
        "description": "Merkle-DAG tamper proofs, Min-Heap timeline synthesis, Hetero-Temporal Graph DAG, Trie IOC matching, and DSU identity clustering.",
        "cmd": [sys.executable, "-m", "pytest", "backend/tests/test_dsa", "-v"],
        "cwd": ".",
    },
    "3": {
        "title": "Zero-Trust Cryptography, Vault & RBAC Security",
        "description": "Streaming SHA-256 hashing, NIST P-256 ECDSA signatures, AES-256-GCM encrypted WORM vault, and JWT HS256 RBAC.",
        "cmd": [sys.executable, "-m", "pytest", "backend/tests/test_security", "-v"],
        "cwd": ".",
    },
    "4": {
        "title": "Neuro-Symbolic AI Reasoning & Z3 SMT Physics Solver",
        "description": "Z3 first-order logic kinematics solver, Haversine teleportation paradox detection, and hallucination-free GraphRAG context.",
        "cmd": [sys.executable, "-m", "pytest", "backend/tests/test_reasoning", "-v"],
        "cwd": ".",
    },
    "5": {
        "title": "Computer Vision & Biometric Gait Analysis Engine",
        "description": "OpenCV keyframe extraction, YOLO11n ONNX object detection, MediaPipe Pose 3D kinematics, and cosine similarity re-ID.",
        "cmd": [sys.executable, "-m", "pytest", "backend/tests/test_vision", "-v"],
        "cwd": ".",
    },
    "6": {
        "title": "Event Bus & Distributed Worker Orchestrator",
        "description": "Pub/Sub event bus with wildcard routing, Redis fallback, priority worker queue, and dead-letter queue (DLQ) retry logic.",
        "cmd": [sys.executable, "-m", "pytest", "backend/tests/test_orchestration", "-v"],
        "cwd": ".",
    },
    "7": {
        "title": "Database Persistence & Timeline Event Repository",
        "description": "SQLAlchemy ORM tables, case and evidence persistence, transaction rollbacks, and timeline stream commits.",
        "cmd": [sys.executable, "-m", "pytest", "backend/tests/test_db", "-v"],
        "cwd": ".",
    },
    "8": {
        "title": "Court Dossier & FRE 902 PDF Report Generation",
        "description": "Cryptographically verifiable judicial dossier PDF compiler with ECDSA attestations and Merkle audit receipts.",
        "cmd": [sys.executable, "-m", "pytest", "backend/tests/test_reporting", "-v"],
        "cwd": ".",
    },
    "9": {
        "title": "FastAPI REST API End-to-End Integration",
        "description": "Full lifecycle API testing: /auth/token login, /cases creation, /evidence polymorphic ingestion, /timeline, and /graphrag.",
        "cmd": [sys.executable, "-m", "pytest", "backend/tests/test_api", "-v"],
        "cwd": ".",
    },
    "10": {
        "title": "Red-Team Adversarial Attack Defense Suite",
        "description": "Live simulation of 5 attack vectors: Tamper seal breach, AES-256 bit-flipping, unlawful custody jump, supersonic alibi spoof, forged ECDSA signature.",
        "cmd": [sys.executable, "-m", "backend.harness.red_team"],
        "cwd": ".",
    },
    "11": {
        "title": "Daubert Forensic Reliability & FRE 902 Benchmark",
        "description": "10-scenario stress benchmark measuring Citation Grounding Precision (100%), SMT Physics Accuracy (100%), and Merkle Verification (100%).",
        "cmd": [sys.executable, "-m", "backend.harness.daubert_benchmark"],
        "cwd": ".",
    },
    "12": {
        "title": "Frontend React 19 / TypeScript Production Build & Typecheck",
        "description": "Type-safety verification (tsc) and Vite production bundle optimization across all 10 forensic screens.",
        "cmd": ["npm", "run", "build"],
        "cwd": "frontend",
    },
}

def print_header(text: str) -> None:
    print(f"\n{BOLD}{CYAN}{'=' * 75}{RESET}")
    print(f"{BOLD}{CYAN}  {text}{RESET}")
    print(f"{BOLD}{CYAN}{'=' * 75}{RESET}\n")

def run_single_feature(key: str) -> bool:
    feature = FEATURES[key]
    print_header(f"TESTING FEATURE [{key}]: {feature['title']}")
    print(f"{BOLD}Feature Scope:{RESET} {feature['description']}")
    print(f"{YELLOW}Executing:{RESET} {' '.join(feature['cmd'])}\n")
    
    result = subprocess.run(
        feature["cmd"],
        cwd=feature["cwd"],
        shell=(feature["cwd"] == "frontend" and sys.platform == "win32"),
    )
    
    if result.returncode == 0:
        print(f"\n{GREEN}{BOLD}[PASS] FEATURE [{key}] VERIFIED AND PASSED SUCCESSFULLY!{RESET}\n")
        return True
    else:
        print(f"\n{RED}{BOLD}[FAIL] FEATURE [{key}] VERIFICATION FAILED (Exit Code: {result.returncode}){RESET}\n")
        return False

def run_all() -> None:
    print_header("PROJECT CHRONOS — FULL PLATFORM FEATURE VERIFICATION SUITE")
    print(f"Running automated verification across all {len(FEATURES)} system features...\n")
    
    summary = []
    for key in sorted(FEATURES.keys(), key=lambda x: int(x)):
        success = run_single_feature(key)
        summary.append((key, FEATURES[key]["title"], success))
        
    print_header("FINAL VERIFICATION SUMMARY REPORT")
    all_passed = True
    for key, title, success in summary:
        status_str = f"{GREEN}[PASS]{RESET}" if success else f"{RED}[FAIL]{RESET}"
        if not success:
            all_passed = False
        print(f"  {status_str} Feature [{key:>2}]: {title}")
        
    print(f"\n{BOLD}{'=' * 75}{RESET}")
    if all_passed:
        print(f"{GREEN}{BOLD}  RESULT: 100% OF FEATURES VERIFIED AND PASSING RIGOROUS CHECKS!{RESET}")
    else:
        print(f"{RED}{BOLD}  RESULT: ONE OR MORE FEATURE VERIFICATIONS ENCOUNTERED ISSUES.{RESET}")
    print(f"{BOLD}{'=' * 75}{RESET}\n")

def interactive_menu() -> None:
    while True:
        print_header("PROJECT CHRONOS — FEATURE TESTING MENU")
        for key in sorted(FEATURES.keys(), key=lambda x: int(x)):
            print(f"  {BOLD}[{key:>2}]{RESET} {FEATURES[key]['title']}")
        print(f"\n  {BOLD}[ A]{RESET} Run ALL Features Sequentially")
        print(f"  {BOLD}[ Q]{RESET} Quit\n")
        
        choice = input(f"{YELLOW}Select a feature number to demonstrate [1-{len(FEATURES)}/A/Q]: {RESET}").strip().upper()
        if choice == "Q":
            print("Exiting test runner. Goodbye!")
            break
        elif choice == "A":
            run_all()
            break
        elif choice in FEATURES:
            run_single_feature(choice)
            cont = input("\nPress [Enter] to return to menu or type 'q' to quit: ").strip().lower()
            if cont == "q":
                break
        else:
            print(f"{RED}Invalid option '{choice}'. Please try again.{RESET}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Project CHRONOS Feature Test Runner")
    parser.add_argument("--all", action="store_true", help="Run tests for all features sequentially")
    parser.add_argument("--feature", type=str, help="Specific feature number (1-12) to test")
    args = parser.parse_args()

    if args.all:
        run_all()
    elif args.feature:
        if args.feature in FEATURES:
            run_single_feature(args.feature)
        else:
            print(f"{RED}Unknown feature '{args.feature}'. Available: {list(FEATURES.keys())}{RESET}")
            sys.exit(1)
    else:
        interactive_menu()
