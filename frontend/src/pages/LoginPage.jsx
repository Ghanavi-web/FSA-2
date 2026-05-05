import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:5000';

const passwordStrength = (password) => {
  if (!password) return { score: 0, label: '', color: '' };
  let score = 0;
  if (password.length >= 6)        score++;
  if (password.length >= 10)       score++;
  if (/[A-Z]/.test(password))      score++;
  if (/[0-9]/.test(password))      score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const map = [
    { label: 'Too short',   color: '#ef4444' },
    { label: 'Weak',        color: '#f97316' },
    { label: 'Fair',        color: '#f59e0b' },
    { label: 'Good',        color: '#84cc16' },
    { label: 'Strong',      color: '#22c55e' },
    { label: 'Very strong', color: '#10b981' },
  ];
  return { score, ...map[score] };
};

const LoginPage = ({ onLogin }) => {
  const [mode, setMode]         = useState('login'); // 'login' | 'signup'
  const navigate = useNavigate();

  // Login fields
  const [lEmail, setLEmail]     = useState('');
  const [lPass,  setLPass]      = useState('');
  const [lError, setLError]     = useState('');
  const [lLoad,  setLLoad]      = useState(false);

  // Signup fields
  const [sName,    setSName]    = useState('');
  const [sEmail,   setSEmail]   = useState('');
  const [sPass,    setSPass]    = useState('');
  const [sConfirm, setSConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [sError,   setSError]   = useState('');
  const [sLoad,    setSLoad]    = useState(false);

  const [sStep,    setSStep]    = useState(1);
  const [sOtp,     setSOtp]     = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');

  const strength = passwordStrength(sPass);

  const resetAll = () => {
    setLEmail(''); setLPass(''); setLError('');
    setSName(''); setSEmail(''); setSPass(''); setSConfirm(''); setSError('');
    setSStep(1); setSOtp(''); setGeneratedOtp('');
  };

  const switchMode = (m) => { resetAll(); setMode(m); };

  /* ── LOGIN ── */
  const handleLogin = async (e) => {
    e.preventDefault();
    setLError(''); setLLoad(true);
    try {
      const res  = await fetch(`${API}/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: lEmail, password: lPass }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed.');
      onLogin(data.user, data.token);
      navigate('/');
    } catch (err) { setLError(err.message); }
    finally { setLLoad(false); }
  };

  /* ── SIGNUP ── */
  const handleSignupStep1 = async (e) => {
    e.preventDefault();
    setSError('');
    if (sPass !== sConfirm) { setSError('Passwords do not match.'); return; }
    if (sPass.length < 6)   { setSError('Password must be at least 6 characters.'); return; }

    setSLoad(true);
    try {
      // Call backend to send real OTP email
      const res = await fetch(`${API}/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: sEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      // OTP sent successfully — move to step 2
      setSStep(2);
    } catch (err) {
      setSError(err.message);
    } finally {
      setSLoad(false);
    }
  };

  const handleSignupStep2 = async (e) => {
    e.preventDefault();
    setSError('');
    setSLoad(true);
    try {
      // Step 1: Verify OTP with backend
      const otpRes = await fetch(`${API}/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: sEmail, otp: sOtp }),
      });
      const otpData = await otpRes.json();
      if (!otpRes.ok) throw new Error(otpData.message);

      // Step 2: Register the user
      const res  = await fetch(`${API}/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: sName, email: sEmail, password: sPass }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      // Step 3: Auto-login
      const lr   = await fetch(`${API}/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: sEmail, password: sPass }) });
      const ld   = await lr.json();
      if (lr.ok) { onLogin(ld.user, ld.token); navigate('/'); }
      else switchMode('login');
    } catch (err) { setSError(err.message); }
    finally { setSLoad(false); }
  };

  /* ── Shared input style ── */
  const inp = {
    width: '100%', boxSizing: 'border-box',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid var(--card-border)',
    borderRadius: '10px',
    padding: '0.75rem 1rem',
    color: 'var(--text-main)',
    fontSize: '0.95rem', fontFamily: 'inherit', outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  };
  const focusOn  = e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.boxShadow = '0 0 0 3px rgba(139,92,246,0.15)'; };
  const focusOff = e => { e.target.style.borderColor = 'var(--card-border)'; e.target.style.boxShadow = 'none'; };

  const tabBtn = (active) => ({
    flex: 1, padding: '0.6rem 1rem', border: 'none', cursor: 'pointer',
    fontFamily: 'inherit', fontWeight: 700, fontSize: '0.92rem',
    borderRadius: '8px', transition: 'all 0.2s',
    background: active ? 'var(--primary)' : 'transparent',
    color:      active ? '#fff'           : 'var(--text-muted)',
    boxShadow:  active ? '0 2px 12px rgba(139,92,246,0.3)' : 'none',
  });

  return (
    <div style={{ minHeight: '75vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{
        width: '100%', maxWidth: '460px',
        background: 'var(--card-bg)', border: '1px solid var(--card-border)',
        borderRadius: '24px', padding: '2.5rem',
        boxShadow: '0 12px 50px rgba(0,0,0,0.4)',
        position: 'relative', overflow: 'hidden',
      }}>

        {/* Background glow */}
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: '200px', height: '200px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{ width: '58px', height: '58px', borderRadius: '16px', margin: '0 auto 0.9rem', background: 'linear-gradient(135deg,rgba(139,92,246,0.3),rgba(59,130,246,0.2))', border: '1px solid rgba(139,92,246,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.7rem' }}>🎟</div>
          <h1 style={{ margin: 0, fontSize: '1.65rem', fontWeight: 800 }}>
            {mode === 'login'
              ? <><span className="gradient-text">Welcome</span> back</>
              : <>Create your <span className="gradient-text">account</span></>}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.35rem' }}>
            {mode === 'login' ? 'Log in to book your event tickets' : 'Join and register for technical events'}
          </p>
        </div>

        {/* Tab Switch */}
        <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.75rem', background: 'rgba(255,255,255,0.04)', padding: '0.4rem', borderRadius: '10px', border: '1px solid var(--card-border)' }}>
          <button style={tabBtn(mode === 'login')}  onClick={() => switchMode('login')}>Student Login</button>
          <button style={tabBtn(mode === 'signup')} onClick={() => switchMode('signup')}>Student Sign Up</button>
        </div>

        {/* ── LOGIN FORM ── */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {lError && <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '0.7rem 1rem', borderRadius: '10px', fontSize: '0.87rem' }}>⚠️ {lError}</div>}

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>✉️</span>
                <input id="login-email" type="email" required placeholder="you@example.com" value={lEmail} onChange={e => setLEmail(e.target.value)} style={{ ...inp, paddingLeft: '2.5rem' }} onFocus={focusOn} onBlur={focusOff} autoComplete="username" />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>🔑</span>
                <input id="login-password" type="password" required placeholder="••••••••" value={lPass} onChange={e => setLPass(e.target.value)} style={{ ...inp, paddingLeft: '2.5rem' }} onFocus={focusOn} onBlur={focusOff} autoComplete="current-password" />
              </div>
            </div>

            <button id="login-btn" type="submit" disabled={lLoad} style={{ padding: '0.85rem', border: 'none', borderRadius: '12px', background: lLoad ? 'rgba(139,92,246,0.4)' : 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', fontSize: '1rem', fontWeight: 700, fontFamily: 'inherit', cursor: lLoad ? 'not-allowed' : 'pointer', transition: 'all 0.2s', boxShadow: lLoad ? 'none' : '0 4px 20px rgba(124,58,237,0.4)', marginTop: '0.25rem' }}>
              {lLoad ? '⏳ Logging in...' : '🔐 Login'}
            </button>
          </form>
        )}

        {/* ── SIGNUP FORM ── */}
        {mode === 'signup' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {sStep === 1 ? (
              <form onSubmit={handleSignupStep1} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {sError && <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '0.7rem 1rem', borderRadius: '10px', fontSize: '0.87rem' }}>⚠️ {sError}</div>}

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>👤</span>
                    <input id="signup-name" type="text" required placeholder="John Doe" value={sName} onChange={e => setSName(e.target.value)} style={{ ...inp, paddingLeft: '2.5rem' }} onFocus={focusOn} onBlur={focusOff} />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>✉️</span>
                    <input id="signup-email" type="email" required placeholder="you@example.com" value={sEmail} onChange={e => setSEmail(e.target.value)} style={{ ...inp, paddingLeft: '2.5rem' }} onFocus={focusOn} onBlur={focusOff} />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Password</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>🔑</span>
                    <input id="signup-password" type={showPass ? 'text' : 'password'} required placeholder="Min. 6 characters" value={sPass} onChange={e => setSPass(e.target.value)} style={{ ...inp, paddingLeft: '2.5rem', paddingRight: '3rem' }} onFocus={focusOn} onBlur={focusOff} />
                    <button type="button" onClick={() => setShowPass(p => !p)} style={{ position: 'absolute', right: '0.85rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', lineHeight: 1 }}>{showPass ? '🙈' : '👁️'}</button>
                  </div>
                  {sPass && (
                    <div style={{ marginTop: '0.45rem' }}>
                      <div style={{ display: 'flex', gap: '4px', marginBottom: '0.25rem' }}>
                        {[1,2,3,4,5].map(i => <div key={i} style={{ flex: 1, height: '4px', borderRadius: '999px', background: i <= strength.score ? strength.color : 'rgba(255,255,255,0.08)', transition: 'background 0.3s' }} />)}
                      </div>
                      <span style={{ fontSize: '0.73rem', color: strength.color, fontWeight: 600 }}>{strength.label}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Confirm Password</label>
                  <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>🔒</span>
                    <input id="signup-confirm" type="password" required placeholder="Re-enter your password" value={sConfirm} onChange={e => setSConfirm(e.target.value)}
                      style={{ ...inp, paddingLeft: '2.5rem', paddingRight: '2.5rem', borderColor: sConfirm && sConfirm !== sPass ? '#ef4444' : sConfirm && sConfirm === sPass ? '#22c55e' : 'var(--card-border)' }}
                      onFocus={e => { e.target.style.boxShadow = '0 0 0 3px rgba(139,92,246,0.15)'; }} onBlur={e => { e.target.style.boxShadow = 'none'; }} />
                    {sConfirm && <span style={{ position: 'absolute', right: '0.85rem', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem' }}>{sConfirm === sPass ? '✅' : '❌'}</span>}
                  </div>
                </div>

                <button id="signup-btn" type="submit" disabled={sLoad} style={{ padding: '0.85rem', border: 'none', borderRadius: '12px', background: sLoad ? 'rgba(139,92,246,0.4)' : 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', fontSize: '1rem', fontWeight: 700, fontFamily: 'inherit', cursor: sLoad ? 'not-allowed' : 'pointer', transition: 'all 0.2s', boxShadow: sLoad ? 'none' : '0 4px 20px rgba(124,58,237,0.4)', marginTop: '0.25rem' }}>
                  {sLoad ? '📨 Sending OTP...' : 'Send OTP to Email →'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignupStep2} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📩</div>
                  <h3 style={{ margin: 0, fontWeight: 700 }}>Verify your email</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>We've sent a code to {sEmail}</p>
                </div>

                {sError && <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '0.7rem 1rem', borderRadius: '10px', fontSize: '0.87rem' }}>⚠️ {sError}</div>}

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'center' }}>6-Digit OTP</label>
                  <input type="text" required placeholder="123456" value={sOtp} onChange={e => setSOtp(e.target.value)} maxLength={6} style={{ ...inp, textAlign: 'center', fontSize: '1.2rem', letterSpacing: '0.25em' }} onFocus={focusOn} onBlur={focusOff} />
                </div>

                <button type="submit" disabled={sLoad} style={{ padding: '0.85rem', border: 'none', borderRadius: '12px', background: sLoad ? 'rgba(139,92,246,0.4)' : 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', fontSize: '1rem', fontWeight: 700, fontFamily: 'inherit', cursor: sLoad ? 'not-allowed' : 'pointer', transition: 'all 0.2s', boxShadow: sLoad ? 'none' : '0 4px 20px rgba(124,58,237,0.4)', marginTop: '0.25rem' }}>
                  {sLoad ? '⏳ Verifying...' : 'Verify & Create Account'}
                </button>
                <button type="button" onClick={() => setSStep(1)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.85rem', cursor: 'pointer', marginTop: '0.5rem', textDecoration: 'underline' }}>
                  Back to Registration
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
