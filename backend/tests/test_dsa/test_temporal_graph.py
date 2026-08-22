"""
Unit Tests for Heterogeneous Temporal Crime Graph (HT-FG).
Validates adjacency list traversals, BFS multi-hop shortest paths,
k-hop subgraph extraction for GraphRAG, topological sorting, and cycle detection.
"""
from backend.app.dsa import HeteroTemporalGraph


def test_graph_node_and_edge_addition() -> None:
    graph = HeteroTemporalGraph()

    # Add entities
    graph.add_node("person:mark", "Mark Davis", "SUSPECT", {"alibi_claimed": "West Diner"})
    graph.add_node("weapon:glock", "Glock 19 9mm", "WEAPON", {"caliber": "9mm"})
    graph.add_node("scene:diner", "Westside Diner", "LOCATION", {"address": "100 Main St"})

    # Add relationships
    graph.add_edge("person:mark", "weapon:glock", "PURCHASED", timestamp_epoch=1700000000.0)
    graph.add_edge("person:mark", "scene:diner", "CLAIMS_PRESENCE_AT", timestamp_epoch=1700004500.0)

    assert graph.get_node_count() == 3
    assert graph.get_edge_count() == 2


def test_graph_bfs_shortest_path() -> None:
    graph = HeteroTemporalGraph()
    # Multi-hop trail: Suspect -> Vehicle -> Phone -> Crime Scene
    graph.add_edge("suspect:mark", "vehicle:red_sedan", "DRIVES")
    graph.add_edge("vehicle:red_sedan", "camera:alley_02", "CAPTURED_BY")
    graph.add_edge("camera:alley_02", "scene:crime_scene", "OVERLOOKS")

    path = graph.bfs_shortest_path("suspect:mark", "scene:crime_scene")
    assert path is not None
    assert len(path) == 3
    assert path[0].source == "suspect:mark"
    assert path[0].target == "vehicle:red_sedan"
    assert path[1].source == "vehicle:red_sedan"
    assert path[1].target == "camera:alley_02"
    assert path[2].source == "camera:alley_02"
    assert path[2].target == "scene:crime_scene"


def test_graph_k_hop_subgraph_extraction() -> None:
    graph = HeteroTemporalGraph()
    graph.add_node("mark", "Mark Davis", "SUSPECT")
    graph.add_node("car", "Red Sedan", "VEHICLE")
    graph.add_node("gun", "Glock 19", "WEAPON")
    graph.add_node("casing", "9mm Shell Casing", "EVIDENCE")

    graph.add_edge("mark", "car", "OWNS")
    graph.add_edge("mark", "gun", "REGISTERED_TO")
    graph.add_edge("gun", "casing", "FIRED_BALLISTIC_MATCH")

    # 1-hop around Mark (should get car and gun, but not casing)
    subgraph_1hop = graph.extract_k_hop_subgraph("mark", k_hops=1)
    node_ids_1hop = [n["id"] for n in subgraph_1hop["nodes"]]
    assert "mark" in node_ids_1hop
    assert "car" in node_ids_1hop
    assert "gun" in node_ids_1hop
    assert "casing" not in node_ids_1hop

    # 2-hop around Mark (should get casing as well)
    subgraph_2hop = graph.extract_k_hop_subgraph("mark", k_hops=2)
    node_ids_2hop = [n["id"] for n in subgraph_2hop["nodes"]]
    assert "casing" in node_ids_2hop
    assert len(subgraph_2hop["triples"]) == 3
    assert "(Mark Davis) -[OWNS]-> (Red Sedan)" in subgraph_2hop["triples"]


def test_graph_topological_sort_and_cycle_detection() -> None:
    # Acyclic graph (Sequential Crime Events)
    dag = HeteroTemporalGraph()
    dag.add_edge("step_1_arrival", "step_2_entry", "PRECEDES")
    dag.add_edge("step_2_entry", "step_3_shoot", "PRECEDES")
    dag.add_edge("step_3_shoot", "step_4_flee", "PRECEDES")

    assert dag.detect_cycles() is False
    order = dag.topological_sort()
    assert order == ["step_1_arrival", "step_2_entry", "step_3_shoot", "step_4_flee"]

    # Cyclic graph (Contradictory impossible timeline)
    cyclic = HeteroTemporalGraph()
    cyclic.add_edge("A", "B", "CAUSES")
    cyclic.add_edge("B", "C", "CAUSES")
    cyclic.add_edge("C", "A", "CAUSES")  # Paradoxical loop
    assert cyclic.detect_cycles() is True
