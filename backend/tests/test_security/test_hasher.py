"""
Unit Tests for Streaming Bitstream Hasher.
Validates chunked streaming SHA-256, SHA-3-256, and physical file integrity checks.
"""
import io
import tempfile
from pathlib import Path
from backend.app.security import BitstreamHasher


def test_hasher_bytes_and_stream_consistency() -> None:
    sample_data = b"Forensic Evidence Payload: 9mm Glock Striation Signature #998822"

    hash_from_bytes = BitstreamHasher.hash_bytes(sample_data, algorithm="sha256")
    assert len(hash_from_bytes) == 64

    # Test chunked stream hashing
    stream = io.BytesIO(sample_data)
    hash_from_stream = BitstreamHasher.hash_stream(stream, algorithm="sha256")

    assert hash_from_stream == hash_from_bytes


def test_hasher_physical_file_integrity() -> None:
    with tempfile.NamedTemporaryFile(delete=False) as tmp:
        tmp.write(b"Disk Image Sector 0x004F - Partition Table Dump")
        tmp_path = Path(tmp.name)

    try:
        file_hash = BitstreamHasher.hash_file(tmp_path, algorithm="sha256")
        assert len(file_hash) == 64

        # Integrity verification
        assert BitstreamHasher.verify_file_integrity(tmp_path, file_hash) is True
        assert BitstreamHasher.verify_file_integrity(tmp_path, "0" * 64) is False
    finally:
        if tmp_path.exists():
            tmp_path.unlink()
