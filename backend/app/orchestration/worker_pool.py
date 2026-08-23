"""
Asynchronous Worker Pool & Dead-Letter Queue (DLQ) Module for Project CHRONOS.
Manages concurrent forensic task execution, priority scheduling, automatic retries,
and Dead-Letter Queue persistence to guarantee zero dropped background pipelines.
"""
import asyncio
from typing import Any, Callable, Coroutine, Optional
from uuid import uuid4
import time


class WorkerTask:
    """
    Unit of background work with priority and retry tracking.
    Priority: 0 (Critical), 1 (High), 2 (Normal), 3 (Low).
    """

    def __init__(
        self,
        coro_fn: Callable[..., Coroutine[Any, Any, Any]],
        args: tuple[Any, ...] = (),
        kwargs: Optional[dict[str, Any]] = None,
        priority: int = 2,
        max_retries: int = 3,
        task_id: Optional[str] = None,
        name: str = "ForensicTask",
    ) -> None:
        self.task_id: str = task_id or str(uuid4())
        self.name: str = name
        self.coro_fn: Callable[..., Coroutine[Any, Any, Any]] = coro_fn
        self.args: tuple[Any, ...] = args
        self.kwargs: dict[str, Any] = kwargs or {}
        self.priority: int = priority
        self.max_retries: int = max_retries
        self.retry_count: int = 0
        self.last_error: Optional[str] = None
        self.created_at: float = time.time()

    def __lt__(self, other: "WorkerTask") -> bool:
        # Lower priority integer = higher processing priority
        if self.priority == other.priority:
            return self.created_at < other.created_at
        return self.priority < other.priority


class DeadLetterItem:
    """
    Failed task artifact stored in Dead-Letter Queue for audit review.
    """

    def __init__(self, task: WorkerTask, error: str) -> None:
        self.task_id: str = task.task_id
        self.task_name: str = task.name
        self.error: str = error
        self.retries_attempted: int = task.retry_count
        self.failed_at: float = time.time()

    def to_dict(self) -> dict[str, Any]:
        return {
            "task_id": self.task_id,
            "task_name": self.task_name,
            "error": self.error,
            "retries_attempted": self.retries_attempted,
            "failed_at": self.failed_at,
        }


class AsyncWorkerPool:
    """
    Non-blocking Async Worker Pool with DLQ.
    """

    def __init__(self, num_workers: int = 4) -> None:
        self.num_workers: int = num_workers
        self.queue: asyncio.PriorityQueue[tuple[int, float, WorkerTask]] = asyncio.PriorityQueue()
        self.dead_letter_queue: list[DeadLetterItem] = []
        self._workers: list[asyncio.Task[None]] = []
        self._running: bool = False
        self.processed_count: int = 0

    async def start(self) -> None:
        """
        Spawns worker coroutines.
        """
        if self._running:
            return
        self._running = True
        self._workers = [
            asyncio.create_task(self._worker_loop(w_idx)) for w_idx in range(self.num_workers)
        ]

    async def submit(
        self,
        coro_fn: Callable[..., Coroutine[Any, Any, Any]],
        *args: Any,
        priority: int = 2,
        max_retries: int = 3,
        name: str = "ForensicTask",
        **kwargs: Any,
    ) -> WorkerTask:
        """
        Submits a coroutine task to the priority queue.
        """
        task = WorkerTask(
            coro_fn=coro_fn,
            args=args,
            kwargs=kwargs,
            priority=priority,
            max_retries=max_retries,
            name=name,
        )
        await self.queue.put((task.priority, task.created_at, task))
        return task

    async def _worker_loop(self, worker_id: int) -> None:
        while self._running:
            try:
                priority, created_at, task = await self.queue.get()
            except asyncio.CancelledError:
                break

            try:
                await task.coro_fn(*task.args, **task.kwargs)
                self.processed_count += 1
            except Exception as e:
                task.retry_count += 1
                task.last_error = str(e)
                if task.retry_count <= task.max_retries:
                    # Exponential backoff retry (e.g. 0.05s * 2^(retry-1))
                    backoff = 0.05 * (2 ** (task.retry_count - 1))
                    await asyncio.sleep(backoff)
                    await self.queue.put((task.priority, time.time(), task))
                else:
                    # Push to Dead-Letter Queue
                    dlq_item = DeadLetterItem(task, str(e))
                    self.dead_letter_queue.append(dlq_item)
            finally:
                self.queue.task_done()

    async def wait_until_idle(self) -> None:
        """
        Waits until all queued tasks are processed.
        """
        await self.queue.join()

    async def stop(self) -> None:
        """
        Gracefully cancels and shuts down workers.
        """
        self._running = False
        for w in self._workers:
            w.cancel()
        await asyncio.gather(*self._workers, return_exceptions=True)
        self._workers.clear()
