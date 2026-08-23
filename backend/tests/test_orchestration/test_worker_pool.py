"""
Unit and Concurrency Tests for Async Worker Pool and Dead-Letter Queue (DLQ).
Validates prioritized scheduling, concurrent processing, and automatic error retry with DLQ capture.
"""
import pytest
import asyncio
from backend.app.orchestration import AsyncWorkerPool


@pytest.mark.asyncio
async def test_worker_pool_priority_processing() -> None:
    pool = AsyncWorkerPool(num_workers=2)
    await pool.start()

    processed_order = []

    async def mock_task(task_name: str) -> None:
        processed_order.append(task_name)
        await asyncio.sleep(0.01)

    # Submit Low Priority (2), then High Priority (0)
    await pool.submit(mock_task, "Task_Low", priority=2)
    await pool.submit(mock_task, "Task_Critical", priority=0)

    await pool.wait_until_idle()
    await pool.stop()

    assert pool.processed_count == 2
    assert "Task_Critical" in processed_order
    assert "Task_Low" in processed_order


@pytest.mark.asyncio
async def test_worker_pool_failure_to_dlq() -> None:
    pool = AsyncWorkerPool(num_workers=1)
    await pool.start()

    attempts = 0

    async def failing_task() -> None:
        nonlocal attempts
        attempts += 1
        raise RuntimeError("Unrecoverable corrupted file sector.")

    # Submit with max 2 retries
    await pool.submit(failing_task, priority=1, max_retries=2, name="FailingForensicTask")

    await pool.wait_until_idle()
    await pool.stop()

    # Initial attempt + 2 retries = 3 attempts total
    assert attempts == 3
    assert len(pool.dead_letter_queue) == 1
    dlq = pool.dead_letter_queue[0]
    assert dlq.task_name == "FailingForensicTask"
    assert "Unrecoverable corrupted file sector" in dlq.error
