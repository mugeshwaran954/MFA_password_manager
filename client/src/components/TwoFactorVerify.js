import React, { useState, useEffect } from 'react';
import { totpAPI } from '../services/api';
import './TwoFactorVerify.css';

function TwoFactorVerify({ userId, email, onSuccess, onCancel }) {
  const [step, setStep] = useState(1); // 1: QR Code, 2: OTP Input
  const [qrCode, setQrCode] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    generateQRCode();
  }, []);

  const generateQRCode = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await totpAPI.generateQR(userId, email);
      if (response.success) {
        setQrCode(response.qrCode);
        setStep(1);
        // Auto-advance to OTP step after 3 seconds (giving user time to scan)
        setTimeout(() => {
          setStep(2);
        }, 3000);
      } else {
        setError(response.message || 'Failed to generate QR code');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate QR code');
    } finally {
      setLoading(false);
    }
  };

  const handleOTPSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!otp || otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    try {
      setLoading(true);
      const response = await totpAPI.verifyTOTP(userId, otp);
      if (response.success) {
        onSuccess();
      } else {
        setError(response.message || 'Invalid OTP');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to verify OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="two-factor-verify-container">
      <div className="two-factor-verify-card">
        <h2 className="two-factor-verify-title">Two-Factor Authentication</h2>
        <p className="two-factor-verify-subtitle">
          Complete 2FA verification to view password
        </p>

        {step === 1 && (
          <div className="qr-step">
            <h3>Step 1: Scan QR Code</h3>
            <p className="instruction-text">
              Open Google Authenticator (or any TOTP app) and scan this QR code. You'll be automatically redirected to enter the code in 3 seconds.
            </p>
            {loading ? (
              <div className="loading">Generating QR code...</div>
            ) : qrCode ? (
              <div className="qr-code-container">
                <img src={qrCode} alt="QR Code" className="qr-code-image" />
              </div>
            ) : (
              <div className="error-message">
                {error || 'Failed to generate QR code'}
              </div>
            )}
            <div className="button-group">
              <button
                className="btn btn-primary"
                onClick={() => setStep(2)}
                disabled={!qrCode || loading}
              >
                Continue to OTP Entry
              </button>
              <button className="btn btn-secondary" onClick={onCancel}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="otp-step">
            <h3>Step 2: Enter OTP</h3>
            <p className="instruction-text">
              Enter the 6-digit code from your authenticator app:
            </p>
            {error && <div className="error-message">{error}</div>}
            <form onSubmit={handleOTPSubmit}>
              <div className="otp-input-container">
                <input
                  type="text"
                  className="otp-input"
                  value={otp}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setOtp(value);
                    setError('');
                  }}
                  placeholder="000000"
                  maxLength="6"
                  required
                  autoFocus
                />
              </div>
              <div className="button-group">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={otp.length !== 6 || loading}
                >
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setStep(1);
                    setOtp('');
                    setError('');
                  }}
                >
                  Back
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={onCancel}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default TwoFactorVerify;

