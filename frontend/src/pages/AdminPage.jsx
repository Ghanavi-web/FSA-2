import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const API = 'http://localhost:5000';

const emptyEvent = { name: '', department: '', date: '', venue: '', price: '', availableTickets: '', location_url: '' };

const AdminPage = ({ user }) => {
  const [activeTab, setActiveTab]     = useState('bookings');
  const [bookings, setBookings]       = useState([]);
  const [users, setUsers]             = useState([]);
  const [events, setEvents]           = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);
  const [newEvent, setNewEvent]       = useState({ ...emptyEvent });
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');
  const [successMsg, setSuccessMsg]   = useState('');
  const navigate = useNavigate();

  const token   = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (user?.isAdmin) fetchAll();
  }, [user]);

  const fetchAll = async () => {
    setLoading(true); setError('');
    try {
      const [bRes, uRes, eRes] = await Promise.all([
        fetch(`${API}/admin/bookings`, { headers }),
        fetch(`${API}/admin/users`,    { headers }),
        fetch(`${API}/admin/events`,   { headers }),
      ]);
      setBookings(await bRes.json());
      setUsers(await uRes.json());
      setEvents(await eRes.json());
    } catch { setError('Failed to load faculty data.'); }
    finally { setLoading(false); }
  };

  const handlePromote = async (userId) => {
    try {
      const res  = await fetch(`${API}/admin/users/${userId}/promote`, { method: 'PATCH', headers });
      const data = await res.json();
      setSuccessMsg(data.message);
      fetchAll();
    } catch { setError('Failed to promote student.'); }
  };

  const handleEditEvent = (evt) => {
    setEditingEvent({ ...evt, location_url: evt.location_url || '' });
    setActiveTab('edit-event');
  };

  const handleEventSave = async (e) => {
    e.preventDefault();
    try {
      const res  = await fetch(`${API}/admin/events/${editingEvent.id}`, { method: 'PUT', headers, body: JSON.stringify(editingEvent) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setSuccessMsg(data.message);
      setActiveTab('events');
      fetchAll();
    } catch (err) { setError(err.message); }
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    try {
      const res  = await fetch(`${API}/admin/events`, { method: 'POST', headers, body: JSON.stringify(newEvent) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setSuccessMsg('Event created successfully!');
      setNewEvent({ ...emptyEvent });
      setActiveTab('events');
      fetchAll();
    } catch (err) { setError(err.message); }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Delete this event?')) return;
    try {
      await fetch(`${API}/admin/events/${id}`, { method: 'DELETE', headers });
      setSuccessMsg('Event deleted.');
      fetchAll();
    } catch { setError('Failed to delete event.'); }
  };

  const tabStyle = (tab) => ({
    padding: '0.55rem 1.2rem', borderRadius: '8px', border: 'none', cursor: 'pointer',
    fontFamily: 'inherit', fontWeight: 700, fontSize: '0.85rem', transition: 'all 0.2s',
    background: activeTab === tab ? 'var(--primary)' : 'transparent',
    color:      activeTab === tab ? '#fff' : 'var(--text-muted)',
  });

  const clearMsgs = () => { setSuccessMsg(''); setError(''); };

  // Event form fields shared between Add and Edit
  const eventFields = [
    { label: 'Event Name',        key: 'name',             type: 'text',   placeholder: 'e.g. Hackathon 2025' },
    { label: 'Department',        key: 'department',        type: 'text',   placeholder: 'e.g. Information Technology' },
    { label: 'Venue',             key: 'venue',             type: 'text',   placeholder: 'e.g. Main Auditorium' },
    { label: 'Date',              key: 'date',              type: 'date',   placeholder: '' },
    { label: 'Price (₹)',         key: 'price',             type: 'number', placeholder: '0 for free events' },
    { label: 'Available Tickets', key: 'availableTickets',  type: 'number', placeholder: 'e.g. 100' },
    { label: 'Location URL (Google Maps)', key: 'location_url', type: 'url', placeholder: 'https://maps.google.com/?q=...' },
  ];

  if (!user?.isAdmin) return null;
  if (loading) return <div className="loader">Loading faculty data...</div>;

  return (
    <div style={{ padding: '0' }}>
      <h1 style={{ marginBottom: '0.5rem' }}>
        <span className="gradient-text">Faculty</span> Dashboard
      </h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.9rem' }}>
        Manage bookings, students, and events.
      </p>

      {error      && <div className="global-error" style={{ marginBottom: '1rem' }}>{error}</div>}
      {successMsg && (
        <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: 'var(--success)', padding: '0.75rem 1rem', borderRadius: '10px', marginBottom: '1rem' }}>
          ✅ {successMsg}
        </div>
      )}

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1.5rem', background: 'var(--card-bg)', padding: '0.4rem', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
        {[
          { key: 'bookings',  label: '📋 Bookings' },
          { key: 'users',     label: '👥 Students' },
          { key: 'events',    label: '🎪 Events' },
          { key: 'add-event', label: '➕ Add Event' },
        ].map(({ key, label }) => (
          <button key={key} style={tabStyle(key)} onClick={() => { setActiveTab(key); clearMsgs(); }}>
            {label}
          </button>
        ))}
        <Link to="/admin/qr-scanner"
          style={{ padding: '0.55rem 1.2rem', borderRadius: '8px', background: 'rgba(56,189,248,0.15)', border: '1px solid rgba(56,189,248,0.3)', color: '#38bdf8', textDecoration: 'none', fontWeight: 700, fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          📷 QR Scanner
        </Link>
      </div>

      {/* ── Bookings Tab ── */}
      {activeTab === 'bookings' && (
        <div>
          <h3 style={{ marginBottom: '1rem' }}>All Bookings ({bookings.length})</h3>
          {bookings.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No bookings yet.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--card-border)' }}>
                    {['#', 'Name', 'Email', 'Event', 'Dept', 'Tickets', 'Total'].map(h => (
                      <th key={h} style={{ padding: '0.75rem 0.8rem', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b, i) => (
                    <tr key={b.id} style={{ borderBottom: '1px solid var(--card-border)', transition: 'background 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '0.75rem 0.8rem' }}>{i + 1}</td>
                      <td style={{ padding: '0.75rem 0.8rem', fontWeight: 600 }}>{b.name}</td>
                      <td style={{ padding: '0.75rem 0.8rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{b.email}</td>
                      <td style={{ padding: '0.75rem 0.8rem' }}>{b.eventName}</td>
                      <td style={{ padding: '0.75rem 0.8rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{b.department}</td>
                      <td style={{ padding: '0.75rem 0.8rem' }}>{b.ticketsBooked}</td>
                      <td style={{ padding: '0.75rem 0.8rem', color: 'var(--primary)', fontWeight: 700 }}>₹{b.totalAmount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── Students Tab ── */}
      {activeTab === 'users' && (
        <div>
          <h3 style={{ marginBottom: '1rem' }}>Registered Students ({users.length})</h3>
          {users.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No students registered.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--card-border)' }}>
                    {['#', 'Name', 'Email', 'Role', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '0.75rem 0.8rem', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--card-border)', transition: 'background 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '0.75rem 0.8rem' }}>{i + 1}</td>
                      <td style={{ padding: '0.75rem 0.8rem', fontWeight: 600 }}>{u.name}</td>
                      <td style={{ padding: '0.75rem 0.8rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>{u.email}</td>
                      <td style={{ padding: '0.75rem 0.8rem' }}>
                        <span style={{ padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.73rem', fontWeight: 700, background: u.isAdmin ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.05)', color: u.isAdmin ? 'var(--primary)' : 'var(--text-muted)' }}>
                          {u.isAdmin ? '⚙️ Faculty' : '🎓 Student'}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 0.8rem' }}>
                        {!u.isAdmin && (
                          <button onClick={() => handlePromote(u.id)}
                            style={{ background: 'transparent', border: '1px solid var(--primary)', color: 'var(--primary)', padding: '0.3rem 0.75rem', borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.78rem' }}>
                            Make Faculty
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── Events Tab ── */}
      {activeTab === 'events' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3>Events ({events.length})</h3>
            <button onClick={() => { setActiveTab('add-event'); clearMsgs(); }} className="btn" style={{ marginTop: 0, padding: '0.5rem 1.1rem', fontSize: '0.85rem' }}>
              ➕ Add New Event
            </button>
          </div>

          {events.map(evt => (
            <div key={evt.id} style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', padding: '1.25rem', borderRadius: '12px', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{evt.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.83rem', marginTop: '0.3rem' }}>
                    {evt.department} · {evt.venue} · ₹{evt.price} · {evt.availableTickets} tickets left
                  </div>
                  {/* Location button */}
                  {evt.location_url && (
                    <a href={evt.location_url} target="_blank" rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.5rem', padding: '0.3rem 0.8rem', borderRadius: '7px', background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.25)', color: '#a78bfa', textDecoration: 'none', fontWeight: 700, fontSize: '0.76rem' }}>
                      📍 LOCATION
                    </a>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => handleEditEvent(evt)}
                    style={{ background: 'var(--primary)', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.85rem' }}>
                    ✏️ Edit
                  </button>
                  <button onClick={() => handleDeleteEvent(evt.id)}
                    style={{ background: 'rgba(239,68,68,0.12)', color: '#f87171', border: '1px solid rgba(239,68,68,0.25)', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.85rem' }}>
                    🗑 Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Add Event Tab ── */}
      {activeTab === 'add-event' && (
        <div>
          <h3 style={{ marginBottom: '1rem' }}>➕ Add New Event</h3>
          <form className="booking-form" onSubmit={handleAddEvent}>
            {eventFields.map(field => (
              <div className="form-group" key={field.key}>
                <label>{field.label}</label>
                <input
                  type={field.type}
                  className="form-control"
                  placeholder={field.placeholder}
                  value={newEvent[field.key] || ''}
                  onChange={e => setNewEvent(prev => ({ ...prev, [field.key]: e.target.value }))}
                  required={field.key !== 'location_url'}
                />
                {field.key === 'location_url' && (
                  <small style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                    Optional. Paste a Google Maps link so students can navigate to the venue.
                  </small>
                )}
              </div>
            ))}
            <button type="submit" className="btn" style={{ marginTop: '0.5rem' }}>🚀 Create Event</button>
          </form>
        </div>
      )}

      {/* ── Edit Event Tab ── */}
      {activeTab === 'edit-event' && editingEvent && (
        <div>
          <button onClick={() => setActiveTab('events')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'inherit', marginBottom: '1rem' }}>
            ← Back to Events
          </button>
          <h3 style={{ marginBottom: '1rem' }}>✏️ Edit Event</h3>
          <form className="booking-form" onSubmit={handleEventSave}>
            {eventFields.map(field => (
              <div className="form-group" key={field.key}>
                <label>{field.label}</label>
                <input
                  type={field.type}
                  className="form-control"
                  placeholder={field.placeholder}
                  value={editingEvent[field.key] || ''}
                  onChange={e => setEditingEvent(prev => ({ ...prev, [field.key]: e.target.value }))}
                  required={field.key !== 'location_url'}
                />
                {field.key === 'location_url' && editingEvent.location_url && (
                  <a href={editingEvent.location_url} target="_blank" rel="noopener noreferrer"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.4rem', color: '#a78bfa', fontSize: '0.8rem', fontWeight: 600 }}>
                    📍 Preview on Maps
                  </a>
                )}
              </div>
            ))}
            <button type="submit" className="btn" style={{ marginTop: '0.5rem' }}>💾 Save Changes</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
