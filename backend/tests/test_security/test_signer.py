"""
Unit Tests for ECDSA Asymmetric Digital Signer.
Validates key generation, Merkle root signing, and sworn signature verification.
"""
from backend.app.security import ECDSASigner


def test_ecdsa_key_generation_and_signing() -> None:
    priv_key, pub_key = ECDSASigner.generate_key_pair()
    assert "BEGIN PRIVATE KEY" in priv_key
    assert "BEGIN PUBLIC KEY" in pub_key

    test_merkle_root = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"

    # Sign the hash
    signature = ECDSASigner.sign_hash(priv_key, test_merkle_root)
    assert len(signature) > 64

    # Verify signature with genuine public key
    is_valid = ECDSASigner.verify_signature(pub_key, test_merkle_root, signature)
    assert is_valid is True


def test_ecdsa_forged_hash_rejected() -> None:
    priv_key, pub_key = ECDSASigner.generate_key_pair()
    original_root = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    tampered_root = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"

    signature = ECDSASigner.sign_hash(priv_key, original_root)

    # Verification against tampered hash must fail
    assert ECDSASigner.verify_signature(pub_key, tampered_root, signature) is False


def test_ecdsa_wrong_public_key_rejected() -> None:
    priv_key_1, pub_key_1 = ECDSASigner.generate_key_pair()
    priv_key_2, pub_key_2 = ECDSASigner.generate_key_pair()

    test_root = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    signature_from_officer_1 = ECDSASigner.sign_hash(priv_key_1, test_root)

    # Verifying with Officer 2's public key must fail
    assert ECDSASigner.verify_signature(pub_key_2, test_root, signature_from_officer_1) is False
