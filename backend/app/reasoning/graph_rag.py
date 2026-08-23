"""
Neuro-Symbolic GraphRAG Prompt Grounding Module for Project CHRONOS.
Fuses Heterogeneous Temporal Crime Graph (HT-FG) subgraphs and Min-Heap timeline events
into strictly citation-grounded prompt payloads that eliminate AI hallucinations.
"""
from typing import Any, Optional
from backend.app.dsa import HeteroTemporalGraph, TimelineEvent


class GraphRAGPromptBuilder:
    """
    Constructs deterministic context prompts from factual evidence graphs and timelines.
    """

    @classmethod
    def build_grounded_context(
        cls,
        case_title: str,
        case_number: str,
        graph: HeteroTemporalGraph,
        timeline_events: list[TimelineEvent],
        focus_entity_id: Optional[str] = None,
        k_hops: int = 2,
    ) -> dict[str, Any]:
        """
        Builds a comprehensive, grounded prompt payload for LLM narrative synthesis.
        """
        # 1. Extract K-Hop Relational Triples
        if focus_entity_id and focus_entity_id in graph.nodes:
            subgraph_data = graph.extract_k_hop_subgraph(focus_entity_id, k_hops=k_hops)
            triples = subgraph_data.get("triples", [])
            entities = subgraph_data.get("nodes", [])
        else:
            # Full graph export
            triples = []
            entities = [n.to_dict() for n in graph.nodes.values()]
            for source, edges in graph.adjacency.items():
                for edge in edges:
                    src_label = graph.nodes.get(source, None)
                    tgt_label = graph.nodes.get(edge.target, None)
                    s_name = src_label.label if src_label else source
                    t_name = tgt_label.label if tgt_label else edge.target
                    triples.append(f"({s_name}) -[{edge.edge_type}]-> ({t_name})")

        # 2. Extract Chronological Verified Events
        sorted_events = sorted(timeline_events)
        timeline_lines = []
        citations = []

        for e in sorted_events:
            event_str = f"[{e.timestamp_epoch:.1f}s] {e.title}: {e.description} (Ref: {e.source_ref}, Hash: {e.sha256_hash[:8]}...)"
            timeline_lines.append(event_str)
            citations.append({
                "source_ref": e.source_ref,
                "sha256_hash": e.sha256_hash,
                "timestamp_epoch": e.timestamp_epoch,
            })

        # 3. Formulate System & User Prompt Grounding Strings
        system_instruction = (
            "You are CHRONOS, an expert court-admissible forensic intelligence agent. "
            "You must strictly ground every sentence in the provided Verified Relational Triples "
            "and Chronological Timeline Events. Do NOT speculate or introduce ungrounded entities. "
            "Always append citation tags [Ref: <source_ref>] to claims."
        )

        context_body = (
            f"=== CASE HEADER ===\n"
            f"Case: {case_title} (#{case_number})\n\n"
            f"=== VERIFIED RELATIONAL GRAPH TRIPLES ===\n"
            + ("\n".join(f"- {t}" for t in triples) if triples else "- No relational triples available.")
            + "\n\n"
            f"=== CHRONOLOGICAL EVIDENCE TIMELINE ===\n"
            + ("\n".join(f"- {l}" for l in timeline_lines) if timeline_lines else "- No timeline events available.")
        )

        return {
            "system_instruction": system_instruction,
            "grounded_context_prompt": context_body,
            "citations_registry": citations,
            "triples_count": len(triples),
            "events_count": len(timeline_lines),
        }
