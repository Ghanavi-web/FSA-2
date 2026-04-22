import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:5000';

const AdminLoginPage = ({ onLogin }) => {
  const [mode, setMode]         = useState('login'); // 'login' | 'create'
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm]   = useState('');
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [loading, setLoading]   = useState(false);
  const navigate = useNavigate();

  const reset = () => { setName(''); setEmail(''); setPassword(''); setConfirm(''); setError(''); setSuccess(''); };

  const switchMode = (m) => { reset(); setMode(m); };

  // ── Login ──────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res  = await fetch(`${API}/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed.');
      if (!data.user?.isAdmin) throw new Error('Access denied. This account does not have faculty privileges.');
      onLogin(data.user, data.token);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ── Create Admin ───────────────────────────────────────
  const handleCreate = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    if (password.length < 6)  { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      const res  = await fetch(`${API}/admin/setup`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create faculty.');
      onLogin(data.user, data.token);
      navigate('/admin');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  /* ── Styles ── */
  const tabBtn = (active) => ({
    flex: 1, padding: '0.6rem 1rem', border: 'none', cursor: 'pointer',
    fontFamily: 'inherit', fontWeight: 600, fontSize: '0.9rem',
    borderRadius: '8px', transition: 'all 0.2s',
    background: active ? 'var(--primary)' : 'transparent',
    color:      active ? '#fff'           : 'var(--text-muted)',
  });

  return (
    <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{
        width: '100%', maxWidth: '440px',
        background: 'var(--card-bg)', border: '1px solid var(--card-border)',
        borderRadius: '20px', padding: '2.5rem',
        boxShadow: '0 8px 40px rgba(0,0,0,0.35)',
      }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '14px',
            background: 'linear-gradient(135deg,rgba(139,92,246,0.25),rgba(245,158,11,0.15))',
            border: '1px solid rgba(139,92,246,0.4)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.6rem', marginBottom: '0.75rem',
          }}>⚙️</div>
          <h2 style={{ margin: 0, fontSize: '1.6rem' }}>
            <span className="gradient-text">Faculty</span> Portal
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.3rem' }}>
            Restricted access — faculty members only
          </p>
        </div>

        {/* Tab Switch */}
        <div style={{
          display: 'flex', gap: '0.4rem', marginBottom: '1.75rem',
          background: 'rgba(255,255,255,0.04)', padding: '0.4rem',
          borderRadius: '10px', border: '1px solid var(--card-border)',
        }}>
          <button style={tabBtn(mode === 'login')}  onClick={() => switchMode('login')}>Login</button>
          <button style={tabBtn(mode === 'create')} onClick={() => switchMode('create')}>Create Faculty</button>
        </div>

        {/* Alerts */}
        {error   && <div className="global-error" style={{ padding: '0.75rem 1rem', marginBottom: '1.25rem', borderRadius: '10px' }}>🚫 {error}</div>}
        {success && <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: 'var(--success)', padding: '0.75rem 1rem', borderRadius: '10px', marginBottom: '1.25rem' }}>✅ {success}</div>}

        {/* ── LOGIN FORM ── */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="booking-form">
            <div className="form-group">
              <label>Faculty Email</label>
              <input id="admin-email" type="email" className="form-control" placeholder="faculty@example.com"
                value={email} onChange={e => setEmail(e.target.value)} required autoComplete="username" />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input id="admin-password" type="password" className="form-control" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" />
            </div>
            <button id="admin-login-btn" type="submit" className="btn" disabled={loading}
              style={{ marginTop: '0.75rem', width: '100%' }}>
              {loading ? 'Authenticating...' : '🔐 Login as Faculty'}
            </button>
          </form>
        )}

        {/* ── CREATE ADMIN FORM ── */}
        {mode === 'create' && (
          <form onSubmit={handleCreate} className="booking-form">
            <div className="form-group">
              <label>Full Name</label>
              <input id="admin-create-name" type="text" className="form-control" placeholder="e.g. John Doe"
                value={name} onChange={e => setName(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input id="admin-create-email" type="email" className="form-control" placeholder="faculty@example.com"
                value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Password <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.8rem' }}>(min 6 chars)</span></label>
              <input id="admin-create-password" type="password" className="form-control" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Confirm Password</label>
              <input id="admin-create-confirm" type="password" className="form-control" placeholder="••••••••"
                value={confirm} onChange={e => setConfirm(e.target.value)} required />
            </div>
            <button id="admin-create-btn" type="submit" className="btn" disabled={loading}
              style={{ marginTop: '0.75rem', width: '100%', background: 'linear-gradient(135deg,#7c3aed,#f59e0b)' }}>
              {loading ? 'Creating...' : '✨ Create Faculty Account'}
            </button>
          </form>
        )}

        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Not faculty?{' '}
          <a href="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Student login →</a>
        </p>
      </div>
    </div>
  );
};

export default AdminLoginPage;
