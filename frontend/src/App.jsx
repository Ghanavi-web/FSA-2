import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import IndexPage from './pages/IndexPage';
import LoginPage from './pages/LoginPage';
import AdminPage from './pages/AdminPage';
import AdminLoginPage from './pages/AdminLoginPage';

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
      <div className="app-container" style={{ display: 'block', maxWidth: '800px', margin: '0 auto', minHeight: '80vh' }}>

        {/* Navigation Header */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--card-border)' }}>
          <h2 className="gradient-text" style={{ fontSize: '1.5rem', margin: 0 }}>Ticket Booking</h2>
          <div>
            {user ? (
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                {user.isAdmin && (
                  <Link to="/admin" style={{ color: '#f59e0b', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}>⚙ Faculty</Link>
                )}
                <span>Welcome, <strong>{user.name}</strong></span>
                <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.5rem 1rem', marginTop: 0 }}>Logout</button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Login</Link>
                <Link to="/admin/login" style={{ color: '#f59e0b', textDecoration: 'none', fontWeight: 600, fontSize: '0.85rem' }}>⚙ Faculty</Link>
              </div>
            )}
          </div>
        </header>

        {/* Route Setup */}
        <Routes>
          <Route path="/"        element={<IndexPage user={user} />} />
          <Route path="/login"   element={!user ? <LoginPage onLogin={handleLogin} /> : <Navigate to="/" />} />
          <Route path="/register" element={<Navigate to="/login" />} />
          {/* Admin login — redirect to dashboard if already an admin */}
          <Route path="/admin/login" element={user?.isAdmin ? <Navigate to="/admin" /> : <AdminLoginPage onLogin={handleLogin} />} />
          {/* Admin dashboard — redirect to admin login if not an admin */}
          <Route path="/admin" element={user?.isAdmin ? <AdminPage user={user} /> : <Navigate to="/admin/login" />} />
        </Routes>

      </div>
    </Router>
  );
}
export default App;



