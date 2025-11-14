import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      <div className="home-card">
        <h1 className="home-title">🔐 Password Manager</h1>
        <p className="home-subtitle">Multi-Factor Authentication System</p>
        
        <div className="home-buttons">
          <button 
            className="btn btn-primary"
            onClick={() => navigate('/register')}
          >
            Register
          </button>
          
          <button 
            className="btn btn-secondary"
            onClick={() => navigate('/login')}
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default Home;




