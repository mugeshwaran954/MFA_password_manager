"""
Encryption module for secure password storage
Uses Fernet symmetric encryption for password protection
"""
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.backends import default_backend
import base64
import os


class EncryptionManager:
    """Manages encryption and decryption of sensitive data"""
    
    def __init__(self, master_password: str, salt: bytes = None):
        """
        Initialize encryption manager with master password
        
        Args:
            master_password: User's master password
            salt: Optional salt for key derivation (generated if not provided)
        """
        if salt is None:
            self.salt = os.urandom(16)
        else:
            self.salt = salt
        
        # Derive key from master password using PBKDF2
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,
            salt=self.salt,
            iterations=100000,
            backend=default_backend()
        )
        key = base64.urlsafe_b64encode(kdf.derive(master_password.encode()))
        self.cipher = Fernet(key)
    
    def encrypt(self, plaintext: str) -> str:
        """
        Encrypt plaintext data
        
        Args:
            plaintext: Data to encrypt
            
        Returns:
            Encrypted string (base64 encoded)
        """
        return self.cipher.encrypt(plaintext.encode()).decode()
    
    def decrypt(self, ciphertext: str) -> str:
        """
        Decrypt encrypted data
        
        Args:
            ciphertext: Encrypted string to decrypt
            
        Returns:
            Decrypted plaintext
        """
        return self.cipher.decrypt(ciphertext.encode()).decode()
    
    def get_salt(self) -> bytes:
        """Get the salt used for key derivation"""
        return self.salt




