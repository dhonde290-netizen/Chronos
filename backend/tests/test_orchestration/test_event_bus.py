"""
Unit Tests for Asynchronous Event Bus.
Validates topic subscription, message dispatch, wildcard subscription, and history tracking.
"""
import pytest
from backend.app.orchestration import AsyncEventBus, EventMessage, EventTopic


@pytest.mark.asyncio
async def test_event_bus_pub_sub() -> None:
    bus = AsyncEventBus()
    received_events = []

    async def sample_handler(event: EventMessage) -> None:
        received_events.append(event)

    bus.subscribe(EventTopic.EVIDENCE_INGESTED, sample_handler)

    msg = EventMessage(
        topic=EventTopic.EVIDENCE_INGESTED,
        case_id="CR-2026-9042",
        payload={"evidence_tag": "EV-GUN-001"},
    )

    await bus.publish(msg)

    assert len(received_events) == 1
    assert received_events[0].case_id == "CR-2026-9042"
    assert received_events[0].payload["evidence_tag"] == "EV-GUN-001"


@pytest.mark.asyncio
async def test_event_bus_wildcard_subscription() -> None:
    bus = AsyncEventBus()
    all_events = []

    async def wildcard_handler(event: EventMessage) -> None:
        all_events.append(event)

    bus.subscribe_all(wildcard_handler)

    await bus.publish(EventMessage(EventTopic.EVIDENCE_INGESTED, "CASE-1", {}))
    await bus.publish(EventMessage(EventTopic.CUSTODY_TRANSFERRED, "CASE-1", {}))
    await bus.publish(EventMessage(EventTopic.MERKLE_ROOT_UPDATED, "CASE-1", {}))

    assert len(all_events) == 3
    history = bus.get_history(case_id="CASE-1")
    assert len(history) == 3
