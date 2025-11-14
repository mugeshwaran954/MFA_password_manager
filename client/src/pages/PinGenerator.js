import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authAPI } from '../services/api';
import './PinGenerator.css';

function PinGenerator() {
  const navigate = useNavigate();
  const location = useLocation();
  const userId = location.state?.userId;

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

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

    if (!userId) {
      setError('User ID not found. Please register again.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await authAPI.savePin(userId, pin);

      if (response.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/');
        }, 2000);
      } else {
        setError(response.message || 'Failed to save PIN');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to save PIN. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pin-generator-container">
      <div className="pin-generator-card">
        <h2 className="pin-generator-title">Generate Your PIN</h2>
        <p className="pin-generator-subtitle">Enter a 5-digit PIN and remember it for future use</p>
        
        {success ? (
          <div className="success-message">
            <div className="success-icon">✓</div>
            <p>PIN created successfully!</p>
            <p className="success-subtext">
              Your PIN has been saved. Redirecting to home page...
            </p>
          </div>
        ) : (
          <>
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
              {loading ? 'Saving...' : 'Save PIN'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default PinGenerator;


