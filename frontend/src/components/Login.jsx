import React, { useState } from 'react';
import './Login.css';

const Login = ({ onLogin }) => {
  const [regId, setRegId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!regId.trim() || !password.trim()) {
      setError('Please fill in everything bestie 🙄');
      return;
    }
    // Simple mock login
    onLogin(regId);
  };

  return (
    <div className="login-container">
      <div className="login-card glass-panel animate-pop-in">
        <h1>Welcome Back ✨</h1>
        <p className="login-subtitle">Ready to start your study era? 📚😤</p>
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <label>Registration ID</label>
            <input 
              type="text" 
              placeholder="e.g. 12345678" 
              value={regId}
              onChange={(e) => setRegId(e.target.value)}
              className="login-input"
            />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="login-input"
            />
          </div>
          
          {error && <p className="error-text">{error}</p>}
          
          <button type="submit" className="btn btn-primary w-full login-btn">
            Let's Go! 🚀
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
