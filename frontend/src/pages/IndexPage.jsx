import React, { useState, useEffect } from 'react';
import BookingForm from '../components/BookingForm';
import EventMap from '../components/EventMap';

const API = 'http://localhost:5000';

const IT_COLOR = { bg: 'rgba(16,185,129,0.12)', border: 'rgba(16,185,129,0.3)', text: '#34d399' };
const IT_EMOJI = '💻';

const IndexPage = ({ user }) => {
  const [events, setEvents]               = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [search, setSearch]               = useState('');

  useEffect(() => {
    fetch(`${API}/events`)
      .then(r => { if (!r.ok) throw new Error('Failed to fetch events'); return r.json(); })
      .then(data => setEvents(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleBookingSuccess = (ticketsBooked) => {
    setEvents(prev => prev.map(e =>
      e.id === selectedEvent.id
        ? { ...e, availableTickets: e.availableTickets - ticketsBooked }
        : e
    ));
    setSelectedEvent(prev => ({ ...prev, availableTickets: prev.availableTickets - ticketsBooked }));
  };

  const filtered = events.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.department.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="loader">Loading events...</div>;
  if (error)   return <div className="global-error">{error}</div>;

  /* ── Booking View ── */
  if (selectedEvent) {
    return (
      <div>
        <button onClick={() => setSelectedEvent(null)}
          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.95rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          ← Back to Events
        </button>

        {/* Event summary card */}
        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '14px', padding: '1.25rem 1.5rem', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ flex: 1, minWidth: '260px' }}>
            <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>{selectedEvent.name}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem', marginBottom: '1rem' }}>
              {IT_EMOJI} {selectedEvent.department} &nbsp;·&nbsp; 📍 {selectedEvent.venue} &nbsp;·&nbsp; 📅 {selectedEvent.date}
            </div>
            {/* Interactive Map */}
            <EventMap venue={selectedEvent.venue} />

            {/* Location button */}
            {selectedEvent.location_url && (
              <a href={selectedEvent.location_url} target="_blank" rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.75rem', padding: '0.5rem 1.2rem', borderRadius: '8px', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: '0.85rem', boxShadow: '0 4px 12px rgba(124,58,237,0.3)' }}>
                📍 LOCATION
              </a>
            )}
          </div>
          <div style={{ textAlign: 'right', minWidth: '120px' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)' }}>
              {selectedEvent.price === 0 ? 'FREE' : `₹${selectedEvent.price}`}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{selectedEvent.availableTickets} seats left</div>
          </div>
        </div>

        <div style={{ background: 'var(--card-bg)', borderRadius: '16px', border: '1px solid var(--card-border)', padding: '2rem' }}>
          {user ? (
            <BookingForm event={selectedEvent} user={user} onSuccess={handleBookingSuccess} />
          ) : (
            <div style={{ textAlign: 'center', padding: '1rem' }}>
              <h2>Want to reserve a spot?</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', marginTop: '0.5rem' }}>Students must be logged in to book tickets.</p>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <a href="/login" className="btn" style={{ textDecoration: 'none', display: 'inline-block' }}>Student Login</a>
                <a href="/login" className="btn btn-secondary" style={{ textDecoration: 'none', display: 'inline-block' }}>Student Sign Up</a>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  /* ── Events List ── */
  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>
          <span className="gradient-text">Information Technology</span> Department Events
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          {events.length} technical event{events.length !== 1 ? 's' : ''} — register and secure your seat.
        </p>
      </div>

      {/* Search */}
      <input
        type="text"
        className="form-control"
        placeholder="🔍  Search events or departments..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ marginBottom: '1.75rem', maxWidth: '420px' }}
      />

      {filtered.length === 0 && (
        <p style={{ color: 'var(--text-muted)' }}>No events match your search.</p>
      )}

      {/* Event Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '1.25rem' }}>
        {filtered.map(evt => {
          const isSoldOut = evt.availableTickets === 0;

          return (
            <div key={evt.id} style={{
              background: 'var(--card-bg)',
              border: '1px solid var(--card-border)',
              borderRadius: '16px', padding: '1.5rem',
              display: 'flex', flexDirection: 'column', gap: '0.75rem',
              transition: 'transform 0.2s, box-shadow 0.2s',
              cursor: 'default',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
            >
              {/* Dept badge + price */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.25rem 0.65rem', borderRadius: '999px', background: IT_COLOR.bg, border: `1px solid ${IT_COLOR.border}`, color: IT_COLOR.text }}>
                  {IT_EMOJI} {evt.department || 'Information Technology'}
                </span>
                <span style={{ fontSize: '1.1rem', fontWeight: 800, color: evt.price === 0 ? '#34d399' : 'var(--primary)' }}>
                  {evt.price === 0 ? 'FREE' : `₹${evt.price}`}
                </span>
              </div>

              {/* Name */}
              <div style={{ fontWeight: 700, fontSize: '1.1rem', lineHeight: 1.3 }}>{evt.name}</div>

              {/* Meta */}
              <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                <span>📅 {evt.date}</span>
                <span>📍 {evt.venue}</span>
              </div>

              {/* Location button (if URL exists) */}
              {evt.location_url && (
                <a href={evt.location_url} target="_blank" rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.85rem', borderRadius: '7px', background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)', color: '#a78bfa', textDecoration: 'none', fontWeight: 700, fontSize: '0.78rem', width: 'fit-content', transition: 'all 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(139,92,246,0.25)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(139,92,246,0.15)'}
                >
                  📍 LOCATION
                </a>
              )}

              {/* Footer */}
              <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid var(--card-border)' }}>
                <span style={{ fontSize: '0.8rem', color: isSoldOut ? '#f87171' : 'var(--text-muted)' }}>
                  {isSoldOut ? '❌ Sold Out' : `🎟 ${evt.availableTickets} seats left`}
                </span>
                <button
                  onClick={() => setSelectedEvent(evt)}
                  disabled={isSoldOut}
                  className="btn"
                  style={{ padding: '0.45rem 1.1rem', marginTop: 0, fontSize: '0.85rem', opacity: isSoldOut ? 0.5 : 1, cursor: isSoldOut ? 'not-allowed' : 'pointer' }}
                >
                  {isSoldOut ? 'Sold Out' : 'Register →'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default IndexPage;
