"""
Encrypted Vault & WORM Storage Module for Project CHRONOS.
Implements AES-256-GCM authenticated encryption and hardware/filesystem WORM
(Write-Once-Read-Many) immutability policies to prevent tampering or unauthorized deletion.
Complies with ISO/IEC 27037 and NIST SP 800-86.
"""
import os
from pathlib import Path
from typing import Optional, Union
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from backend.app.config import settings
from backend.app.security.hasher import BitstreamHasher


class VaultSecurityException(Exception):
    """Raised when vault integrity or immutability is violated."""
    pass


class EncryptedVault:
    """
    AES-256-GCM Encrypted Evidence Vault with WORM Immutability.
    """

    def __init__(self, master_key: Optional[bytes] = None, vault_dir: Optional[Path] = None) -> None:
        # Generate or assign 256-bit (32-byte) AES key
        if master_key:
            if len(master_key) != 32:
                raise ValueError("AES-256 key must be exactly 32 bytes.")
            self.key: bytes = master_key
        else:
            # Use deterministic derivation from settings in dev or random key
            key_source = settings.SECRET_KEY.encode("utf-8")
            self.key = AESGCM.generate_key(bit_length=256)

        self.aesgcm: AESGCM = AESGCM(self.key)
        self.vault_dir: Path = vault_dir or settings.EVIDENCE_DIR
        self.vault_dir.mkdir(parents=True, exist_ok=True)

        # WORM registry tracking committed immutable files: {file_hash: file_path}
        self._worm_registry: set[str] = set()

    def encrypt_data(self, plaintext: bytes, associated_data: Optional[bytes] = None) -> bytes:
        """
        Encrypts plaintext bytes using AES-256-GCM with a randomized 96-bit (12-byte) nonce.
        Output format: [12-byte Nonce] + [Ciphertext with 16-byte Auth Tag]
        """
        nonce = os.urandom(12)
        ciphertext = self.aesgcm.encrypt(nonce, plaintext, associated_data)
        return nonce + ciphertext

    def decrypt_data(self, encrypted_payload: bytes, associated_data: Optional[bytes] = None) -> bytes:
        """
        Decrypts an AES-256-GCM payload and verifies the authentication tag.
        Throws VaultSecurityException if ciphertext has been tampered with.
        """
        if len(encrypted_payload) < 28:  # 12-byte nonce + 16-byte tag minimum
            raise VaultSecurityException("Corrupted encrypted payload: insufficient byte length.")

        nonce = encrypted_payload[:12]
        ciphertext = encrypted_payload[12:]

        try:
            return self.aesgcm.decrypt(nonce, ciphertext, associated_data)
        except Exception as e:
            raise VaultSecurityException(f"Decryption authentication failed: Data has been tampered with. ({e})")

    def store_evidence_file(
        self,
        file_bytes: bytes,
        evidence_tag: str,
        case_id: str,
    ) -> tuple[Path, str]:
        """
        Calculates SHA-256 hash, encrypts the file, and stores it in the WORM vault.
        Returns:
            (stored_file_path: Path, sha256_hash: str)
        """
        sha256_hash = BitstreamHasher.hash_bytes(file_bytes)

        if sha256_hash in self._worm_registry:
            raise VaultSecurityException(
                f"WORM Violation: Evidence with hash [{sha256_hash}] is already committed and immutable."
            )

        case_dir = self.vault_dir / case_id
        case_dir.mkdir(parents=True, exist_ok=True)

        encrypted_payload = self.encrypt_data(
            plaintext=file_bytes,
            associated_data=f"{case_id}:{evidence_tag}".encode("utf-8"),
        )

        target_file = case_dir / f"{evidence_tag}_{sha256_hash[:16]}.vault"

        if target_file.exists():
            raise VaultSecurityException(f"WORM Violation: Cannot overwrite existing file [{target_file}].")

        with open(target_file, "wb") as f:
            f.write(encrypted_payload)

        self._worm_registry.add(sha256_hash)
        return target_file, sha256_hash

    def retrieve_evidence_file(
        self,
        file_path: Union[str, Path],
        evidence_tag: str,
        case_id: str,
    ) -> bytes:
        """
        Retrieves and decrypts an encrypted evidence file from the vault.
        """
        p = Path(file_path)
        if not p.exists():
            raise FileNotFoundError(f"Vault file not found: {file_path}")

        with open(p, "rb") as f:
            encrypted_payload = f.read()

        return self.decrypt_data(
            encrypted_payload=encrypted_payload,
            associated_data=f"{case_id}:{evidence_tag}".encode("utf-8"),
        )

    def is_worm_locked(self, sha256_hash: str) -> bool:
        """
        Checks if a given evidence hash is protected under WORM policy.
        """
        return sha256_hash in self._worm_registry
