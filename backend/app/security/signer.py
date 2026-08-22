"""
ECDSA Asymmetric Digital Signer Module for Project CHRONOS.
Implements NIST P-256 (SECP256R1) Elliptic Curve Digital Signatures
for sworn forensic attestations, Daubert standard compliance, and Merkle root sealing.
"""
from typing import Optional
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric.utils import encode_dss_signature, decode_dss_signature
from cryptography.exceptions import InvalidSignature


class ECDSASigner:
    """
    ECDSA Cryptographic Key Pair Manager & Digital Signature Verifier.
    """

    @classmethod
    def generate_key_pair(cls) -> tuple[str, str]:
        """
        Generates a new NIST P-256 (SECP256R1) Elliptic Curve key pair.
        Returns:
            (private_key_pem: str, public_key_pem: str)
        """
        private_key = ec.generate_private_key(ec.SECP256R1())
        public_key = private_key.public_key()

        private_pem = private_key.private_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PrivateFormat.PKCS8,
            encryption_algorithm=serialization.NoEncryption(),
        ).decode("utf-8")

        public_pem = public_key.public_bytes(
            encoding=serialization.Encoding.PEM,
            format=serialization.PublicFormat.SubjectPublicKeyInfo,
        ).decode("utf-8")

        return private_pem, public_pem

    @classmethod
    def sign_hash(cls, private_key_pem: str, hash_to_sign: str) -> str:
        """
        Signs a 64-character Merkle root or evidence hash using an ECDSA private key.
        Returns:
            hex_signature: str
        """
        private_key = serialization.load_pem_private_key(
            private_key_pem.encode("utf-8"),
            password=None,
        )

        if not isinstance(private_key, ec.EllipticCurvePrivateKey):
            raise ValueError("Provided key is not an Elliptic Curve private key.")

        data_bytes = hash_to_sign.strip().encode("utf-8")
        signature = private_key.sign(
            data_bytes,
            ec.ECDSA(hashes.SHA256()),
        )

        return signature.hex()

    @classmethod
    def verify_signature(cls, public_key_pem: str, hash_to_verify: str, signature_hex: str) -> bool:
        """
        Mathematically verifies an ECDSA signature against the sworn public key and hash.
        Returns:
            bool: True if signature is authentic, False if forged or altered.
        """
        try:
            public_key = serialization.load_pem_public_key(
                public_key_pem.encode("utf-8"),
            )

            if not isinstance(public_key, ec.EllipticCurvePublicKey):
                return False

            signature_bytes = bytes.fromhex(signature_hex)
            data_bytes = hash_to_verify.strip().encode("utf-8")

            public_key.verify(
                signature_bytes,
                data_bytes,
                ec.ECDSA(hashes.SHA256()),
            )
            return True
        except (InvalidSignature, ValueError, Exception):
            return False
