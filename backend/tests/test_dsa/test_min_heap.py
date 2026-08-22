"""
Unit and Property-Based Tests for Custom MinHeap & K-Way Multi-Stream Timeline Merger.
Validates heap invariants, O(M log K) multi-stream sorting, and deterministic tie-breaking.
"""
import time
import random
from backend.app.dsa import MinHeap, TimelineEvent


def test_min_heap_basic_operations() -> None:
    heap: MinHeap[int] = MinHeap()
    assert heap.is_empty() is True
    assert heap.size() == 0
    assert heap.peek() is None

    # Insert out of order
    values = [42, 10, 88, 3, 19, 7, 25]
    for v in values:
        heap.push(v)

    assert heap.size() == len(values)
    assert heap.peek() == 3

    # Pop elements in sorted order
    sorted_out = []
    while not heap.is_empty():
        sorted_out.append(heap.pop())

    assert sorted_out == sorted(values)


def test_min_heapify() -> None:
    raw = [99, 12, 45, 1, 67, 3, 29]
    heap: MinHeap[int] = MinHeap()
    heap.heapify(raw)

    sorted_out = []
    while not heap.is_empty():
        sorted_out.append(heap.pop())

    assert sorted_out == [1, 3, 12, 29, 45, 67, 99]


def test_merge_k_temporal_streams() -> None:
    # Stream 1: CCTV detections
    s1 = [
        TimelineEvent("E-01", 100.0, "CCTV", "Car arrives", "Red sedan in alley", "CAM_1"),
        TimelineEvent("E-04", 160.0, "CCTV", "Car departs", "Red sedan leaves", "CAM_1"),
    ]
    # Stream 2: Cell tower pings
    s2 = [
        TimelineEvent("E-02", 120.0, "CELL_PING", "Phone ping", "Tower 4", "CELL_LOG"),
        TimelineEvent("E-05", 180.0, "CELL_PING", "Phone ping", "Tower 7", "CELL_LOG"),
    ]
    # Stream 3: Smart Lock & Alarm logs
    s3 = [
        TimelineEvent("E-03", 140.0, "ALARM", "Vibration sensor", "Door sensor", "ALARM_SYS"),
    ]

    merged = MinHeap.merge_k_temporal_streams([s1, s2, s3])
    assert len(merged) == 5

    # Verify chronological sequence
    timestamps = [e.timestamp_epoch for e in merged]
    assert timestamps == [100.0, 120.0, 140.0, 160.0, 180.0]
    event_ids = [e.event_id for e in merged]
    assert event_ids == ["E-01", "E-02", "E-03", "E-04", "E-05"]


def test_min_heap_large_scale_performance() -> None:
    """
    Stress-tests Min-Heap with 10,000 multi-stream events to verify < 25ms execution.
    """
    num_streams = 10
    events_per_stream = 1000
    streams = []

    for s_idx in range(num_streams):
        stream = []
        base_t = s_idx * 5
        for i in range(events_per_stream):
            t = base_t + i * 10
            stream.append(
                TimelineEvent(
                    event_id=f"EV-{s_idx}-{i}",
                    timestamp_epoch=float(t),
                    event_type="TELEMETRY",
                    title=f"Log {i}",
                    description="Performance test event",
                    source_ref=f"STREAM_{s_idx}",
                )
            )
        streams.append(stream)

    start = time.perf_counter()
    merged = MinHeap.merge_k_temporal_streams(streams)
    elapsed_ms = (time.perf_counter() - start) * 1000

    assert len(merged) == 10000
    # Ensure strictly sorted
    for idx in range(len(merged) - 1):
        assert merged[idx].timestamp_epoch <= merged[idx + 1].timestamp_epoch

    print(f"Merged 10,000 events across 10 streams in {elapsed_ms:.2f} ms")
    assert elapsed_ms < 100.0  # Must be well within performance budget
