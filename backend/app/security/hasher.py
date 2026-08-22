"""
Streaming Bitstream Hasher Module for Project CHRONOS.
Calculates SHA-256 and SHA-3-256 cryptographic fingerprints over files and byte streams
using buffered chunking to prevent memory exhaustion on multi-gigabyte video or disk files.
"""
import hashlib
from pathlib import Path
from typing import BinaryIO, Union


class BitstreamHasher:
    """
    Streaming Bitstream Cryptographic Hasher.
    """

    CHUNK_SIZE: int = 65536  # 64 KB chunks

    @classmethod
    def hash_bytes(cls, data: bytes, algorithm: str = "sha256") -> str:
        """
        Computes the cryptographic hash of an in-memory byte buffer.
        """
        if algorithm == "sha256":
            hasher = hashlib.sha256()
        elif algorithm == "sha3_256":
            hasher = hashlib.sha3_256()
        elif algorithm == "sha512":
            hasher = hashlib.sha512()
        else:
            raise ValueError(f"Unsupported hash algorithm: {algorithm}")

        hasher.update(data)
        return hasher.hexdigest()

    @classmethod
    def hash_stream(cls, stream: BinaryIO, algorithm: str = "sha256") -> str:
        """
        Computes hash from a readable binary stream in 64KB chunks.
        """
        if algorithm == "sha256":
            hasher = hashlib.sha256()
        elif algorithm == "sha3_256":
            hasher = hashlib.sha3_256()
        elif algorithm == "sha512":
            hasher = hashlib.sha512()
        else:
            raise ValueError(f"Unsupported hash algorithm: {algorithm}")

        while chunk := stream.read(cls.CHUNK_SIZE):
            hasher.update(chunk)

        return hasher.hexdigest()

    @classmethod
    def hash_file(cls, file_path: Union[str, Path], algorithm: str = "sha256") -> str:
        """
        Streams a physical disk file in 64KB chunks to calculate its cryptographic hash.
        """
        p = Path(file_path)
        if not p.exists():
            raise FileNotFoundError(f"Evidence file not found: {file_path}")

        with open(p, "rb") as f:
            return cls.hash_stream(f, algorithm=algorithm)

    @classmethod
    def verify_file_integrity(cls, file_path: Union[str, Path], expected_hash: str) -> bool:
        """
        Verifies if a physical file matches its registered cryptographic hash.
        """
        calculated = cls.hash_file(file_path, algorithm="sha256")
        return calculated.lower() == expected_hash.strip().lower()
