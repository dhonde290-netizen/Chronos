"""
Asynchronous Publish-Subscribe Event Bus for Project CHRONOS.
Decouples ingestion, analysis, custody audit logs, and WebSocket live updates.
"""
import asyncio
from datetime import datetime, timezone
from enum import Enum
from typing import Any, Callable, Coroutine, Optional
from uuid import uuid4


class EventTopic(str, Enum):
    EVIDENCE_INGESTED = "EVIDENCE_INGESTED"
    CUSTODY_TRANSFERRED = "CUSTODY_TRANSFERRED"
    ANOMALY_DETECTED = "ANOMALY_DETECTED"
    MERKLE_ROOT_UPDATED = "MERKLE_ROOT_UPDATED"
    GAIT_MATCH_FOUND = "GAIT_MATCH_FOUND"
    SYSTEM_ALERT = "SYSTEM_ALERT"


class EventMessage:
    """
    Standardized immutable event packet.
    """

    def __init__(
        self,
        topic: EventTopic,
        case_id: str,
        payload: dict[str, Any],
        sender: str = "SystemOrchestrator",
        event_id: Optional[str] = None,
        timestamp: Optional[datetime] = None,
    ) -> None:
        self.event_id: str = event_id or str(uuid4())
        self.topic: EventTopic = topic
        self.case_id: str = case_id
        self.payload: dict[str, Any] = payload
        self.sender: str = sender
        self.timestamp: datetime = timestamp or datetime.now(timezone.utc)

    def to_dict(self) -> dict[str, Any]:
        return {
            "event_id": self.event_id,
            "topic": self.topic.value,
            "case_id": self.case_id,
            "payload": self.payload,
            "sender": self.sender,
            "timestamp": self.timestamp.isoformat(),
        }

    def __repr__(self) -> str:
        return f"<EventMessage({self.topic.value}, case={self.case_id}, id={self.event_id[:8]})>"


EventHandler = Callable[[EventMessage], Coroutine[Any, Any, None]]


class AsyncEventBus:
    """
    In-Memory Asynchronous Pub/Sub Event Bus.
    """

    def __init__(self) -> None:
        self._subscribers: dict[EventTopic, list[EventHandler]] = {
            topic: [] for topic in EventTopic
        }
        self._wildcard_subscribers: list[EventHandler] = []
        self._event_history: list[EventMessage] = []
        self._max_history: int = 1000

    def subscribe(self, topic: EventTopic, handler: EventHandler) -> None:
        """
        Subscribes an asynchronous handler to a specific topic.
        """
        if handler not in self._subscribers[topic]:
            self._subscribers[topic].append(handler)

    def subscribe_all(self, handler: EventHandler) -> None:
        """
        Subscribes an asynchronous handler to all events across all topics.
        """
        if handler not in self._wildcard_subscribers:
            self._wildcard_subscribers.append(handler)

    def unsubscribe(self, topic: EventTopic, handler: EventHandler) -> None:
        if handler in self._subscribers[topic]:
            self._subscribers[topic].remove(handler)

    async def publish(self, event: EventMessage) -> None:
        """
        Dispatches an event message asynchronously to all registered handlers.
        """
        self._event_history.append(event)
        if len(self._event_history) > self._max_history:
            self._event_history.pop(0)

        handlers = list(self._subscribers.get(event.topic, [])) + list(self._wildcard_subscribers)
        if handlers:
            tasks = [asyncio.create_task(h(event)) for h in handlers]
            await asyncio.gather(*tasks, return_exceptions=True)

    def get_history(self, case_id: Optional[str] = None, topic: Optional[EventTopic] = None) -> list[EventMessage]:
        """
        Retrieves in-memory chronological event history with optional filters.
        """
        results = self._event_history
        if case_id:
            results = [e for e in results if e.case_id == case_id]
        if topic:
            results = [e for e in results if e.topic == topic]
        return results

    def clear(self) -> None:
        self._event_history.clear()
        for topic in self._subscribers:
            self._subscribers[topic].clear()
        self._wildcard_subscribers.clear()
