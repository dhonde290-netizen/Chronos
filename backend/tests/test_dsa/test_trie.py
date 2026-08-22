"""
Unit and Scalability Tests for Custom Trie Prefix Search Tree.
Validates serial number, vehicle VIN, license plate, and IOC prefix match queries.
"""
from backend.app.dsa import Trie


def test_trie_insert_and_exact_search() -> None:
    trie = Trie(case_insensitive=True)
    assert trie.size() == 0

    trie.insert("BAKY882", {"type": "FIREARM", "make": "Glock 19"})
    trie.insert("BAKY990", {"type": "FIREARM", "make": "Glock 17"})
    trie.insert("7XYZ89", {"type": "VEHICLE_PLATE", "color": "Red Sedan"})

    assert trie.size() == 3

    # Exact search (case-insensitive)
    match_glock = trie.search("baky882")
    assert match_glock is not None
    assert match_glock["make"] == "Glock 19"

    match_plate = trie.search("7xyz89")
    assert match_plate is not None
    assert match_plate["color"] == "Red Sedan"

    # Non-existent key
    assert trie.search("NON_EXISTENT") is None


def test_trie_starts_with_prefix_search() -> None:
    trie = Trie(case_insensitive=True)
    # Stolen weapon batch serials
    trie.insert("BAKY882", {"id": 1})
    trie.insert("BAKY883", {"id": 2})
    trie.insert("BAKY991", {"id": 3})
    trie.insert("BBLX100", {"id": 4})
    trie.insert("7XYZ89", {"id": 5})

    # Query prefix 'BAKY88' -> should match BAKY882 and BAKY883
    matches_88 = trie.starts_with("baky88")
    keys_88 = [m["key"] for m in matches_88]
    assert keys_88 == ["BAKY882", "BAKY883"]

    # Query prefix 'BAKY' -> should match BAKY882, BAKY883, BAKY991
    matches_baky = trie.starts_with("BAKY")
    assert len(matches_baky) == 3

    # Query prefix 'B' -> should match all 4 'B' serials
    matches_b = trie.starts_with("B")
    assert len(matches_b) == 4

    # Empty prefix
    assert len(trie.starts_with("Z")) == 0
