"""
Custom Trie (Prefix Search Tree) Module for Project CHRONOS.
Engineered from mathematical first principles in pure Python.
Enables sub-millisecond O(K) prefix lookups across 1,000,000+ stolen firearm serials,
vehicle VINs, IP indicators of compromise (IOCs), and case file tags.
"""
from typing import Any, Optional


class TrieNode:
    """
    Node in the alphanumeric Trie.
    """

    def __init__(self) -> None:
        self.children: dict[str, "TrieNode"] = {}
        self.is_terminal: bool = False
        self.payload: Optional[dict[str, Any]] = None
        self.value_key: Optional[str] = None


class Trie:
    """
    Alphanumeric Prefix Search Tree.
    Time Complexity: O(K) where K is the length of the query key (independent of total elements).
    """

    def __init__(self, case_insensitive: bool = True) -> None:
        self.root: TrieNode = TrieNode()
        self.case_insensitive: bool = case_insensitive
        self._size: int = 0

    def _normalize_key(self, key: str) -> str:
        return key.strip().upper() if self.case_insensitive else key.strip()

    def size(self) -> int:
        return self._size

    def insert(self, key: str, payload: Optional[dict[str, Any]] = None) -> None:
        """
        Inserts a key (e.g. Serial # 'BAKY882', Plate '7XYZ89', IP '192.168.1.105') in O(K) time.
        """
        norm_key = self._normalize_key(key)
        if not norm_key:
            return

        current = self.root
        for char in norm_key:
            if char not in current.children:
                current.children[char] = TrieNode()
            current = current.children[char]

        if not current.is_terminal:
            self._size += 1

        current.is_terminal = True
        current.value_key = norm_key
        current.payload = payload or {}

    def search(self, key: str) -> Optional[dict[str, Any]]:
        """
        Searches for an exact key match in O(K) time.
        """
        norm_key = self._normalize_key(key)
        current = self.root
        for char in norm_key:
            if char not in current.children:
                return None
            current = current.children[char]

        if current.is_terminal:
            return current.payload
        return None

    def starts_with(self, prefix: str, max_results: int = 50) -> list[dict[str, Any]]:
        """
        Finds all entries matching the given prefix in O(P + M) time,
        where P is prefix length and M is number of matching descendants.
        """
        norm_prefix = self._normalize_key(prefix)
        current = self.root
        for char in norm_prefix:
            if char not in current.children:
                return []
            current = current.children[char]

        # Collect all descendant terminals via DFS
        results: list[dict[str, Any]] = []
        self._dfs_collect(current, results, max_results)
        return results

    def _dfs_collect(self, node: TrieNode, results: list[dict[str, Any]], max_results: int) -> None:
        if len(results) >= max_results:
            return

        if node.is_terminal and node.value_key:
            results.append({
                "key": node.value_key,
                "payload": node.payload or {},
            })

        for char, child_node in sorted(node.children.items()):
            if len(results) >= max_results:
                break
            self._dfs_collect(child_node, results, max_results)
