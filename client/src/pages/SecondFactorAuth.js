import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import './SecondFactorAuth.css';

function SecondFactorAuth() {
  const navigate = useNavigate();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUsernameChange = (e) => {
    setUsername(e.target.value);
    setError('');
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!username || !password) {
      setError('Username and password are required');
      setLoading(false);
      return;
    }

    try {
      const response = await authAPI.verifyCredentials(username, password);

      if (response.success) {
        // Navigate to third factor authentication page with username
        navigate('/third-factor-auth', { state: { username } });
      } else {
        setError(response.message || 'Invalid username or password');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to verify credentials. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="second-factor-auth-container">
      <div className="second-factor-auth-card">
        <h2 className="second-factor-auth-title">Second Factor Authentication</h2>
        <p className="second-factor-auth-subtitle">Enter your registration credentials</p>
        
        <form onSubmit={handleSubmit} className="second-factor-auth-form">
            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                name="username"
                value={username}
                onChange={handleUsernameChange}
                placeholder="Enter your username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                value={password}
                onChange={handlePasswordChange}
                placeholder="Enter your password"
                required
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-submit"
              disabled={loading}
            >
              {loading ? 'Verifying...' : 'Verify Credentials'}
            </button>

            <button
              type="button"
              className="btn btn-back"
              onClick={() => navigate('/')}
            >
              Back to Home
            </button>
          </form>
      </div>
    </div>
  );
}

export default SecondFactorAuth;

