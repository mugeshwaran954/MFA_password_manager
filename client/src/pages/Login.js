import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setEmail(e.target.value);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email) {
      setError('Email is required');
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
      const response = await authAPI.generateMasterKey(email);

      if (response.success) {
        // Navigate to master key authentication page with email
        navigate('/master-key-auth', { state: { email } });
      } else {
        setError(response.message || 'Failed to generate master key');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to generate master key. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">First Layer Authentication</h2>
        <p className="login-subtitle">Generate Master Key</p>
        
        {success ? (
          <div className="success-message">
            <div className="success-icon">✓</div>
            <p>Master key sent successfully!</p>
            <p className="success-subtext">
              Check your email for the master key credentials (username and password).
            </p>
            <button
              className="btn btn-back"
              onClick={() => navigate('/master-key-auth', { state: { email } })}
            >
              Continue to Authentication
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="login-form">
            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={handleChange}
                placeholder="Enter your registered email"
                required
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-submit"
              disabled={loading}
            >
              {loading ? 'Generating...' : 'Generate Master Key'}
            </button>

            <button
              type="button"
              className="btn btn-back"
              onClick={() => navigate('/')}
            >
              Back to Home
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default Login;



