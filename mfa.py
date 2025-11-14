"""
Multi-Factor Authentication module
Implements TOTP (Time-based One-Time Password) for MFA
"""
import pyotp
import qrcode
from io import BytesIO
import base64
import secrets


class MFAManager:
    """Manages Multi-Factor Authentication using TOTP"""
    
    @staticmethod
    def generate_secret() -> str:
        """
        Generate a new TOTP secret key
        
        Returns:
            Base32 encoded secret key
        """
        return pyotp.random_base32()
    
    @staticmethod
    def generate_totp_uri(secret: str, username: str, issuer: str = "Password Manager") -> str:
        """
        Generate TOTP URI for QR code generation
        
        Args:
            secret: TOTP secret key
            username: Username for the account
            issuer: Service name
            
        Returns:
            TOTP URI string
        """
        totp = pyotp.TOTP(secret)
        return totp.provisioning_uri(
            name=username,
            issuer_name=issuer
        )
    
    @staticmethod
    def generate_qr_code(uri: str) -> BytesIO:
        """
        Generate QR code image from TOTP URI
        
        Args:
            uri: TOTP URI string
            
        Returns:
            BytesIO object containing QR code image
        """
        qr = qrcode.QRCode(version=1, box_size=10, border=5)
        qr.add_data(uri)
        qr.make(fit=True)
        
        img = qr.make_image(fill_color="black", back_color="white")
        img_bytes = BytesIO()
        img.save(img_bytes, format='PNG')
        img_bytes.seek(0)
        return img_bytes
    
    @staticmethod
    def verify_totp(secret: str, token: str) -> bool:
        """
        Verify TOTP token
        
        Args:
            secret: TOTP secret key
            token: Token to verify
            
        Returns:
            True if token is valid, False otherwise
        """
        totp = pyotp.TOTP(secret)
        return totp.verify(token, valid_window=1)
    
    @staticmethod
    def get_current_totp(secret: str) -> str:
        """
        Get current TOTP token for a secret
        
        Args:
            secret: TOTP secret key
            
        Returns:
            Current 6-digit TOTP token
        """
        totp = pyotp.TOTP(secret)
        return totp.now()
    
    @staticmethod
    def generate_backup_codes(count: int = 10) -> list:
        """
        Generate backup codes for account recovery
        
        Args:
            count: Number of backup codes to generate
            
        Returns:
            List of backup codes
        """
        codes = []
        for _ in range(count):
            # Generate 8-digit backup code
            code = ''.join([str(secrets.randbelow(10)) for _ in range(8)])
            codes.append(code)
        return codes




