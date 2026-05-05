import React, { useState, useRef, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

const API = 'http://localhost:5000';

const QRScannerPage = () => {
  const [manualId, setManualId] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [mode, setMode] = useState('manual'); // 'manual' | 'camera'
  const scannerRef = useRef(null);
  const html5QrRef = useRef(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (html5QrRef.current) {
        html5QrRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const verifyTicket = async (id) => {
    const bookingId = String(id).trim();
    if (!bookingId) { setError('Please enter a booking ID.'); return; }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch(`${API}/verify-ticket/${bookingId}`);
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setError(data.message || 'Ticket not found.');
      } else {
        setResult(data.booking);
      }
    } catch {
      setError('Network error. Please check connection.');
    } finally {
      setLoading(false);
    }
  };

  const startCamera = async () => {
    setScanning(true);
    setError('');
    setResult(null);
    try {
      const html5QrCode = new Html5Qrcode('qr-reader');
      html5QrRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          // Try to parse QR data (JSON) or treat as plain booking ID
          try {
            const parsed = JSON.parse(decodedText);
            if (parsed.bookingId) {
              verifyTicket(parsed.bookingId);
            } else {
              setError('QR code does not contain a valid booking ID.');
            }
          } catch {
            // Plain text — try as booking ID directly
            verifyTicket(decodedText);
          }
          html5QrCode.stop().catch(() => {});
          setScanning(false);
        },
        () => {} // ignore scan errors
      );
    } catch (err) {
      setError('Camera access denied or not available on this device.');
      setScanning(false);
    }
  };

  const stopCamera = async () => {
    if (html5QrRef.current) {
      await html5QrRef.current.stop().catch(() => {});
      html5QrRef.current = null;
    }
    setScanning(false);
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', padding: '2rem 1rem' }}>
      <h1 style={{ marginBottom: '0.4rem' }}>
        <span className="gradient-text">QR</span> Ticket Scanner
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
        Scan or enter a booking ID to verify attendee details at the event entrance.
      </p>

      {/* Mode Toggle */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', background: 'var(--card-bg)', padding: '0.4rem', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
        {['manual', 'camera'].map(m => (
          <button key={m} onClick={() => { setMode(m); setResult(null); setError(''); stopCamera(); }}
            style={{ flex: 1, padding: '0.6rem 1rem', borderRadius: '8px', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: '0.9rem', transition: 'all 0.2s', background: mode === m ? 'var(--primary)' : 'transparent', color: mode === m ? '#fff' : 'var(--text-muted)' }}>
            {m === 'manual' ? '⌨️ Manual Entry' : '📷 Camera Scan'}
          </button>
        ))}
      </div>

      {/* Manual Entry */}
      {mode === 'manual' && (
        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px', padding: '2rem' }}>
          <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Booking ID</label>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. 42"
              value={manualId}
              onChange={e => setManualId(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && verifyTicket(manualId)}
              style={{ flex: 1 }}
            />
            <button
              onClick={() => verifyTicket(manualId)}
              disabled={loading}
              className="btn"
              style={{ marginTop: 0, padding: '0 1.5rem', whiteSpace: 'nowrap' }}
            >
              {loading ? '⏳' : '✅ Verify'}
            </button>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.75rem' }}>
            Enter the numeric booking ID printed below the QR code on the ticket.
          </p>
        </div>
      )}

      {/* Camera Scan */}
      {mode === 'camera' && (
        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px', padding: '2rem', textAlign: 'center' }}>
          <div id="qr-reader" ref={scannerRef} style={{ width: '100%', maxWidth: '300px', margin: '0 auto 1rem', borderRadius: '12px', overflow: 'hidden' }} />
          {!scanning ? (
            <button onClick={startCamera} className="btn" style={{ marginTop: 0 }}>
              📷 Start Camera
            </button>
          ) : (
            <button onClick={stopCamera} className="btn btn-secondary" style={{ marginTop: 0 }}>
              ⏹ Stop Camera
            </button>
          )}
          <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '1rem' }}>
            Point the camera at the attendee's QR ticket to verify automatically.
          </p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ marginTop: '1.25rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171', padding: '1rem 1.25rem', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '1.2rem' }}>❌</span> {error}
        </div>
      )}

      {/* Valid Ticket Result */}
      {result && (
        <div style={{ marginTop: '1.5rem', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: '16px', overflow: 'hidden', animation: 'fadeIn 0.4s ease-out' }}>
          {/* Status Header */}
          <div style={{ background: 'linear-gradient(135deg,rgba(16,185,129,0.2),rgba(16,185,129,0.05))', padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '2rem' }}>✅</span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#34d399' }}>Valid Ticket</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Booking #{result.id} — Verified</div>
            </div>
          </div>

          {/* Details */}
          <div style={{ padding: '1.5rem' }}>
            {[
              { icon: '👤', label: 'Participant', value: result.name },
              { icon: '✉️', label: 'Email', value: result.email },
              { icon: '🎪', label: 'Event', value: result.eventName },
              { icon: '📅', label: 'Date', value: result.date },
              { icon: '📍', label: 'Venue', value: result.venue },
              { icon: '🏢', label: 'Department', value: result.department },
              { icon: '🎟', label: 'Tickets', value: result.ticketsBooked },
              { icon: '💰', label: 'Amount', value: `₹${result.totalAmount}` },
            ].map((row, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.55rem 0', borderBottom: i < 7 ? '1px solid var(--card-border)' : 'none' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{row.icon} {row.label}</span>
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{row.value}</span>
              </div>
            ))}

            {result.location_url && (
              <div style={{ marginTop: '1.25rem', textAlign: 'center' }}>
                <a href={result.location_url} target="_blank" rel="noopener noreferrer"
                  style={{ display: 'inline-block', padding: '0.65rem 1.5rem', borderRadius: '10px', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: '0.9rem', boxShadow: '0 4px 15px rgba(124,58,237,0.3)' }}>
                  📍 View Location on Maps
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default QRScannerPage;
