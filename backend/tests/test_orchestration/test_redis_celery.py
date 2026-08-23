"""
Integration tests for Improvement #4 — Redis EventBus + Celery Worker Pool.
All tests use fakeredis — no real Redis server required.
"""
import asyncio
import pytest
from unittest.mock import MagicMock, patch

from backend.app.orchestration.event_bus import (
    AsyncEventBus, RedisEventBus, EventMessage, EventTopic,
    get_event_bus, reset_event_bus,
)
from backend.app.orchestration.worker_pool import (
    AsyncWorkerPool, CeleryWorkerPool, WorkerTask,
    get_worker_pool, reset_worker_pool,
)


# ---------------------------------------------------------------------------
# RedisEventBus — fakeredis-backed tests
# ---------------------------------------------------------------------------

@pytest.mark.asyncio
async def test_redis_event_bus_publish_dispatches_in_process() -> None:
    """RedisEventBus still dispatches to in-process handlers immediately."""
    import fakeredis
    fake_redis = fakeredis.FakeRedis(decode_responses=True)
    bus = RedisEventBus(fake_redis)

    received = []

    async def handler(event: EventMessage) -> None:
        received.append(event)

    bus.subscribe(EventTopic.EVIDENCE_INGESTED, handler)

    msg = EventMessage(
        topic=EventTopic.EVIDENCE_INGESTED,
        case_id="CR-REDIS-001",
        payload={"tag": "EV-TEST"},
    )
    await bus.publish(msg)

    assert len(received) == 1
    assert received[0].case_id == "CR-REDIS-001"


@pytest.mark.asyncio
async def test_redis_event_bus_publish_writes_to_redis_channel() -> None:
    """RedisEventBus PUBLISH writes serialised message to the Redis channel."""
    import fakeredis
    import json

    fake_redis = fakeredis.FakeRedis(decode_responses=True)
    pubsub = fake_redis.pubsub()
    pubsub.subscribe("chronos:EVIDENCE_INGESTED")
    # Consume the subscribe confirmation message
    pubsub.get_message()

    bus = RedisEventBus(fake_redis)
    msg = EventMessage(
        topic=EventTopic.EVIDENCE_INGESTED,
        case_id="CR-REDIS-002",
        payload={"tag": "EV-REDIS"},
    )
    await bus.publish(msg)

    raw = pubsub.get_message(timeout=0.1)
    assert raw is not None
    data = json.loads(raw["data"])
    assert data["case_id"] == "CR-REDIS-002"
    assert data["topic"] == "EVIDENCE_INGESTED"


@pytest.mark.asyncio
async def test_redis_event_bus_fallback_on_redis_error() -> None:
    """If Redis publish raises, in-process handlers still receive the event."""
    broken_redis = MagicMock()
    broken_redis.publish.side_effect = ConnectionError("Redis down")

    bus = RedisEventBus(broken_redis)
    received = []

    async def handler(event: EventMessage) -> None:
        received.append(event)

    bus.subscribe(EventTopic.SYSTEM_ALERT, handler)
    msg = EventMessage(EventTopic.SYSTEM_ALERT, "CR-ERR-001", {"severity": "high"})
    await bus.publish(msg)  # Must not raise

    # In-process handler still received the event
    assert len(received) == 1


# ---------------------------------------------------------------------------
# get_event_bus() factory
# ---------------------------------------------------------------------------

def test_get_event_bus_returns_in_memory_when_no_redis_url() -> None:
    """Factory returns AsyncEventBus when REDIS_URL is empty."""
    reset_event_bus()
    with patch("backend.app.config.settings") as mock_settings:
        mock_settings.REDIS_URL = ""
        bus = get_event_bus()
    assert isinstance(bus, AsyncEventBus)
    assert not isinstance(bus, RedisEventBus)
    reset_event_bus()


def test_get_event_bus_returns_redis_bus_when_fakeredis_url() -> None:
    """Factory returns RedisEventBus when a valid (fakeredis) URL is provided."""
    import fakeredis

    reset_event_bus()
    fake_client = fakeredis.FakeRedis(decode_responses=True)

    with patch("redis.Redis.from_url", return_value=fake_client):
        bus = get_event_bus(redis_url="redis://localhost:6379/0")

    assert isinstance(bus, RedisEventBus)
    reset_event_bus()


def test_get_event_bus_falls_back_to_memory_on_connection_error() -> None:
    """Factory falls back to AsyncEventBus if Redis.ping() fails."""
    reset_event_bus()
    broken = MagicMock()
    broken.ping.side_effect = ConnectionError("refused")

    with patch("redis.Redis.from_url", return_value=broken):
        bus = get_event_bus(redis_url="redis://bad-host:6379/0")

    assert isinstance(bus, AsyncEventBus)
    assert not isinstance(bus, RedisEventBus)
    reset_event_bus()


# ---------------------------------------------------------------------------
# CeleryWorkerPool — ALWAYS_EAGER mode (no broker needed)
# ---------------------------------------------------------------------------

@pytest.mark.asyncio
async def test_celery_worker_pool_submit_calls_fallback_on_dispatch_error() -> None:
    """When Celery send_task fails, CeleryWorkerPool falls back to AsyncWorkerPool."""
    broken_celery = MagicMock()
    broken_celery.send_task.side_effect = Exception("broker unavailable")

    fallback = AsyncWorkerPool(num_workers=1)
    await fallback.start()

    pool = CeleryWorkerPool(celery_app=broken_celery, fallback_pool=fallback)

    result_holder = []

    async def sample_task(value: str) -> None:
        result_holder.append(value)

    task = await pool.submit(sample_task, "test_value", name="TestTask")
    await fallback.wait_until_idle()

    assert isinstance(task, WorkerTask)
    assert result_holder == ["test_value"]  # Fallback executed it
    await fallback.stop()


@pytest.mark.asyncio
async def test_celery_worker_pool_submit_succeeds_with_mock_celery() -> None:
    """CeleryWorkerPool.submit() increments processed_count on successful dispatch."""
    mock_celery = MagicMock()
    mock_celery.send_task.return_value = MagicMock(id="task-abc")

    pool = CeleryWorkerPool(celery_app=mock_celery)

    async def noop() -> None:
        pass

    await pool.submit(noop, name="NoopTask", priority=1)

    mock_celery.send_task.assert_called_once()
    call_kwargs = mock_celery.send_task.call_args
    assert call_kwargs[0][0] == "chronos.generic_task"
    assert pool.processed_count == 1


# ---------------------------------------------------------------------------
# get_worker_pool() factory
# ---------------------------------------------------------------------------

def test_get_worker_pool_returns_async_pool_when_no_redis_url() -> None:
    """Factory returns AsyncWorkerPool when REDIS_URL is empty."""
    reset_worker_pool()
    with patch("backend.app.config.settings") as mock_settings:
        mock_settings.REDIS_URL = ""
        pool = get_worker_pool()
    assert isinstance(pool, AsyncWorkerPool)
    assert not isinstance(pool, CeleryWorkerPool)
    reset_worker_pool()
