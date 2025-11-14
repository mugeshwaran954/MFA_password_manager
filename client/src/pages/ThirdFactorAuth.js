import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authAPI } from '../services/api';
import './ThirdFactorAuth.css';

function ThirdFactorAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  const usernameFromState = location.state?.username || '';

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNumberClick = (number) => {
    if (pin.length < 5) {
      setPin(pin + number);
      setError('');
    }
  };

  const handleClear = () => {
    setPin('');
    setError('');
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
    setError('');
  };

  const handleSubmit = async () => {
    if (pin.length !== 5) {
      setError('Please enter a 5-digit PIN');
      return;
    }

    if (!usernameFromState) {
      setError('Username not found. Please start from login.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await authAPI.verifyPin(usernameFromState, pin);

      if (response.success) {
        // Navigate to dashboard with user info
        navigate('/dashboard', { 
          state: { 
            userId: response.userId,
            email: response.email,
            username: response.username
          } 
        });
      } else {
        setError(response.message || 'Invalid PIN');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to verify PIN. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="third-factor-auth-container">
      <div className="third-factor-auth-card">
        <h2 className="third-factor-auth-title">Third Factor Authentication</h2>
        <p className="third-factor-auth-subtitle">Enter your 5-digit PIN</p>
        
        <div className="pin-display-container">
          <div className="pin-display">
            {[0, 1, 2, 3, 4].map((index) => (
              <div 
                key={index} 
                className={`pin-digit ${pin[index] ? 'filled' : ''}`}
              >
                {pin[index] ? '•' : ''}
              </div>
            ))}
          </div>
          <div className="pin-length-indicator">
            {pin.length}/5
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="keypad-container">
          <div className="keypad-row">
            <button 
              className="keypad-button" 
              onClick={() => handleNumberClick('1')}
              disabled={pin.length >= 5 || loading}
            >
              1
            </button>
            <button 
              className="keypad-button" 
              onClick={() => handleNumberClick('2')}
              disabled={pin.length >= 5 || loading}
            >
              2
            </button>
            <button 
              className="keypad-button" 
              onClick={() => handleNumberClick('3')}
              disabled={pin.length >= 5 || loading}
            >
              3
            </button>
          </div>
          <div className="keypad-row">
            <button 
              className="keypad-button" 
              onClick={() => handleNumberClick('4')}
              disabled={pin.length >= 5 || loading}
            >
              4
            </button>
            <button 
              className="keypad-button" 
              onClick={() => handleNumberClick('5')}
              disabled={pin.length >= 5 || loading}
            >
              5
            </button>
            <button 
              className="keypad-button" 
              onClick={() => handleNumberClick('6')}
              disabled={pin.length >= 5 || loading}
            >
              6
            </button>
          </div>
          <div className="keypad-row">
            <button 
              className="keypad-button" 
              onClick={() => handleNumberClick('7')}
              disabled={pin.length >= 5 || loading}
            >
              7
            </button>
            <button 
              className="keypad-button" 
              onClick={() => handleNumberClick('8')}
              disabled={pin.length >= 5 || loading}
            >
              8
            </button>
            <button 
              className="keypad-button" 
              onClick={() => handleNumberClick('9')}
              disabled={pin.length >= 5 || loading}
            >
              9
            </button>
          </div>
          <div className="keypad-row">
            <button 
              className="keypad-button keypad-button-clear" 
              onClick={handleClear}
              disabled={loading}
            >
              Clear
            </button>
            <button 
              className="keypad-button" 
              onClick={() => handleNumberClick('0')}
              disabled={pin.length >= 5 || loading}
            >
              0
            </button>
            <button 
              className="keypad-button keypad-button-backspace" 
              onClick={handleBackspace}
              disabled={pin.length === 0 || loading}
            >
              ⌫
            </button>
          </div>
        </div>

        <button 
          className="btn btn-submit"
          onClick={handleSubmit}
          disabled={pin.length !== 5 || loading}
        >
          {loading ? 'Verifying...' : 'Verify PIN'}
        </button>

        <button
          type="button"
          className="btn btn-back"
          onClick={() => navigate('/')}
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}

export default ThirdFactorAuth;


