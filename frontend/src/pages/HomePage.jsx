import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API = 'http://localhost:5000';

const HomePage = ({ user }) => {
  const [eventCount, setEventCount] = useState(0);

  useEffect(() => {
    fetch(`${API}/events`)
      .then(r => r.json())
      .then(data => setEventCount(Array.isArray(data) ? data.length : 0))
      .catch(() => {});
  }, []);

  const features = [
    { icon: '🎟️', title: 'Easy Registration', desc: 'Sign up, verify your email via OTP, and book your spot in seconds.' },
    { icon: '📲', title: 'QR Ticket', desc: 'Get a unique QR-code ticket delivered to your inbox instantly on booking.' },
    { icon: '📍', title: 'Venue Navigation', desc: 'One-tap Google Maps integration for every event venue.' },
    { icon: '🤖', title: 'AI Assistant', desc: 'Ask our Gemini-powered chatbot anything about events, booking, or the department.' },
    { icon: '🔐', title: 'Secure & Verified', desc: 'OTP email verification and JWT-secured sessions keep your account safe.' },
    { icon: '⚙️', title: 'Faculty Managed', desc: 'Faculty create and manage all events — always authentic and up to date.' },
  ];

  const stats = [
    { value: eventCount > 0 ? `${eventCount}+` : '—', label: 'Live Events' },
    { value: '100%', label: 'Secure Booking' },
    { value: '₹0', label: 'Platform Fee' },
    { value: '24/7', label: 'AI Support' },
  ];

  return (
    <div style={{ minHeight: '100vh', width: '100%' }}>

      {/* ── Hero ── */}
      <section style={{ textAlign: 'center', padding: '5rem 2rem 4rem', position: 'relative' }}>
        {/* Animated background orbs */}
        <div style={{ position: 'absolute', top: '10%', left: '5%', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 70%)', pointerEvents: 'none', animation: 'pulse 4s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', top: '5%', right: '5%', width: '250px', height: '250px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(56,189,248,0.15) 0%, transparent 70%)', pointerEvents: 'none', animation: 'pulse 5s ease-in-out infinite 1s' }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Badge */}
          <div style={{ display: 'inline-block', padding: '0.35rem 1rem', borderRadius: '999px', background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.35)', color: '#a78bfa', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '1.5rem' }}>
            🎓 IT DEPARTMENT · OFFICIAL EVENT PORTAL
          </div>

          <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.5rem)', fontWeight: 900, lineHeight: 1.1, marginBottom: '1.25rem', letterSpacing: '-0.03em' }}>
            Discover & Register for<br />
            <span className="gradient-text">Technical Events</span>
          </h1>

          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '520px', margin: '0 auto 2.5rem', lineHeight: 1.7 }}>
            Your one-stop platform for booking seats at hackathons, workshops, seminars, and all IT department events — with QR tickets delivered straight to your inbox.
          </p>

          {/* CTA Buttons */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/events" style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.9rem 2rem', borderRadius: '12px',
              background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
              color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: '1rem',
              boxShadow: '0 8px 25px rgba(124,58,237,0.4)',
              transition: 'all 0.2s',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(124,58,237,0.5)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(124,58,237,0.4)'; }}
            >
              🎪 Browse Events
            </Link>

            {!user ? (
              <Link to="/login" style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.9rem 2rem', borderRadius: '12px',
                background: 'transparent', border: '1px solid var(--card-border)',
                color: 'var(--text-main)', textDecoration: 'none', fontWeight: 700, fontSize: '1rem',
                transition: 'all 0.2s',
              }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.transform = 'none'; }}
              >
                🔐 Student Login
              </Link>
            ) : (
              <Link to="/events" style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.9rem 2rem', borderRadius: '12px',
                background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)',
                color: '#34d399', textDecoration: 'none', fontWeight: 700, fontSize: '1rem',
                transition: 'all 0.2s',
              }}>
                👋 Welcome back, {user.name.split(' ')[0]}!
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ── Stats Row ── */}
      <section style={{ padding: '0 2rem 4rem', maxWidth: '900px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem' }}>
          {stats.map((s, i) => (
            <div key={i} style={{
              background: 'var(--card-bg)', border: '1px solid var(--card-border)',
              borderRadius: '16px', padding: '1.5rem', textAlign: 'center',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.3)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              <div style={{ fontSize: '2rem', fontWeight: 900, background: 'linear-gradient(135deg,#a78bfa,#38bdf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{s.value}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.3rem', fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section style={{ padding: '0 2rem 5rem', maxWidth: '960px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            Everything you need, <span className="gradient-text">in one place</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Built for IT students and faculty. Simple, fast, and reliable.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
          {features.map((f, i) => (
            <div key={i} style={{
              background: 'var(--card-bg)', border: '1px solid var(--card-border)',
              borderRadius: '16px', padding: '1.75rem',
              transition: 'transform 0.2s, background 0.2s, box-shadow 0.2s',
              cursor: 'default',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.background = 'rgba(139,92,246,0.06)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.3)'; e.currentTarget.style.borderColor = 'rgba(139,92,246,0.3)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.background = 'var(--card-bg)'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = 'var(--card-border)'; }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>{f.icon}</div>
              <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.4rem' }}>{f.title}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.87rem', lineHeight: 1.6 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section style={{ padding: '0 2rem 5rem', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            <span className="gradient-text">How it works</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Three simple steps to secure your seat</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[
            { step: '01', title: 'Create your account', desc: 'Sign up with your college email. We\'ll verify it with a one-time OTP.', color: '#8b5cf6' },
            { step: '02', title: 'Pick an event & book', desc: 'Browse all IT department events, choose your seats, and complete registration.', color: '#38bdf8' },
            { step: '03', title: 'Get your QR ticket', desc: 'A QR-coded e-ticket lands in your inbox. Show it at the door. Done!', color: '#34d399' },
          ].map((s, i) => (
            <div key={i} style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px', padding: '1.5rem', transition: 'transform 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateX(6px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'none'}
            >
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${s.color}22`, border: `1px solid ${s.color}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '0.9rem', color: s.color, flexShrink: 0 }}>{s.step}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.25rem' }}>{s.title}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.87rem', lineHeight: 1.6 }}>{s.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section style={{ padding: '0 2rem 5rem', maxWidth: '700px', margin: '0 auto' }}>
        <div style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(56,189,248,0.1))', border: '1px solid rgba(139,92,246,0.3)', borderRadius: '24px', padding: '3rem 2rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚀</div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.75rem' }}>Ready to register?</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '2rem', lineHeight: 1.7 }}>
            Secure your spot at the next IT Department event before tickets run out.
          </p>
          <Link to={user ? '/events' : '/login'} style={{
            display: 'inline-block', padding: '1rem 2.5rem', borderRadius: '12px',
            background: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
            color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: '1rem',
            boxShadow: '0 8px 25px rgba(124,58,237,0.4)',
            transition: 'all 0.2s',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 30px rgba(124,58,237,0.5)'; }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(124,58,237,0.4)'; }}
          >
            {user ? '🎪 View All Events →' : '🎟️ Get Started — It\'s Free →'}
          </Link>
        </div>
      </section>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.7; }
        }
      `}</style>
    </div>
  );
};

export default HomePage;
