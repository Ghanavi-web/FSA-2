import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';

const BookingForm = ({ event, user, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    department: '',
    tickets: 1
  });

  const [errors, setErrors]           = useState({});
  const [globalError, setGlobalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData]  = useState(null);
  const [paymentStep, setPaymentStep]   = useState(false);
  const [transactionId, setTransactionId] = useState('');

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim())       newErrors.name = 'Name is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim())      newErrors.email = 'Email ID is required';
    else if (!emailRegex.test(formData.email)) newErrors.email = 'Please enter a valid email address';
    if (!formData.department.trim()) newErrors.department = 'Department is required';
    if (formData.tickets < 1)        newErrors.tickets = 'Must book at least 1 ticket';
    else if (formData.tickets > event.availableTickets) newErrors.tickets = `Only ${event.availableTickets} tickets available`;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGlobalError('');
    if (!validate()) return;
    
    const totalAmount = formData.tickets * event.price;
    if (totalAmount > 0) {
      setPaymentStep(true);
      return;
    }
    
    await executeBooking();
  };

  const executeBooking = async () => {
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          department: formData.department,
          ticketsBooked: parseInt(formData.tickets),
          eventId: event.id || event._id,
          transactionId: transactionId || null
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Booking failed');
      setSuccessData(data.booking);
      onSuccess(parseInt(formData.tickets));
      setPaymentStep(false);
    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!transactionId || transactionId.trim().length < 8) {
      setErrors({ transactionId: 'Please enter a valid Transaction ID / UTR.' });
      return;
    }
    setErrors({});
    await executeBooking();
  };

  const resetForm = () => {
    setFormData({ name: user?.name || '', email: user?.email || '', department: '', tickets: 1 });
    setErrors({});
    setGlobalError('');
    setSuccessData(null);
    setPaymentStep(false);
    setTransactionId('');
  };

  // ─── Success / Ticket View ───────────────────────────────────────────────────
  if (successData) {
    // Full detail QR code
    const qrData = JSON.stringify({
      bookingId: successData.id,
      name: successData.name,
      email: successData.email,
      event: successData.eventName || event.name,
      date: successData.eventDate || event.date,
      venue: successData.eventVenue || event.venue,
      department: successData.department,
      ticketsBooked: successData.ticketsBooked,
      totalAmount: `₹${successData.totalAmount}`
    });

    const locationUrl = successData.locationUrl || event.location_url;

    return (
      <div className="success-card" style={{ textAlign: 'center', padding: '2rem', animation: 'fadeIn 0.4s ease-out' }}>
        <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🎉</div>
        <h2 style={{ color: 'var(--primary)', marginBottom: '0.4rem' }}>Booking Confirmed!</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          A confirmation email with your QR ticket has been sent to <strong>{successData.email}</strong>
        </p>

        {/* QR Code */}
        <div style={{ background: '#fff', padding: '1.25rem', borderRadius: '14px', display: 'inline-block', border: '2px solid #e2e8f0', marginBottom: '1.5rem', boxShadow: '0 6px 20px rgba(0,0,0,0.08)' }}>
          <QRCodeSVG value={qrData} size={170} level="H" includeMargin={false} />
          <div style={{ marginTop: '0.6rem', fontSize: '0.72rem', color: '#64748b', fontWeight: 700, letterSpacing: '0.1em' }}>
            TICKET #{successData.id}
          </div>
        </div>

        {/* Details */}
        <div style={{ background: 'rgba(255,255,255,0.04)', padding: '1.25rem 1.5rem', borderRadius: '12px', border: '1px solid var(--card-border)', textAlign: 'left', marginBottom: '1.25rem' }}>
          {[
            { label: '👤 Name',       value: successData.name },
            { label: '✉️ Email',      value: successData.email },
            { label: '🎪 Event',      value: successData.eventName || event.name },
            { label: '📅 Date',       value: successData.eventDate || event.date },
            { label: '📍 Venue',      value: successData.eventVenue || event.venue },
            { label: '🏢 Department', value: successData.department },
            { label: '🎟 Tickets',    value: successData.ticketsBooked },
            { label: '💰 Total Paid', value: `₹${successData.totalAmount}`, highlight: true },
          ].map((row, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '0.45rem', marginBottom: '0.45rem', borderBottom: i < 7 ? '1px solid var(--card-border)' : 'none' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.83rem' }}>{row.label}</span>
              <span style={{ fontWeight: 700, fontSize: '0.9rem', color: row.highlight ? 'var(--primary)' : 'var(--text-main)' }}>{row.value}</span>
            </div>
          ))}
        </div>

        {/* Location button */}
        {locationUrl && (
          <div style={{ marginBottom: '1.25rem' }}>
            <a href={locationUrl} target="_blank" rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1.75rem', borderRadius: '10px', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff', textDecoration: 'none', fontWeight: 700, fontSize: '0.9rem', boxShadow: '0 4px 15px rgba(124,58,237,0.35)', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 20px rgba(124,58,237,0.5)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 15px rgba(124,58,237,0.35)'; }}
            >
              📍 LOCATION
            </a>
          </div>
        )}

        <button className="btn" onClick={resetForm} style={{ width: '100%' }}>
          Book Another Ticket
        </button>
      </div>
    );
  }

  // ─── Booking Form ─────────────────────────────────────────────────────────────
  
  if (paymentStep) {
    const totalAmount = formData.tickets * event.price;
    const upiId = 'ghanavi.official@okicici';
    // Added mc=0000 (merchant code) and mode=02 to encourage UPI apps to show normal bank accounts instead of forcing UPI Lite
    const upiUrl = `upi://pay?pa=${upiId}&pn=IT%20Department%20Events&mc=0000&mode=02&purpose=00&am=${totalAmount}&cu=INR`;

    return (
      <div className="booking-section" style={{ textAlign: 'center' }}>
        <h2 style={{ marginBottom: '0.5rem' }}>Complete Your Payment</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          Scan the QR code below using any UPI app (GPay, PhonePe, Paytm, etc.)
        </p>

        {globalError && <div className="global-error">{globalError}</div>}

        <div style={{ background: '#fff', padding: '1.25rem', borderRadius: '14px', display: 'inline-block', border: '2px solid #e2e8f0', marginBottom: '1rem', boxShadow: '0 6px 20px rgba(0,0,0,0.08)' }}>
          <QRCodeSVG value={upiUrl} size={180} level="H" includeMargin={false} />
        </div>

        <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--primary)', marginBottom: '0.5rem' }}>
          Amount to Pay: ₹{totalAmount}
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          UPI ID: <strong>{upiId}</strong>
        </div>

        <form onSubmit={handlePaymentSubmit} style={{ maxWidth: '300px', margin: '0 auto', textAlign: 'left' }}>
          <div className="form-group">
            <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>12-Digit Transaction ID / UTR</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. 312345678901" 
              value={transactionId} 
              onChange={(e) => setTransactionId(e.target.value)} 
              required
            />
            {errors.transactionId && <span className="error-message">{errors.transactionId}</span>}
          </div>
          
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setPaymentStep(false)} disabled={isSubmitting} style={{ flex: 1, padding: '0.65rem' }}>
              Back
            </button>
            <button type="submit" className="btn" disabled={isSubmitting || !transactionId} style={{ flex: 2, padding: '0.65rem' }}>
              {isSubmitting ? 'Verifying...' : 'Confirm Payment'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="booking-section">
      <h2 style={{ marginBottom: '1rem' }}>Reserve Your Spot</h2>

      {globalError && <div className="global-error">{globalError}</div>}

      <form className="booking-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Name</label>
          <input type="text" name="name" className="form-control" placeholder="Your Name" value={formData.name} onChange={handleChange} />
          {errors.name && <span className="error-message">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label>Email ID</label>
          <input type="email" name="email" className="form-control" placeholder="you@university.edu" value={formData.email} onChange={handleChange} />
          {errors.email && <span className="error-message">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label>Department</label>
          <input type="text" name="department" className="form-control" placeholder="e.g. Information Technology" value={formData.department} onChange={handleChange} />
          {errors.department && <span className="error-message">{errors.department}</span>}
        </div>

        <div className="form-group">
          <label>Number of Tickets</label>
          <input type="number" name="tickets" min="1" max={event.availableTickets} className="form-control" value={formData.tickets} onChange={handleChange} />
          {errors.tickets && <span className="error-message">{errors.tickets}</span>}
        </div>

        {/* Location button in registration form */}
        {event.location_url && (
          <div>
            <a href={event.location_url} target="_blank" rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 1.2rem', borderRadius: '8px', background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.3)', color: '#a78bfa', textDecoration: 'none', fontWeight: 700, fontSize: '0.82rem' }}>
              📍 LOCATION — View on Maps
            </a>
          </div>
        )}

        <button type="submit" className="btn" disabled={isSubmitting || event.availableTickets < 1}>
          {(formData.tickets * event.price) > 0 ? `Proceed to Pay ₹${formData.tickets * event.price}` : 'Book Free Ticket'}
        </button>
      </form>
    </div>
  );
};

export default BookingForm;
