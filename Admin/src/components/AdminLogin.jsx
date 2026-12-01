import React, { useState } from 'react';

export default function AdminLogin({ apiBase, onLoginSuccess }) {
  const [loginForm, setLoginForm] = useState({ username: 'radia', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await fetch(`${apiBase}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('sg_admin_token', data.token);
        onLoginSuccess(data.token);
      } else {
        setLoginError(data.message || 'Invalid credentials');
      }
    } catch {
      setLoginError('Cannot connect to server on port 5000. Please run "node server.js".');
    }
  };

  return (
    <div className="sg-admin-login-wrap">
      <form className="sg-admin-login-card" onSubmit={handleLogin}>
        <div className="sg-admin-login-header">
          <h2>ShareeGhor</h2>
          <span>Admin Portal</span>
        </div>

        <div className="sg-admin-login-body">
          {loginError && <div className="sg-alert-danger">⚠ {loginError}</div>}

          <label>Username</label>
          <input
            type="text"
            placeholder="Enter your username"
            value={loginForm.username}
            onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
            required
          />

          <label>Password</label>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              style={{ width: '100%', paddingRight: '58px' }}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-60%)',
                background: 'none',
                border: 'none',
                color: '#4e0c18',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <button type="submit" className="sg-btn-primary full">
            Login to Dashboard →
          </button>
          <p className="sg-login-hint">Authorized ShareeGhor Personnel Only</p>
        </div>
      </form>
    </div>
  );
}