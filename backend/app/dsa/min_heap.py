"""
Custom K-Way Min-Heap Priority Queue & Multi-Stream Timeline Merger.
Engineered from mathematical first principles in pure Python.
Provides O(log N) push/pop and O(M log K) multi-stream event sorting.
"""
from typing import Any, Generic, Optional, Protocol, TypeVar


class Comparable(Protocol):
    def __lt__(self, other: Any, /) -> bool:
        ...


T = TypeVar("T", bound=Comparable)


class TimelineEvent:
    """
    Standardized Value Object representing an immutable chronological event.
    """

    def __init__(
        self,
        event_id: str,
        timestamp_epoch: float,
        event_type: str,
        title: str,
        description: str,
        source_ref: str,
        location: Optional[dict[str, float]] = None,
        confidence: float = 1.0,
        sha256_hash: Optional[str] = None,
        metadata: Optional[dict[str, Any]] = None,
    ) -> None:
        self.event_id: str = event_id
        self.timestamp_epoch: float = timestamp_epoch
        self.event_type: str = event_type
        self.title: str = title
        self.description: str = description
        self.source_ref: str = source_ref
        self.location: dict[str, float] = location or {"lat": 0.0, "lng": 0.0}
        self.confidence: float = confidence
        self.sha256_hash: str = sha256_hash or ""
        self.metadata: dict[str, Any] = metadata or {}

    def __lt__(self, other: "TimelineEvent") -> bool:
        if self.timestamp_epoch == other.timestamp_epoch:
            # Deterministic tie-breaking on event_id
            return self.event_id < other.event_id
        return self.timestamp_epoch < other.timestamp_epoch

    def __le__(self, other: "TimelineEvent") -> bool:
        if self.timestamp_epoch == other.timestamp_epoch:
            return self.event_id <= other.event_id
        return self.timestamp_epoch <= other.timestamp_epoch

    def __gt__(self, other: "TimelineEvent") -> bool:
        if self.timestamp_epoch == other.timestamp_epoch:
            return self.event_id > other.event_id
        return self.timestamp_epoch > other.timestamp_epoch

    def __ge__(self, other: "TimelineEvent") -> bool:
        if self.timestamp_epoch == other.timestamp_epoch:
            return self.event_id >= other.event_id
        return self.timestamp_epoch >= other.timestamp_epoch

    def __eq__(self, other: object) -> bool:
        if not isinstance(other, TimelineEvent):
            return False
        return (
            self.timestamp_epoch == other.timestamp_epoch
            and self.event_id == other.event_id
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "event_id": self.event_id,
            "timestamp_epoch": self.timestamp_epoch,
            "event_type": self.event_type,
            "title": self.title,
            "description": self.description,
            "source_ref": self.source_ref,
            "location": self.location,
            "confidence": self.confidence,
            "sha256_hash": self.sha256_hash,
            "metadata": self.metadata,
        }

    def __repr__(self) -> str:
        return f"<TimelineEvent(t={self.timestamp_epoch}, id={self.event_id}, title={self.title})>"


class MinHeap(Generic[T]):
    """
    Pure Python Binary Min-Heap Priority Queue.
    Maintains min-heap property: parent <= children.
    """

    def __init__(self) -> None:
        self._heap: list[T] = []

    def size(self) -> int:
        return len(self._heap)

    def is_empty(self) -> bool:
        return len(self._heap) == 0

    def peek(self) -> Optional[T]:
        if self.is_empty():
            return None
        return self._heap[0]

    def push(self, item: T) -> None:
        """
        Inserts an item and bubbles it up to restore heap invariant. O(log N)
        """
        self._heap.append(item)
        self._sift_up(len(self._heap) - 1)

    def pop(self) -> Optional[T]:
        """
        Removes and returns the minimum element. O(log N)
        """
        if self.is_empty():
            return None

        min_item = self._heap[0]
        last_item = self._heap.pop()

        if not self.is_empty():
            self._heap[0] = last_item
            self._sift_down(0)

        return min_item

    def replace(self, item: T) -> T:
        """
        Fast pop root and push new item in a single sift-down pass. O(log N)
        """
        if self.is_empty():
            self.push(item)
            return item
        min_item = self._heap[0]
        self._heap[0] = item
        self._sift_down(0)
        return min_item

    def _sift_up(self, index: int) -> None:
        parent_idx = (index - 1) // 2
        while index > 0 and self._heap[index] < self._heap[parent_idx]:
            self._heap[index], self._heap[parent_idx] = self._heap[parent_idx], self._heap[index]
            index = parent_idx
            parent_idx = (index - 1) // 2

    def _sift_down(self, index: int) -> None:
        n = len(self._heap)
        while True:
            smallest = index
            left_child = 2 * index + 1
            right_child = 2 * index + 2

            if left_child < n and self._heap[left_child] < self._heap[smallest]:
                smallest = left_child

            if right_child < n and self._heap[right_child] < self._heap[smallest]:
                smallest = right_child

            if smallest != index:
                self._heap[index], self._heap[smallest] = self._heap[smallest], self._heap[index]
                index = smallest
            else:
                break

    def heapify(self, items: list[T]) -> None:
        """
        Builds a heap from an arbitrary list in linear O(N) time.
        """
        self._heap = list(items)
        # Sift down from the last non-leaf node down to root
        for idx in reversed(range(len(self._heap) // 2)):
            self._sift_down(idx)

    @classmethod
    def merge_k_temporal_streams(cls, streams: list[list[TimelineEvent]]) -> list[TimelineEvent]:
        """
        Merges K chronologically sorted streams of events in O(M log K) time,
        where M is the total number of events and K is the number of streams.
        """
        result: list[TimelineEvent] = []
        heap: MinHeap[tuple[TimelineEvent, int, int]] = MinHeap()

        # Initialize heap with the 0-th element of each non-empty stream
        for stream_idx, stream in enumerate(streams):
            if stream:
                heap.push((stream[0], stream_idx, 0))

        while not heap.is_empty():
            top = heap.peek()
            if top is None:
                break
            event, stream_idx, elem_idx = top
            result.append(event)

            next_elem_idx = elem_idx + 1
            if next_elem_idx < len(streams[stream_idx]):
                next_event = streams[stream_idx][next_elem_idx]
                heap.replace((next_event, stream_idx, next_elem_idx))
            else:
                heap.pop()

        return result
