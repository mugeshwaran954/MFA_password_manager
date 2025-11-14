import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import MasterKeyAuth from './pages/MasterKeyAuth';
import SecondFactorAuth from './pages/SecondFactorAuth';
import ThirdFactorAuth from './pages/ThirdFactorAuth';
import PinGenerator from './pages/PinGenerator';
import Dashboard from './pages/Dashboard';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/master-key-auth" element={<MasterKeyAuth />} />
          <Route path="/second-factor-auth" element={<SecondFactorAuth />} />
          <Route path="/third-factor-auth" element={<ThirdFactorAuth />} />
          <Route path="/pin-generator" element={<PinGenerator />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;



