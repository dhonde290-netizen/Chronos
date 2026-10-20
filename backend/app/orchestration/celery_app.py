"""
Celery Application Definition for Project CHRONOS.

Provides a factory function that returns a configured Celery app using
Redis as both broker and result backend.

Usage:
    celery_app = make_celery_app(broker_url="redis://localhost:6379/0")

The Celery app is intentionally NOT imported at module load time from config
so that the backend can start without Redis present (in-memory fallback mode).
"""
from typing import Any, TYPE_CHECKING

if TYPE_CHECKING:
    from celery import Celery


def make_celery_app(broker_url: str) -> "Celery":
    """
    Creates and configures a Celery app instance for CHRONOS forensic tasks.

    Args:
        broker_url: Redis URL e.g. "redis://localhost:6379/0"

    Returns:
        Configured celery.Celery instance.
    """
    from celery import Celery  # noqa: PLC0415

    app = Celery(
        "chronos",
        broker=broker_url,
        backend=broker_url,
    )
    app.conf.update(
        task_serializer="json",
        result_serializer="json",
        accept_content=["json"],
        timezone="UTC",
        enable_utc=True,
        task_track_started=True,
        task_acks_late=True,            # Ack after completion (at-least-once delivery)
        worker_prefetch_multiplier=1,   # Fair dispatch — one task per worker at a time
        task_soft_time_limit=300,       # 5-minute soft limit per task
        task_time_limit=360,            # 6-minute hard kill
        broker_connection_retry_on_startup=True,
        # Priority queue: 0 (Critical) → 3 (Low) matching WorkerTask.priority
        task_queue_max_priority=4,
        task_default_priority=2,
    )
    return app


# ---------------------------------------------------------------------------
# Registered task signatures (used by CeleryWorkerPool without importing app)
# ---------------------------------------------------------------------------

def make_generic_task(celery_app: "Celery") -> Any:
    """
    Registers a generic async-to-sync shim task on the provided Celery app.
    Allows submitting arbitrary callables (JSON-serialisable args only).
    """
    import asyncio  # noqa: PLC0415

    @celery_app.task(name="chronos.generic_task", bind=True, max_retries=3)
    def generic_task(self: Any, task_name: str, module_path: str, fn_name: str, args: Any, kwargs: Any) -> Any:
        """
        Generic shim: imports module_path.fn_name and calls it with args/kwargs.
        Supports both sync and async callables.
        """
        import importlib  # noqa: PLC0415
        mod = importlib.import_module(module_path)
        fn = getattr(mod, fn_name)
        result = fn(*args, **kwargs)
        if asyncio.iscoroutine(result):
            loop = asyncio.new_event_loop()
            try:
                return loop.run_until_complete(result)
            finally:
                loop.close()
        return result

    return generic_task
