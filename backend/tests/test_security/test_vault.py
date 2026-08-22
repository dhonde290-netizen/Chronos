"""
Unit Tests for AES-256-GCM Encrypted Vault & WORM Storage Immutability.
Validates encryption, authenticated decryption, tamper rejection, and WORM overwrite protection.
"""
import pytest
import tempfile
from pathlib import Path
from backend.app.security import EncryptedVault, VaultSecurityException


def test_vault_encryption_and_decryption() -> None:
    vault = EncryptedVault()
    secret_payload = b"CRIME_SCENE_AUTOPSY_REPORT: Gunshot wound consistent with 9mm projectile."
    tag = "EV-DOC-001"
    case = "CR-2026-9042"

    # Encrypt
    encrypted = vault.encrypt_data(secret_payload, associated_data=f"{case}:{tag}".encode("utf-8"))
    assert encrypted != secret_payload
    assert len(encrypted) > len(secret_payload)

    # Decrypt
    decrypted = vault.decrypt_data(encrypted, associated_data=f"{case}:{tag}".encode("utf-8"))
    assert decrypted == secret_payload


def test_vault_ciphertext_tampering_rejected() -> None:
    vault = EncryptedVault()
    payload = b"Top Secret Witness Identity: Officer Badge #402"
    encrypted = vault.encrypt_data(payload)

    # Tamper with 1 byte in the ciphertext payload
    tampered = bytearray(encrypted)
    tampered[-5] ^= 0xFF  # Flip bits

    with pytest.raises(VaultSecurityException, match="Decryption authentication failed"):
        vault.decrypt_data(bytes(tampered))


def test_vault_worm_storage_immutability() -> None:
    with tempfile.TemporaryDirectory() as tmp_dir:
        vault = EncryptedVault(vault_dir=Path(tmp_dir))
        file_bytes = b"Raw 4K CCTV Video Frame Binary Data"
        tag = "EV-CCTV-003"
        case_id = "CASE-101"

        # First storage -> Success
        stored_path, file_hash = vault.store_evidence_file(file_bytes, tag, case_id)
        assert stored_path.exists()
        assert vault.is_worm_locked(file_hash) is True

        # Retrieve and verify decrypted bytes
        retrieved_bytes = vault.retrieve_evidence_file(stored_path, tag, case_id)
        assert retrieved_bytes == file_bytes

        # Attempting to store identical evidence again violates WORM immutability
        with pytest.raises(VaultSecurityException, match="WORM Violation"):
            vault.store_evidence_file(file_bytes, tag, case_id)
