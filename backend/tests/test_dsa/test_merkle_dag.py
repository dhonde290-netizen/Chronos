"""
Unit and Cryptographic Tests for Custom Merkle-DAG Audit Ledger.
Validates binary tree construction, root hash determinism, and O(log N) inclusion proof verification.
"""
import hashlib
from backend.app.dsa import MerkleDAG


def _hash(data: str) -> str:
    return hashlib.sha256(data.encode("utf-8")).hexdigest()


def test_merkle_tree_construction_and_root_determinism() -> None:
    h1 = _hash("Evidence Item #1: 9mm Glock")
    h2 = _hash("Evidence Item #2: Blood Swab")
    h3 = _hash("Evidence Item #3: CCTV Video")
    h4 = _hash("Evidence Item #4: Ransom Note")

    dag = MerkleDAG([h1, h2, h3, h4])
    root = dag.get_root_hash()
    assert root is not None
    assert len(root) == 64

    # Rebuilding with exact same leaves must yield identical root hash
    dag_replica = MerkleDAG([h1, h2, h3, h4])
    assert dag_replica.get_root_hash() == root

    # Changing even 1 character in any evidence item must alter root hash
    h1_tampered = _hash("Evidence Item #1: 9mm Glock TAMPERED")
    dag_tampered = MerkleDAG([h1_tampered, h2, h3, h4])
    assert dag_tampered.get_root_hash() != root


def test_merkle_audit_proof_verification_even_leaves() -> None:
    leaves = [_hash(f"Custody Transfer #{i}") for i in range(8)]
    dag = MerkleDAG(leaves)
    root = dag.get_root_hash()
    assert root is not None

    # Test audit proof for every single leaf
    for target_leaf in leaves:
        proof = dag.get_audit_proof(target_leaf)
        assert proof is not None
        # Depth for 8 leaves is log2(8) = 3
        assert len(proof) == 3

        # Verify mathematical validity of the proof
        is_valid = MerkleDAG.verify_audit_proof(
            leaf_hash=target_leaf,
            expected_root_hash=root,
            proof=proof,
        )
        assert is_valid is True


def test_merkle_audit_proof_odd_leaves() -> None:
    # 5 leaves (tests odd-leaf replication logic)
    leaves = [_hash(f"Evidence #{i}") for i in range(5)]
    dag = MerkleDAG(leaves)
    root = dag.get_root_hash()
    assert root is not None

    for target_leaf in leaves:
        proof = dag.get_audit_proof(target_leaf)
        assert proof is not None
        is_valid = MerkleDAG.verify_audit_proof(
            leaf_hash=target_leaf,
            expected_root_hash=root,
            proof=proof,
        )
        assert is_valid is True


def test_merkle_forged_proof_rejected() -> None:
    leaves = [_hash(f"Item #{i}") for i in range(4)]
    dag = MerkleDAG(leaves)
    root = dag.get_root_hash()
    assert root is not None

    proof = dag.get_audit_proof(leaves[0])
    assert proof is not None

    # Tamper with the proof by modifying one sibling hash
    forged_proof = list(proof)
    forged_proof[0] = {"position": proof[0]["position"], "hash": _hash("FORGED_HASH_BYTE")}

    is_valid = MerkleDAG.verify_audit_proof(
        leaf_hash=leaves[0],
        expected_root_hash=root,
        proof=forged_proof,
    )
    assert is_valid is False
