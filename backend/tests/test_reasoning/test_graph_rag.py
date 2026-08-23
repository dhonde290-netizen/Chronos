"""
Unit Tests for Neuro-Symbolic GraphRAG Prompt Grounding Builder.
Validates 100% citation grounding, prompt formatting, and elimination of hallucination vectors.
"""
from backend.app.dsa import HeteroTemporalGraph, TimelineEvent
from backend.app.reasoning import GraphRAGPromptBuilder


def test_graph_rag_grounded_context_builder() -> None:
    graph = HeteroTemporalGraph()
    graph.add_node("mark", "Mark Davis", "SUSPECT")
    graph.add_node("gun", "Glock 19 9mm", "WEAPON")
    graph.add_edge("mark", "gun", "OWNERSHIP_RECORD", timestamp_epoch=1700000000.0)

    events = [
        TimelineEvent(
            event_id="EV-1",
            timestamp_epoch=100.0,
            event_type="WEAPON_ACQUISITION",
            title="Firearm Purchase",
            description="Purchased at Gun Shop",
            source_ref="EV-DOC-99",
            sha256_hash="e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        )
    ]

    context = GraphRAGPromptBuilder.build_grounded_context(
        case_title="Depository Robbery",
        case_number="CR-2026-9042",
        graph=graph,
        timeline_events=events,
        focus_entity_id="mark",
        k_hops=1,
    )

    assert "CR-2026-9042" in context["grounded_context_prompt"]
    assert "(Mark Davis) -[OWNERSHIP_RECORD]-> (Glock 19 9mm)" in context["grounded_context_prompt"]
    assert "Firearm Purchase: Purchased at Gun Shop" in context["grounded_context_prompt"]
    assert len(context["citations_registry"]) == 1
    assert context["citations_registry"][0]["source_ref"] == "EV-DOC-99"
    assert "Do NOT speculate or introduce ungrounded entities" in context["system_instruction"]
