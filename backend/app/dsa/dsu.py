"""
Custom Disjoint Set Union (DSU / Union-Find) Module for Project CHRONOS.
Engineered from mathematical first principles in pure Python.
Employs Path Compression and Union by Rank to achieve nearly O(1) amortized alpha(N) time.
Used for Identity Resolution, burner phone linking, and suspect alias clustering.
"""
from typing import Any, Optional


class DisjointSetUnion:
    """
    Disjoint Set Union (DSU) Data Structure.
    """

    def __init__(self) -> None:
        self.parent: dict[str, str] = {}
        self.rank: dict[str, int] = {}
        self.metadata: dict[str, dict[str, Any]] = {}

    def make_set(self, element: str, metadata: Optional[dict[str, Any]] = None) -> None:
        """
        Creates a new disjoint set for a single element.
        """
        norm_elem = element.strip()
        if norm_elem not in self.parent:
            self.parent[norm_elem] = norm_elem
            self.rank[norm_elem] = 0
            self.metadata[norm_elem] = metadata or {}

    def find(self, element: str) -> str:
        """
        Finds the representative root of the set containing element with Path Compression.
        Amortized Time: O(alpha(N)) where alpha is the Inverse Ackermann function (<= 4 in practice).
        """
        norm_elem = element.strip()
        if norm_elem not in self.parent:
            self.make_set(norm_elem)

        # Path compression: point node directly to root representative
        if self.parent[norm_elem] != norm_elem:
            self.parent[norm_elem] = self.find(self.parent[norm_elem])

        return self.parent[norm_elem]

    def union(self, elem_a: str, elem_b: str) -> str:
        """
        Merges the sets containing elem_a and elem_b using Union by Rank.
        Returns the root representative of the merged set.
        """
        root_a = self.find(elem_a)
        root_b = self.find(elem_b)

        if root_a == root_b:
            return root_a

        # Union by rank: attach smaller tree under root of deeper tree
        if self.rank[root_a] < self.rank[root_b]:
            self.parent[root_a] = root_b
            return root_b
        elif self.rank[root_a] > self.rank[root_b]:
            self.parent[root_b] = root_a
            return root_a
        else:
            self.parent[root_b] = root_a
            self.rank[root_a] += 1
            return root_a

    def is_connected(self, elem_a: str, elem_b: str) -> bool:
        """
        Checks if two aliases / identifiers belong to the same cluster.
        """
        return self.find(elem_a) == self.find(elem_b)

    def get_cluster_members(self, representative_or_element: str) -> list[str]:
        """
        Returns all aliases/identifiers belonging to the same cluster as the given element.
        """
        root = self.find(representative_or_element)
        members = []
        for elem in list(self.parent.keys()):
            if self.find(elem) == root:
                members.append(elem)
        return sorted(members)

    def get_all_clusters(self) -> dict[str, list[str]]:
        """
        Returns a dictionary mapping every root representative to its cluster member list.
        """
        clusters: dict[str, list[str]] = {}
        for elem in list(self.parent.keys()):
            root = self.find(elem)
            if root not in clusters:
                clusters[root] = []
            clusters[root].append(elem)
        return {r: sorted(members) for r, members in clusters.items()}
