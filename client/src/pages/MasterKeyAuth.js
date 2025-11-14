import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authAPI, passwordAPI } from '../services/api';
import TwoFactorVerify from '../components/TwoFactorVerify';
import './MasterKeyAuth.css';

function MasterKeyAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  const emailFromState = location.state?.email || '';
  
  const [email, setEmail] = useState(emailFromState);
  const [masterUsername, setMasterUsername] = useState('');
  const [masterPassword, setMasterPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [passwords, setPasswords] = useState([]);
  const [show2FA, setShow2FA] = useState(false);
  const [selectedPasswordId, setSelectedPasswordId] = useState(null);
  const [passwordDetails, setPasswordDetails] = useState(null);

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    setError('');
  };

  const handleUsernameChange = (e) => {
    setMasterUsername(e.target.value);
    setError('');
  };

  const handlePasswordChange = (e) => {
    setMasterPassword(e.target.value);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !masterUsername || !masterPassword) {
      setError('All fields are required');
      setLoading(false);
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      setLoading(false);
      return;
    }

    try {
      const response = await authAPI.verifyMasterKey(email, masterUsername, masterPassword);

      if (response.success) {
        // Store user info and load passwords
        setUserInfo({
          userId: response.userId,
          email: response.email,
          username: response.username
        });
        if (response.userId) {
          loadPasswords(response.userId);
        }
      } else {
        setError(response.message || 'Invalid master key credentials');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to verify master key. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const loadPasswords = async (userId) => {
    try {
      const response = await passwordAPI.getPasswords(userId);
      if (response.success) {
        setPasswords(response.passwords);
      }
    } catch (err) {
      console.error('Error loading passwords:', err);
    }
  };

  const handleViewPassword = (passwordId) => {
    setSelectedPasswordId(passwordId);
    setShow2FA(true);
  };

  const handle2FASuccess = async () => {
    try {
      const response = await passwordAPI.getPasswordDetails(
        selectedPasswordId,
        false,
        userInfo?.email
      );
      if (response.success) {
        if (response.sentViaEmail) {
          alert('Password details sent to your email (password too large to display)');
        } else {
          setPasswordDetails(response.password);
        }
        setShow2FA(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load password details');
      setShow2FA(false);
    }
  };

  const handleContinueToSecondFactor = () => {
    navigate('/second-factor-auth', { state: { username: userInfo?.username } });
  };

  const handleClosePasswordDetails = () => {
    setPasswordDetails(null);
    setSelectedPasswordId(null);
  };

  if (show2FA && userInfo) {
    return (
      <TwoFactorVerify
        userId={userInfo.userId}
        email={userInfo.email}
        onSuccess={handle2FASuccess}
        onCancel={() => {
          setShow2FA(false);
          setSelectedPasswordId(null);
        }}
      />
    );
  }

  if (userInfo) {
    return (
      <div className="master-key-auth-container">
        <div className="master-key-auth-card">
          <h2 className="master-key-auth-title">Master Key Authentication Successful!</h2>
          <p className="master-key-auth-subtitle">You can view your passwords or continue to second factor authentication</p>
          
          {passwords.length > 0 && (
            <div className="passwords-preview">
              <h3>Your Passwords</h3>
              <div className="passwords-list-small">
                {passwords.map((password) => (
                  <div key={password.id} className="password-item-small">
                    <span>{password.title}</span>
                    <button
                      className="btn-view-small"
                      onClick={() => handleViewPassword(password.id)}
                    >
                      View
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {passwordDetails && (
            <div className="password-details-modal">
              <div className="modal-content">
                <button
                  className="modal-close"
                  onClick={handleClosePasswordDetails}
                >
                  ✕
                </button>
                <h3>{passwordDetails.title}</h3>
                {passwordDetails.username && (
                  <div className="detail-item">
                    <strong>Username:</strong> {passwordDetails.username}
                  </div>
                )}
                <div className="detail-item">
                  <strong>Password:</strong>{' '}
                  <span className="password-value">
                    {passwordDetails.password.length > 100
                      ? 'Password too large - sent to email'
                      : passwordDetails.password}
                  </span>
                </div>
                {passwordDetails.comment && (
                  <div className="detail-item">
                    <strong>Comment:</strong> {passwordDetails.comment}
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="button-group">
            <button
              className="btn btn-submit"
              onClick={handleContinueToSecondFactor}
            >
              Continue to Second Factor Authentication
            </button>
            <button
              className="btn btn-back"
              onClick={() => navigate('/login')}
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="master-key-auth-container">
      <div className="master-key-auth-card">
        <h2 className="master-key-auth-title">Master Key Authentication</h2>
        <p className="master-key-auth-subtitle">Enter the credentials sent to your email</p>
        
        <form onSubmit={handleSubmit} className="master-key-auth-form">
            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={handleEmailChange}
                placeholder="Enter your registered email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="masterUsername">Master Username</label>
              <input
                type="text"
                id="masterUsername"
                name="masterUsername"
                value={masterUsername}
                onChange={handleUsernameChange}
                placeholder="Enter master username from email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="masterPassword">Master Password</label>
              <input
                type="password"
                id="masterPassword"
                name="masterPassword"
                value={masterPassword}
                onChange={handlePasswordChange}
                placeholder="Enter master password from email"
                required
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-submit"
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Verify Master Key'}
            </button>

            <button
              type="button"
              className="btn btn-back"
              onClick={() => navigate('/login')}
            >
              Back to Login
            </button>
          </form>
      </div>
    </div>
  );
}

export default MasterKeyAuth;

