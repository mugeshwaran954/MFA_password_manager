import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { passwordAPI } from '../services/api';
import TwoFactorVerify from '../components/TwoFactorVerify';
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const userInfo = location.state || {};

  const [passwords, setPasswords] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [show2FA, setShow2FA] = useState(false);
  const [selectedPasswordId, setSelectedPasswordId] = useState(null);
  const [passwordDetails, setPasswordDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    username: '',
    password: '',
    comment: '',
  });

  useEffect(() => {
    if (userInfo.userId) {
      loadPasswords();
    }
  }, [userInfo.userId]);

  const loadPasswords = async () => {
    try {
      setLoading(true);
      const response = await passwordAPI.getPasswords(userInfo.userId);
      if (response.success) {
        setPasswords(response.passwords);
      }
    } catch (err) {
      console.error('Error loading passwords:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title || !formData.password) {
      setError('Title and password are required');
      return;
    }

    try {
      setLoading(true);
      const response = await passwordAPI.addPassword(
        userInfo.userId,
        formData.title,
        formData.username,
        formData.password,
        formData.comment
      );

      if (response.success) {
        setFormData({ title: '', username: '', password: '', comment: '' });
        setShowAddForm(false);
        loadPasswords();
      } else {
        setError(response.message || 'Failed to add password');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add password');
    } finally {
      setLoading(false);
    }
  };

  const handleViewPassword = (passwordId) => {
    setSelectedPasswordId(passwordId);
    setShow2FA(true);
  };

  const handle2FASuccess = async () => {
    try {
      const response = await passwordAPI.getPasswordDetails(selectedPasswordId);
      if (response.success) {
        setPasswordDetails(response.password);
        setShow2FA(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load password details');
      setShow2FA(false);
    }
  };

  const handleClosePasswordDetails = () => {
    setPasswordDetails(null);
    setSelectedPasswordId(null);
  };

  const handleLogout = () => {
    navigate('/');
  };

  if (show2FA) {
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

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1 className="dashboard-title">🔐 Password Manager</h1>
        <button className="btn-logout" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="dashboard-content">
        <div className="welcome-card">
          <h2>Welcome, {userInfo.username || 'User'}!</h2>
          <p className="welcome-text">
            Manage your passwords securely with multi-factor authentication.
          </p>
        </div>

        <div className="passwords-section">
          <div className="section-header">
            <h2>Your Passwords</h2>
            <button
              className="btn-add-password"
              onClick={() => setShowAddForm(!showAddForm)}
            >
              {showAddForm ? '✕ Cancel' : '+ Add Password'}
            </button>
          </div>

          {showAddForm && (
            <div className="add-password-form">
              <h3>Add New Password</h3>
              {error && <div className="error-message">{error}</div>}
              <form onSubmit={handleAddPassword}>
                <div className="form-group">
                  <label>Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="e.g., Gmail Account"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                    placeholder="Username or email"
                  />
                </div>
                <div className="form-group">
                  <label>Password *</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    placeholder="Enter password"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Comment</label>
                  <textarea
                    value={formData.comment}
                    onChange={(e) =>
                      setFormData({ ...formData, comment: e.target.value })
                    }
                    placeholder="Additional notes (optional)"
                    rows="3"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-submit"
                  disabled={loading}
                >
                  {loading ? 'Adding...' : 'Add Password'}
                </button>
              </form>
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
                  <span className="password-value">{passwordDetails.password}</span>
                </div>
                {passwordDetails.comment && (
                  <div className="detail-item">
                    <strong>Comment:</strong> {passwordDetails.comment}
                  </div>
                )}
              </div>
            </div>
          )}

          {loading && !showAddForm ? (
            <div className="loading">Loading passwords...</div>
          ) : passwords.length === 0 ? (
            <div className="no-passwords">
              <p>No passwords saved yet. Click "+ Add Password" to get started.</p>
            </div>
          ) : (
            <div className="passwords-list">
              {passwords.map((password) => (
                <div key={password.id} className="password-item">
                  <div className="password-item-content">
                    <h4>{password.title}</h4>
                    <p className="password-date">
                      Created: {new Date(password.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    className="btn-view"
                    onClick={() => handleViewPassword(password.id)}
                  >
                    View Password
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
