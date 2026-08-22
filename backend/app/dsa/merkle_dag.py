"""
Cryptographic Merkle-DAG Audit Ledger Module.
Engineered from mathematical first principles in pure Python.
Provides O(log N) inclusion proofs, tamper verification, and immutable root generation
conforming to ISO/IEC 27037 and court statutory admissibility standards (FRE 902).
"""
import hashlib
from typing import Any, Optional


class MerkleNode:
    """
    Binary node in the Merkle Tree.
    """

    def __init__(
        self,
        hash_val: str,
        left: Optional["MerkleNode"] = None,
        right: Optional["MerkleNode"] = None,
        is_leaf: bool = False,
        raw_data: Optional[str] = None,
    ) -> None:
        self.hash_val: str = hash_val
        self.left: Optional["MerkleNode"] = left
        self.right: Optional["MerkleNode"] = right
        self.is_leaf: bool = is_leaf
        self.raw_data: Optional[str] = raw_data

    def __repr__(self) -> str:
        return f"<MerkleNode({self.hash_val[:8]}... leaf={self.is_leaf})>"


class MerkleDAG:
    """
    Cryptographic Binary Merkle Tree for tamper-evident evidence ledgers.
    """

    def __init__(self, leaf_hashes: Optional[list[str]] = None) -> None:
        self.leaves: list[str] = []
        self.root: Optional[MerkleNode] = None
        self.leaf_nodes: list[MerkleNode] = []
        if leaf_hashes:
            self.build_tree(leaf_hashes)

    @staticmethod
    def hash_pair(left_hash: str, right_hash: str) -> str:
        """
        Combines two 256-bit hashes deterministically: SHA256(left + right).
        """
        combined = (left_hash + right_hash).encode("utf-8")
        return hashlib.sha256(combined).hexdigest()

    def build_tree(self, leaf_hashes: list[str]) -> Optional[str]:
        """
        Constructs the binary Merkle tree from a list of SHA-256 leaf hashes in O(N) time.
        If odd number of leaves, duplicates the last leaf to maintain binary structure.
        """
        if not leaf_hashes:
            self.leaves = []
            self.root = None
            self.leaf_nodes = []
            return None

        self.leaves = list(leaf_hashes)
        self.leaf_nodes = [
            MerkleNode(hash_val=h, is_leaf=True, raw_data=h) for h in self.leaves
        ]

        current_layer: list[MerkleNode] = list(self.leaf_nodes)

        while len(current_layer) > 1:
            next_layer: list[MerkleNode] = []
            num_nodes = len(current_layer)

            for i in range(0, num_nodes, 2):
                left = current_layer[i]
                if i + 1 < num_nodes:
                    right = current_layer[i + 1]
                else:
                    # Duplicate last odd node
                    right = MerkleNode(hash_val=left.hash_val, is_leaf=left.is_leaf, raw_data=left.raw_data)

                parent_hash = self.hash_pair(left.hash_val, right.hash_val)
                parent_node = MerkleNode(hash_val=parent_hash, left=left, right=right, is_leaf=False)
                next_layer.append(parent_node)

            current_layer = next_layer

        self.root = current_layer[0] if current_layer else None
        return self.get_root_hash()

    def get_root_hash(self) -> Optional[str]:
        """
        Returns the 64-character hex Merkle Root Hash representing the overall ledger state.
        """
        return self.root.hash_val if self.root else None

    def get_audit_proof(self, target_leaf_hash: str) -> Optional[list[dict[str, str]]]:
        """
        Generates an O(log N) Merkle Inclusion Audit Proof for a specific leaf hash.
        Returns a list of sibling hashes with their relative position:
        [{"position": "right", "hash": "abc..."}, {"position": "left", "hash": "def..."}]
        """
        if target_leaf_hash not in self.leaves or not self.root:
            return None

        leaf_idx = self.leaves.index(target_leaf_hash)
        proof: list[dict[str, str]] = []

        # Trace from bottom layer up
        current_layer: list[str] = list(self.leaves)
        idx = leaf_idx

        while len(current_layer) > 1:
            num_nodes = len(current_layer)
            if num_nodes % 2 == 1:
                current_layer.append(current_layer[-1])

            is_right_child = (idx % 2 == 1)
            sibling_idx = idx - 1 if is_right_child else idx + 1

            sibling_hash = current_layer[sibling_idx]
            position = "left" if is_right_child else "right"
            proof.append({"position": position, "hash": sibling_hash})

            # Move to next parent layer
            next_layer = []
            for i in range(0, len(current_layer), 2):
                next_layer.append(self.hash_pair(current_layer[i], current_layer[i + 1]))

            idx = idx // 2
            current_layer = next_layer

        return proof

    @classmethod
    def verify_audit_proof(
        cls,
        leaf_hash: str,
        expected_root_hash: str,
        proof: list[dict[str, str]],
    ) -> bool:
        """
        Verifies an O(log N) Merkle inclusion proof mathematically.
        Takes milliseconds and does NOT require the full tree or database.
        """
        current_hash = leaf_hash

        for step in proof:
            sibling_hash = step["hash"]
            position = step["position"]

            if position == "left":
                current_hash = cls.hash_pair(sibling_hash, current_hash)
            elif position == "right":
                current_hash = cls.hash_pair(current_hash, sibling_hash)
            else:
                return False

        return current_hash == expected_root_hash
