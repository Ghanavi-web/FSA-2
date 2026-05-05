import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import HomePage from './pages/HomePage';
import IndexPage from './pages/IndexPage';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';
import AdminLoginPage from './pages/AdminLoginPage';
import QRScannerPage from './pages/QRScannerPage';
import Chatbot from './components/Chatbot';

// Navbar with active-route awareness
const Navbar = ({ user, onLogout }) => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const navLink = (to, label, emoji) => (
    <Link to={to} style={{
      color: isActive(to) ? 'var(--primary)' : 'var(--text-muted)',
      textDecoration: 'none', fontWeight: 600, fontSize: '0.88rem',
      display: 'flex', alignItems: 'center', gap: '0.3rem',
      padding: '0.35rem 0.75rem', borderRadius: '8px',
      background: isActive(to) ? 'rgba(139,92,246,0.12)' : 'transparent',
      transition: 'all 0.2s',
    }}>
      {emoji} {label}
    </Link>
  );

  return (
    <header style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      marginBottom: '2rem', paddingBottom: '1rem',
      borderBottom: '1px solid var(--card-border)',
      flexWrap: 'wrap', gap: '0.75rem',
    }}>
      {/* Brand */}
      <Link to="/" style={{ textDecoration: 'none' }}>
        <h2 className="gradient-text" style={{ fontSize: '1.4rem', margin: 0, fontWeight: 900 }}>
          🎟 IT Events
        </h2>
      </Link>

      {/* Center nav links */}
      <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
        {navLink('/', 'Home', '🏠')}
        {navLink('/events', 'Events', '🎪')}
        {user?.isAdmin && navLink('/admin', 'Dashboard', '⚙️')}
        {user?.isAdmin && navLink('/admin/qr-scanner', 'Scanner', '📷')}
      </div>

      {/* Right: auth */}
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        {user ? (
          <>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              👋 <strong style={{ color: 'var(--text-main)' }}>{user.name}</strong>
            </span>
            <button onClick={onLogout} className="btn btn-secondary"
              style={{ padding: '0.4rem 1rem', marginTop: 0, fontSize: '0.85rem' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600, fontSize: '0.88rem' }}>Login</Link>
            <Link to="/admin/login" style={{ color: '#f59e0b', textDecoration: 'none', fontWeight: 600, fontSize: '0.85rem' }}>⚙ Faculty</Link>
          </>
        )}
      </div>
    </header>
  );
};

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (userData, token) => {
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', token);
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <Router>
      <div className="app-container" style={{ display: 'block', maxWidth: '1000px', margin: '0 auto', minHeight: '80vh' }}>
        <Navbar user={user} onLogout={handleLogout} />

        <Routes>
          <Route path="/"               element={<HomePage user={user} />} />
          <Route path="/home"           element={<Navigate to="/" />} />
          <Route path="/events"         element={<IndexPage user={user} />} />
          <Route path="/login"          element={!user ? <LoginPage onLogin={handleLogin} /> : <Navigate to="/" />} />
          <Route path="/register"       element={<Navigate to="/login" />} />
          <Route path="/admin/login"    element={user?.isAdmin ? <Navigate to="/admin" /> : <AdminLoginPage onLogin={handleLogin} />} />
          <Route path="/admin"          element={user?.isAdmin ? <AdminPage user={user} /> : <Navigate to="/admin/login" />} />
          <Route path="/admin/qr-scanner" element={user?.isAdmin ? <QRScannerPage /> : <Navigate to="/admin/login" />} />
        </Routes>

        <Chatbot />
      </div>
    </Router>
  );
}

export default App;
