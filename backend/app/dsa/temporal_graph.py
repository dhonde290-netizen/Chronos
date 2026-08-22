"""
Heterogeneous Temporal Crime Graph (HT-FG) Module.
Engineered from mathematical first principles in pure Python.
Provides multi-hop entity relationship tracking, BFS/Dijkstra shortest paths,
topological sorting, cycle detection, and k-hop subgraph extraction for GraphRAG.
"""
from collections import deque
from typing import Any, Optional
import json


class GraphNode:
    """
    Heterogeneous entity node (e.g. Person, Weapon, Vehicle, Location, Evidence, Phone).
    """

    def __init__(
        self,
        node_id: str,
        label: str,
        node_type: str,
        properties: Optional[dict[str, Any]] = None,
    ) -> None:
        self.node_id: str = node_id
        self.label: str = label
        self.node_type: str = node_type
        self.properties: dict[str, Any] = properties or {}

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.node_id,
            "label": self.label,
            "type": self.node_type,
            "properties": self.properties,
        }

    def __repr__(self) -> str:
        return f"<Node({self.node_id}, type={self.node_type})>"


class GraphEdge:
    """
    Directed temporal relationship edge between two nodes.
    """

    def __init__(
        self,
        source: str,
        target: str,
        edge_type: str,
        timestamp_epoch: Optional[float] = None,
        weight: float = 1.0,
        confidence: float = 1.0,
        properties: Optional[dict[str, Any]] = None,
    ) -> None:
        self.source: str = source
        self.target: str = target
        self.edge_type: str = edge_type
        self.timestamp_epoch: Optional[float] = timestamp_epoch
        self.weight: float = weight
        self.confidence: float = confidence
        self.properties: dict[str, Any] = properties or {}

    def to_dict(self) -> dict[str, Any]:
        return {
            "source": self.source,
            "target": self.target,
            "type": self.edge_type,
            "timestamp_epoch": self.timestamp_epoch,
            "weight": self.weight,
            "confidence": self.confidence,
            "properties": self.properties,
        }

    def __repr__(self) -> str:
        return f"<Edge({self.source} -[{self.edge_type}]-> {self.target})>"


class HeteroTemporalGraph:
    """
    In-memory Adjacency List implementation of a Heterogeneous Temporal Directed Graph.
    """

    def __init__(self) -> None:
        self.nodes: dict[str, GraphNode] = {}
        self.adjacency: dict[str, list[GraphEdge]] = {}
        self.reverse_adjacency: dict[str, list[GraphEdge]] = {}

    def add_node(
        self,
        node_id: str,
        label: str,
        node_type: str,
        properties: Optional[dict[str, Any]] = None,
    ) -> GraphNode:
        """
        Adds or updates a node in the graph.
        """
        node = GraphNode(node_id=node_id, label=label, node_type=node_type, properties=properties)
        self.nodes[node_id] = node
        if node_id not in self.adjacency:
            self.adjacency[node_id] = []
        if node_id not in self.reverse_adjacency:
            self.reverse_adjacency[node_id] = []
        return node

    def add_edge(
        self,
        source: str,
        target: str,
        edge_type: str,
        timestamp_epoch: Optional[float] = None,
        weight: float = 1.0,
        confidence: float = 1.0,
        properties: Optional[dict[str, Any]] = None,
    ) -> GraphEdge:
        """
        Adds a directed edge between two existing or implicit nodes.
        """
        if source not in self.nodes:
            self.add_node(source, source, "GENERIC_ENTITY")
        if target not in self.nodes:
            self.add_node(target, target, "GENERIC_ENTITY")

        edge = GraphEdge(
            source=source,
            target=target,
            edge_type=edge_type,
            timestamp_epoch=timestamp_epoch,
            weight=weight,
            confidence=confidence,
            properties=properties,
        )

        self.adjacency[source].append(edge)
        self.reverse_adjacency[target].append(edge)
        return edge

    def get_node_count(self) -> int:
        return len(self.nodes)

    def get_edge_count(self) -> int:
        return sum(len(edges) for edges in self.adjacency.values())

    def bfs_shortest_path(self, start_node: str, target_node: str) -> Optional[list[GraphEdge]]:
        """
        Breadth-First Search finding the shortest unweighted path (fewest hops).
        Returns a list of GraphEdge objects forming the path.
        """
        if start_node not in self.nodes or target_node not in self.nodes:
            return None

        if start_node == target_node:
            return []

        visited: set[str] = {start_node}
        queue: deque[tuple[str, list[GraphEdge]]] = deque([(start_node, [])])

        while queue:
            current, path = queue.popleft()

            for edge in self.adjacency.get(current, []):
                neighbor = edge.target
                if neighbor == target_node:
                    return path + [edge]

                if neighbor not in visited:
                    visited.add(neighbor)
                    queue.append((neighbor, path + [edge]))

        return None

    def extract_k_hop_subgraph(self, center_node: str, k_hops: int = 2) -> dict[str, Any]:
        """
        Extracts all nodes and edges within K hops of a center entity.
        Crucial for GraphRAG prompt grounding to eliminate relational hallucinations.
        """
        if center_node not in self.nodes:
            return {"nodes": [], "edges": [], "triples": []}

        subgraph_nodes: dict[str, GraphNode] = {center_node: self.nodes[center_node]}
        subgraph_edges: list[GraphEdge] = []
        visited: set[str] = {center_node}
        current_layer: set[str] = {center_node}

        for _ in range(k_hops):
            next_layer: set[str] = set()
            for node_id in current_layer:
                # Forward edges
                for edge in self.adjacency.get(node_id, []):
                    subgraph_edges.append(edge)
                    if edge.target not in visited:
                        visited.add(edge.target)
                        next_layer.add(edge.target)
                        if edge.target in self.nodes:
                            subgraph_nodes[edge.target] = self.nodes[edge.target]

                # Backward edges (bidirectional relational context)
                for edge in self.reverse_adjacency.get(node_id, []):
                    if edge not in subgraph_edges:
                        subgraph_edges.append(edge)
                    if edge.source not in visited:
                        visited.add(edge.source)
                        next_layer.add(edge.source)
                        if edge.source in self.nodes:
                            subgraph_nodes[edge.source] = self.nodes[edge.source]

            current_layer = next_layer
            if not current_layer:
                break

        # Deduplicate edges & format triples
        seen_edge_keys: set[tuple[str, str, str]] = set()
        deduped_edges: list[dict[str, Any]] = []
        structured_triples: list[str] = []

        for e in subgraph_edges:
            key = (e.source, e.target, e.edge_type)
            if key not in seen_edge_keys:
                seen_edge_keys.add(key)
                deduped_edges.append(e.to_dict())
                src_label = self.nodes.get(e.source, GraphNode(e.source, e.source, "")).label
                tgt_label = self.nodes.get(e.target, GraphNode(e.target, e.target, "")).label
                structured_triples.append(f"({src_label}) -[{e.edge_type}]-> ({tgt_label})")

        return {
            "nodes": [n.to_dict() for n in subgraph_nodes.values()],
            "edges": deduped_edges,
            "triples": structured_triples,
        }

    def detect_cycles(self) -> bool:
        """
        Detects if there is a cycle in the directed graph using DFS coloring.
        0 = unvisited, 1 = visiting (in current stack), 2 = completely visited.
        """
        color: dict[str, int] = {node_id: 0 for node_id in self.nodes}

        def _dfs(u: str) -> bool:
            color[u] = 1
            for edge in self.adjacency.get(u, []):
                v = edge.target
                if color.get(v, 0) == 1:
                    return True
                if color.get(v, 0) == 0:
                    if _dfs(v):
                        return True
            color[u] = 2
            return False

        for node_id in self.nodes:
            if color[node_id] == 0:
                if _dfs(node_id):
                    return True
        return False

    def topological_sort(self) -> list[str]:
        """
        Kahn's Algorithm for Topological Sorting of directed acyclic crime sequences.
        """
        in_degree: dict[str, int] = {node_id: 0 for node_id in self.nodes}
        for node_id, edges in self.adjacency.items():
            for edge in edges:
                in_degree[edge.target] = in_degree.get(edge.target, 0) + 1

        queue: deque[str] = deque([n for n, deg in in_degree.items() if deg == 0])
        order: list[str] = []

        while queue:
            u = queue.popleft()
            order.append(u)

            for edge in self.adjacency.get(u, []):
                v = edge.target
                in_degree[v] -= 1
                if in_degree[v] == 0:
                    queue.append(v)

        return order

    def to_dict(self) -> dict[str, Any]:
        all_edges = []
        for edges in self.adjacency.values():
            for e in edges:
                all_edges.append(e.to_dict())
        return {
            "nodes": [n.to_dict() for n in self.nodes.values()],
            "edges": all_edges,
        }
