"""
Asynchronous Publish-Subscribe Event Bus for Project CHRONOS.
Decouples ingestion, analysis, custody audit logs, and WebSocket live updates.

Two implementations:
- AsyncEventBus   : In-process pub/sub (default, zero dependencies)
- RedisEventBus   : Redis pub/sub via redis-py (multi-process / horizontal scale)

Use ``get_event_bus()`` factory — returns Redis variant when REDIS_URL is set,
in-memory variant otherwise. All existing call sites are unaffected.
"""
import asyncio
import json
import logging
from datetime import datetime, timezone
from enum import Enum
from typing import Any, Callable, Coroutine, Optional
from uuid import uuid4

logger = logging.getLogger(__name__)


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
    Zero external dependencies — default mode when Redis is not configured.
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


# ---------------------------------------------------------------------------
# Redis-backed EventBus (Improvement #4)
# ---------------------------------------------------------------------------

class RedisEventBus(AsyncEventBus):
    """
    Redis pub/sub EventBus that extends AsyncEventBus with a Redis PUBLISH
    side-channel for cross-process / cross-server event propagation.

    Publish flow:
    1. Dispatch to all in-process subscribers immediately (via super().publish).
    2. Also PUBLISH the serialised EventMessage to Redis channel
       ``chronos:{topic}`` for any other server instances listening.

    Subscribe flow (cross-process):
    - Call ``start_listener()`` to spawn a background coroutine that subscribes
      to Redis pattern ``chronos:*`` and routes incoming messages to local handlers.
    - Handlers registered via ``subscribe()`` / ``subscribe_all()`` receive events
      from ALL server instances, not just the local one.

    Dev/test mode:
    - Pass ``redis_client=fakeredis.FakeRedis()`` to run without a real Redis server.
    """

    CHANNEL_PREFIX = "chronos"

    def __init__(self, redis_client: Any) -> None:
        super().__init__()
        self._redis = redis_client
        self._listener_task: Optional[asyncio.Task] = None

    async def publish(self, event: EventMessage) -> None:
        """
        Publishes event in-process AND to Redis pub/sub channel.
        Redis publish is fire-and-forget — never blocks the caller.
        """
        # 1. In-process dispatch (immediate, existing behaviour)
        await super().publish(event)

        # 2. Redis PUBLISH (async, non-blocking)
        channel = f"{self.CHANNEL_PREFIX}:{event.topic.value}"
        payload_json = json.dumps(event.to_dict())
        try:
            if hasattr(self._redis, "publish"):
                # Sync redis-py client (fakeredis or real redis.Redis)
                self._redis.publish(channel, payload_json)
            else:
                # Async redis.asyncio client
                await self._redis.publish(channel, payload_json)
            logger.debug("Redis PUBLISH %s → %s", channel, event.event_id[:8])
        except Exception as exc:
            logger.warning("Redis publish failed for %s: %s — in-process delivery still succeeded.", channel, exc)

    async def start_listener(self) -> None:
        """
        Spawns an asyncio background task that subscribes to Redis pattern
        ``chronos:*`` and routes incoming cross-process messages to local handlers.
        Call this once at server startup if cross-server fan-out is needed.
        """
        if self._listener_task and not self._listener_task.done():
            return
        self._listener_task = asyncio.create_task(self._listen_loop())

    async def _listen_loop(self) -> None:
        """Background listener — routes Redis messages to local in-process handlers."""
        try:
            pubsub = self._redis.pubsub()
            pubsub.psubscribe(f"{self.CHANNEL_PREFIX}:*")
            logger.info("RedisEventBus: listening on pattern %s:*", self.CHANNEL_PREFIX)

            for raw_msg in pubsub.listen():
                if raw_msg["type"] != "pmessage":
                    continue
                try:
                    data = json.loads(raw_msg["data"])
                    topic = EventTopic(data["topic"])
                    event = EventMessage(
                        topic=topic,
                        case_id=data["case_id"],
                        payload=data["payload"],
                        sender=data.get("sender", "RemoteNode"),
                        event_id=data.get("event_id"),
                    )
                    # Route to in-process handlers (skip super().publish to avoid re-publishing)
                    handlers = (
                        list(self._subscribers.get(topic, []))
                        + list(self._wildcard_subscribers)
                    )
                    if handlers:
                        tasks = [asyncio.create_task(h(event)) for h in handlers]
                        await asyncio.gather(*tasks, return_exceptions=True)
                except Exception as exc:
                    logger.warning("RedisEventBus listener parse error: %s", exc)
        except asyncio.CancelledError:
            logger.info("RedisEventBus listener stopped.")

    async def stop_listener(self) -> None:
        if self._listener_task and not self._listener_task.done():
            self._listener_task.cancel()
            try:
                await self._listener_task
            except asyncio.CancelledError:
                pass


# ---------------------------------------------------------------------------
# Factory — returns the right bus based on REDIS_URL
# ---------------------------------------------------------------------------

_event_bus_singleton: Optional[AsyncEventBus] = None


def get_event_bus(redis_url: Optional[str] = None) -> AsyncEventBus:
    """
    Returns the process-level EventBus singleton.

    - If ``redis_url`` is set (or ``settings.REDIS_URL`` is non-empty):
        → Returns a ``RedisEventBus`` backed by a real/fake Redis client.
    - Otherwise:
        → Returns the plain ``AsyncEventBus`` (in-memory, zero dependencies).

    The singleton is created once and reused — safe for FastAPI dependency injection.
    """
    global _event_bus_singleton  # noqa: PLW0603

    if _event_bus_singleton is not None:
        return _event_bus_singleton

    from backend.app.config import settings  # noqa: PLC0415

    effective_url = redis_url or settings.REDIS_URL

    if effective_url:
        try:
            import redis as redis_lib  # noqa: PLC0415
            client = redis_lib.Redis.from_url(effective_url, decode_responses=True)
            client.ping()  # Verify connection
            _event_bus_singleton = RedisEventBus(client)
            logger.info("EventBus: Redis mode active (%s)", effective_url)
        except Exception as exc:
            logger.warning(
                "Redis unavailable (%s) — falling back to in-memory EventBus.", exc
            )
            _event_bus_singleton = AsyncEventBus()
    else:
        _event_bus_singleton = AsyncEventBus()
        logger.info("EventBus: in-memory mode (set REDIS_URL to enable Redis).")

    return _event_bus_singleton


def reset_event_bus() -> None:
    """Resets the singleton — use in tests to get a fresh bus each time."""
    global _event_bus_singleton  # noqa: PLW0603
    _event_bus_singleton = None
