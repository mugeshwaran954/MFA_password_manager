const express = require('express');
const router = express.Router();
const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const { getDb } = require('../config/database');

// Generate TOTP secret and QR code for user
router.post('/generate', (req, res) => {
  try {
    const { userId, email } = req.body;

    if (!userId || !email) {
      return res.status(400).json({ 
        success: false, 
        message: 'User ID and email are required' 
      });
    }

    const db = getDb();

    // Check if user already has a TOTP secret
    db.get(
      'SELECT * FROM user_totp WHERE user_id = ?',
      [userId],
      async (err, existingTOTP) => {
        if (err) {
          return res.status(500).json({ 
            success: false, 
            message: 'Database error' 
          });
        }

        let secret;
        let secretBase32;
        
        if (existingTOTP) {
          // Use existing secret (already stored as base32 string, ensure uppercase)
          secretBase32 = String(existingTOTP.secret).trim().toUpperCase();
        } else {
          // Generate new secret
          secret = speakeasy.generateSecret({
            name: `Password Manager (${email})`,
            issuer: 'Password Manager'
          });
          
          secretBase32 = secret.base32.toUpperCase();

          // Save secret to database (store as uppercase)
          db.run(
            'INSERT INTO user_totp (user_id, secret) VALUES (?, ?)',
            [userId, secretBase32],
            (err) => {
              if (err) {
                console.error('Error saving TOTP secret:', err);
                return res.status(500).json({ 
                  success: false, 
                  message: 'Database error' 
                });
              }
            }
          );
        }

        // Generate QR code using the base32 secret
        const otpauthUrl = speakeasy.otpauthURL({
          secret: secretBase32,
          label: email,
          issuer: 'Password Manager',
          encoding: 'base32'
        });

        QRCode.toDataURL(otpauthUrl, (err, qrCodeDataUrl) => {
          if (err) {
            console.error('Error generating QR code:', err);
            return res.status(500).json({ 
              success: false, 
              message: 'Error generating QR code' 
            });
          }

          res.json({ 
            success: true, 
            qrCode: qrCodeDataUrl,
            secret: secretBase32,
            manualEntryKey: secretBase32
          });
        });
      }
    );
  } catch (error) {
    console.error('Generate TOTP error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Verify TOTP token
router.post('/verify', (req, res) => {
  try {
    const { userId, token } = req.body;

    if (!userId || !token) {
      return res.status(400).json({ 
        success: false, 
        message: 'User ID and token are required' 
      });
    }

    const db = getDb();

    // Get user's TOTP secret
    db.get(
      'SELECT secret FROM user_totp WHERE user_id = ?',
      [userId],
      (err, totpRecord) => {
        if (err) {
          return res.status(500).json({ 
            success: false, 
            message: 'Database error' 
          });
        }

        if (!totpRecord || !totpRecord.secret) {
          return res.status(404).json({ 
            success: false, 
            message: 'TOTP not set up. Please generate QR code first.' 
          });
        }

        // Verify token - ensure token is a string and trim whitespace
        const tokenString = String(token).trim().replace(/\s/g, '');
        
        // Validate token format (must be 6 digits)
        if (!/^\d{6}$/.test(tokenString)) {
          return res.status(400).json({ 
            success: false, 
            message: 'Token must be exactly 6 digits' 
          });
        }

        // Ensure secret is a valid base32 string (trim and uppercase)
        const secret = String(totpRecord.secret).trim().toUpperCase();
        
        // Generate current token for debugging
        let currentToken;
        try {
          currentToken = speakeasy.totp({
            secret: secret,
            encoding: 'base32'
          });
        } catch (secretError) {
          console.error('Error generating TOTP token:', secretError);
          return res.status(500).json({ 
            success: false, 
            message: 'Error with TOTP secret. Please regenerate QR code.' 
          });
        }

        // Verify token using speakeasy verify with wider window
        let verified = false;
        try {
          verified = speakeasy.totp.verify({
            secret: secret,
            encoding: 'base32',
            token: tokenString,
            window: 3 // Allow 3 time steps (90 seconds) before/after for better tolerance
          });
        } catch (verifyError) {
          console.error('Error verifying TOTP:', verifyError);
        }

        if (verified) {
          console.log('TOTP verification successful:', {
            userId,
            token: tokenString
          });
          res.json({ 
            success: true, 
            message: 'TOTP verification successful!' 
          });
        } else {
          // Log for debugging
          console.log('TOTP verification failed:', {
            userId,
            providedToken: tokenString,
            currentToken: currentToken,
            secretLength: secret ? secret.length : 0,
            secretPreview: secret ? secret.substring(0, 10) + '...' : 'none',
            note: 'Make sure your device time is synchronized and you entered the code within 30 seconds'
          });
          
          res.status(401).json({ 
            success: false, 
            message: 'Invalid TOTP token. Please make sure: 1) Your device time is synchronized, 2) You entered the code within 30 seconds, 3) You scanned the correct QR code.' 
          });
        }
      }
    );
  } catch (error) {
    console.error('Verify TOTP error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

// Test endpoint to get current TOTP for debugging (remove in production)
router.get('/test/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const db = getDb();

    db.get(
      'SELECT secret FROM user_totp WHERE user_id = ?',
      [userId],
      (err, totpRecord) => {
        if (err || !totpRecord) {
          return res.status(404).json({ 
            success: false, 
            message: 'TOTP not found' 
          });
        }

        // Generate current TOTP for testing
        const currentToken = speakeasy.totp({
          secret: totpRecord.secret,
          encoding: 'base32'
        });

        res.json({ 
          success: true, 
          currentToken,
          secretLength: totpRecord.secret.length,
          secretPreview: totpRecord.secret.substring(0, 10) + '...'
        });
      }
    );
  } catch (error) {
    console.error('Test TOTP error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error' 
    });
  }
});

module.exports = router;

