import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:5000';

const AdminPage = ({ user }) => {
  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (user?.isAdmin) {
      fetchAll();
    }
  }, [user]);

  const fetchAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [bRes, uRes, eRes] = await Promise.all([
        fetch(`${API}/admin/bookings`, { headers }),
        fetch(`${API}/admin/users`, { headers }),
        fetch(`${API}/admin/events`, { headers }),
      ]);
      setBookings(await bRes.json());
      setUsers(await uRes.json());
      setEvents(await eRes.json());
    } catch (err) {
      setError('Failed to load faculty data.');
    } finally {
      setLoading(false);
    }
  };

  const handlePromote = async (userId) => {
    try {
      const res = await fetch(`${API}/admin/users/${userId}/promote`, { method: 'PATCH', headers });
      const data = await res.json();
      setSuccessMsg(data.message);
      fetchAll();
    } catch {
      setError('Failed to promote student.');
    }
  };

  const handleEditEvent = (evt) => {
    setEditingEvent({ ...evt });
    setActiveTab('edit-event');
  };

  const handleEventSave = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API}/admin/events/${editingEvent.id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify(editingEvent)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setSuccessMsg(data.message);
      setActiveTab('events');
      fetchAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const tabStyle = (tab) => ({
    padding: '0.6rem 1.4rem',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontWeight: 600,
    fontSize: '0.9rem',
    transition: 'all 0.2s',
    background: activeTab === tab ? 'var(--primary)' : 'transparent',
    color: activeTab === tab ? '#fff' : 'var(--text-muted)',
    borderBottom: activeTab === tab ? 'none' : '1px solid transparent',
  });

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

      {error && <div className="global-error" style={{ marginBottom: '1rem' }}>{error}</div>}
      {successMsg && (
        <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: 'var(--success)', padding: '0.75rem 1rem', borderRadius: '10px', marginBottom: '1rem' }}>
          {successMsg}
        </div>
      )}

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', background: 'var(--card-bg)', padding: '0.5rem', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
        {['bookings', 'students', 'events'].map(tab => (
          <button key={tab} style={tabStyle(tab)} onClick={() => { setActiveTab(tab === 'students' ? 'users' : tab); setSuccessMsg(''); setError(''); }}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* ── Bookings Tab ── */}
      {activeTab === 'bookings' && (
        <div>
          <h3 style={{ marginBottom: '1rem' }}>All Bookings ({bookings.length})</h3>
          {bookings.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No bookings yet.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--card-border)' }}>
                    {['#', 'Name', 'Email', 'Event', 'Tickets', 'Total'].map(h => (
                      <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b, i) => (
                    <tr key={b.id} style={{ borderBottom: '1px solid var(--card-border)', transition: 'background 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '0.75rem 1rem' }}>{i + 1}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>{b.name}</td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>{b.email}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>{b.eventName}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>{b.ticketsBooked}</td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--primary)', fontWeight: 700 }}>${b.totalAmount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── Users Tab ── */}
      {activeTab === 'users' && (
        <div>
          <h3 style={{ marginBottom: '1rem' }}>Registered Students ({users.length})</h3>
          {users.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No students registered.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--card-border)' }}>
                    {['#', 'Name', 'Email', 'Role', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--card-border)', transition: 'background 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '0.75rem 1rem' }}>{i + 1}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>{u.name}</td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>{u.email}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span style={{
                          padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700,
                          background: u.isAdmin ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.05)',
                          color: u.isAdmin ? 'var(--primary)' : 'var(--text-muted)'
                        }}>
                          {u.isAdmin ? 'Faculty' : 'Student'}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        {!u.isAdmin && (
                          <button onClick={() => handlePromote(u.id)}
                            style={{ background: 'transparent', border: '1px solid var(--primary)', color: 'var(--primary)', padding: '0.3rem 0.75rem', borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.8rem' }}>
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
          <h3 style={{ marginBottom: '1rem' }}>Events ({events.length})</h3>
          {events.map(evt => (
            <div key={evt.id} style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', padding: '1.25rem', borderRadius: '12px', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{evt.name}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                  {evt.department} · {evt.venue} · ${evt.price} · {evt.availableTickets} tickets left
                </div>
              </div>
              <button onClick={() => handleEditEvent(evt)}
                style={{ background: 'var(--primary)', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>
                Edit
              </button>
            </div>
          ))}
        </div>
      )}

      {/* ── Edit Event Inline Form ── */}
      {activeTab === 'edit-event' && editingEvent && (
        <div>
          <button onClick={() => setActiveTab('events')} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'inherit', marginBottom: '1rem' }}>
            ← Back to Events
          </button>
          <h3 style={{ marginBottom: '1rem' }}>Edit Event</h3>
          <form className="booking-form" onSubmit={handleEventSave}>
            {[
              { label: 'Event Name', key: 'name', type: 'text' },
              { label: 'Department', key: 'department', type: 'text' },
              { label: 'Venue', key: 'venue', type: 'text' },
              { label: 'Date', key: 'date', type: 'text' },
              { label: 'Price ($)', key: 'price', type: 'number' },
              { label: 'Available Tickets', key: 'availableTickets', type: 'number' },
            ].map(field => (
              <div className="form-group" key={field.key}>
                <label>{field.label}</label>
                <input
                  type={field.type}
                  className="form-control"
                  value={editingEvent[field.key] || ''}
                  onChange={e => setEditingEvent(prev => ({ ...prev, [field.key]: e.target.value }))}
                  required
                />
              </div>
            ))}
            <button type="submit" className="btn" style={{ marginTop: '0.5rem' }}>Save Changes</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
