import React, { useState } from 'react';
import { ShieldCheck, Lock, User, AlertCircle } from 'lucide-react';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulated authentic credentials
    setTimeout(() => {
      if (username.trim().toLowerCase() === 'admin' && password === 'admin123') {
        onLogin(true);
      } else {
        setError('Invalid username or security access code.');
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="login-screen">
      <div className="login-bg-glow"></div>
      <div className="login-bg-glow crimson"></div>

      <div className="login-card">
        <div className="login-logo">
          <ShieldCheck size={36} color="hsl(var(--color-accent))" />
          <span>FuelVantage</span>
        </div>

        <h2 style={{ fontSize: '1.4rem', fontWeight: 600, marginBottom: '0.5rem' }}>
          Fleet Command Portal
        </h2>
        <p style={{ color: 'hsl(var(--text-secondary))', fontSize: '0.85rem', marginBottom: '2rem' }}>
          Enter credentials to authorize telemetry systems access.
        </p>

        {error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              backgroundColor: 'hsla(var(--color-crimson), 0.1)',
              border: '1px solid hsla(var(--color-crimson), 0.3)',
              color: 'hsl(var(--color-crimson))',
              padding: '0.75rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              textAlign: 'left',
              marginBottom: '1.5rem',
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ textAlign: 'left' }}>
            <label>Controller Username</label>
            <div style={{ position: 'relative' }}>
              <User
                size={18}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '13px',
                  color: 'hsl(var(--text-muted))',
                }}
              />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: '2.5rem', width: '100%' }}
                placeholder="e.g. admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ textAlign: 'left', marginBottom: '2rem' }}>
            <label>Security Access Code</label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={18}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '13px',
                  color: 'hsl(var(--text-muted))',
                }}
              />
              <input
                type="password"
                className="form-input"
                style={{ paddingLeft: '2.5rem', width: '100%' }}
                placeholder="e.g. admin123"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-submit"
            style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
            disabled={isLoading}
          >
            {isLoading ? 'Decrypting credentials...' : 'Unlock Systems'}
          </button>
        </form>

        <div style={{ marginTop: '2rem', fontSize: '0.75rem', color: 'hsl(var(--text-muted))' }}>
          Authorized personnel only. Sessions are encrypted and logged.
        </div>
      </div>
    </div>
  );
}
