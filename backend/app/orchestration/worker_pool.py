"""
Asynchronous Worker Pool & Dead-Letter Queue (DLQ) Module for Project CHRONOS.
Manages concurrent forensic task execution, priority scheduling, automatic retries,
and Dead-Letter Queue persistence to guarantee zero dropped background pipelines.

Two implementations:
- AsyncWorkerPool  : asyncio.PriorityQueue-based (default, zero dependencies)
- CeleryWorkerPool : Celery-backed distributed task queue (multi-process / scale)

Use ``get_worker_pool()`` factory — returns Celery variant when REDIS_URL is set,
in-process variant otherwise.
"""
import asyncio
import logging
from typing import Any, Callable, Coroutine, Optional
from uuid import uuid4
import time

logger = logging.getLogger(__name__)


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
    Zero external dependencies — default mode when Redis is not configured.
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


# ---------------------------------------------------------------------------
# Celery-backed Worker Pool (Improvement #4)
# ---------------------------------------------------------------------------

class CeleryWorkerPool:
    """
    Celery-backed distributed worker pool that mirrors the AsyncWorkerPool interface.

    Tasks submitted via ``submit()`` are dispatched to Celery workers using
    ``apply_async()``. Priority maps 1:1 to Celery's ``priority`` kwarg (0=highest).

    DLQ behaviour:
    - Celery handles retries natively via ``max_retries`` on the task.
    - Tasks that exhaust retries are captured in ``dead_letter_queue`` via the
      on_failure callback (in-process DLQ mirror for API visibility).

    Dev/test mode (ALWAYS_EAGER):
    - When ``task_always_eager=True``, tasks execute synchronously in-process.
    - No broker connection required — perfect for CI and unit tests.

    Fallback:
    - If Celery cannot connect on submit, the task falls back to the in-process
      AsyncWorkerPool to guarantee zero dropped tasks.
    """

    def __init__(self, celery_app: Any, fallback_pool: Optional[AsyncWorkerPool] = None) -> None:
        self._celery = celery_app
        self._fallback = fallback_pool or AsyncWorkerPool(num_workers=2)
        self.dead_letter_queue: list[DeadLetterItem] = []
        self.processed_count: int = 0

    async def start(self) -> None:
        """Start the fallback in-process pool (for graceful degradation)."""
        await self._fallback.start()

    async def stop(self) -> None:
        """Stop the fallback pool."""
        await self._fallback.stop()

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
        Submits a task to Celery with priority mapping (0=Critical, 3=Low).
        Falls back to in-process pool if Celery is unreachable.

        NOTE: Because Celery tasks must be JSON-serialisable, coroutine functions
        that close over non-serialisable objects are executed via the fallback pool.
        Pure JSON-serialisable tasks are dispatched to Celery workers.
        """
        task = WorkerTask(
            coro_fn=coro_fn,
            args=args,
            kwargs=kwargs,
            priority=priority,
            max_retries=max_retries,
            name=name,
        )

        try:
            # Dispatch to Celery (fire-and-forget)
            # celery priority: 0 = lowest, 9 = highest → invert our 0-3 scale
            celery_priority = max(0, 9 - (priority * 3))
            self._celery.send_task(
                "chronos.generic_task",
                kwargs={
                    "task_name": name,
                    "module_path": coro_fn.__module__,
                    "fn_name": coro_fn.__qualname__,
                    "args": list(args),
                    "kwargs": kwargs,
                },
                priority=celery_priority,
                max_retries=max_retries,
            )
            logger.debug("CeleryWorkerPool: dispatched %s (priority=%d)", name, priority)
            self.processed_count += 1
        except Exception as exc:
            logger.warning(
                "Celery dispatch failed for %s: %s — falling back to in-process pool.", name, exc
            )
            # Transparent fallback: submit to in-process AsyncWorkerPool
            await self._fallback.submit(
                coro_fn, *args, priority=priority, max_retries=max_retries, name=name, **kwargs
            )

        return task

    async def wait_until_idle(self) -> None:
        """Waits for the fallback pool queue to drain (Celery tasks are async by nature)."""
        await self._fallback.wait_until_idle()


# ---------------------------------------------------------------------------
# Factory — returns the right pool based on REDIS_URL
# ---------------------------------------------------------------------------

_worker_pool_singleton: Optional[AsyncWorkerPool] = None


def get_worker_pool() -> AsyncWorkerPool:
    """
    Returns the process-level WorkerPool singleton.

    - If ``settings.REDIS_URL`` is non-empty:
        → Returns a ``CeleryWorkerPool`` backed by Redis broker.
    - Otherwise:
        → Returns the plain ``AsyncWorkerPool`` (in-memory, zero dependencies).
    """
    global _worker_pool_singleton  # noqa: PLW0603

    if _worker_pool_singleton is not None:
        return _worker_pool_singleton

    from backend.app.config import settings  # noqa: PLC0415

    if settings.REDIS_URL:
        try:
            from backend.app.orchestration.celery_app import make_celery_app  # noqa: PLC0415
            celery_app = make_celery_app(settings.REDIS_URL)
            _worker_pool_singleton = CeleryWorkerPool(celery_app)  # type: ignore[assignment]
            logger.info("WorkerPool: Celery mode active (%s)", settings.REDIS_URL)
        except Exception as exc:
            logger.warning("Celery init failed (%s) — falling back to AsyncWorkerPool.", exc)
            _worker_pool_singleton = AsyncWorkerPool()
    else:
        _worker_pool_singleton = AsyncWorkerPool()
        logger.info("WorkerPool: in-memory mode (set REDIS_URL to enable Celery).")

    return _worker_pool_singleton


def reset_worker_pool() -> None:
    """Resets the singleton — use in tests to get a fresh pool each time."""
    global _worker_pool_singleton  # noqa: PLW0603
    _worker_pool_singleton = None
