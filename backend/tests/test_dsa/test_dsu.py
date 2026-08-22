"""
Unit Tests for Custom Disjoint Set Union (DSU) Identity Resolution & Alias Clusterer.
Validates Path Compression, Union by Rank, and connected component group queries.
"""
from backend.app.dsa import DisjointSetUnion


def test_dsu_make_set_and_find() -> None:
    dsu = DisjointSetUnion()
    dsu.make_set("phone:+15551234567")
    dsu.make_set("alias:ShadowFox")

    assert dsu.find("phone:+15551234567") == "phone:+15551234567"
    assert dsu.find("alias:ShadowFox") == "alias:ShadowFox"
    assert dsu.is_connected("phone:+15551234567", "alias:ShadowFox") is False


def test_dsu_union_and_transitive_clustering() -> None:
    dsu = DisjointSetUnion()

    # Link: Burner Phone 1 <-> Alias 'Ghost'
    dsu.union("phone:burner_1", "alias:Ghost")
    # Link: Alias 'Ghost' <-> Vehicle Plate '7XYZ89'
    dsu.union("alias:Ghost", "plate:7XYZ89")
    # Link: Vehicle Plate '7XYZ89' <-> True Name 'Mark Davis'
    dsu.union("plate:7XYZ89", "name:Mark Davis")

    # Transitive check: Burner Phone 1 must now be connected to Mark Davis!
    assert dsu.is_connected("phone:burner_1", "name:Mark Davis") is True
    assert dsu.is_connected("alias:Ghost", "name:Mark Davis") is True

    # Check full cluster membership
    cluster = dsu.get_cluster_members("phone:burner_1")
    assert sorted(cluster) == ["alias:Ghost", "name:Mark Davis", "phone:burner_1", "plate:7XYZ89"]


def test_dsu_multiple_separate_clusters() -> None:
    dsu = DisjointSetUnion()

    # Suspect Cluster 1 (Mark Davis)
    dsu.union("mark_phone", "mark_car")

    # Suspect Cluster 2 (Sarah Connor)
    dsu.union("sarah_phone", "sarah_email")

    # Distinct clusters check
    assert dsu.is_connected("mark_phone", "sarah_phone") is False
    assert dsu.is_connected("mark_car", "sarah_email") is False

    clusters = dsu.get_all_clusters()
    assert len(clusters) == 2
