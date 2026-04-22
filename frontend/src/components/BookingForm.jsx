import React, { useState } from 'react';

const BookingForm = ({ event, user, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    department: '',
    tickets: 1
  });

  const [errors, setErrors] = useState({});
  const [globalError, setGlobalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successData, setSuccessData] = useState(null);

  const validate = () => {
    const newErrors = {};
    
    // Name validation
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email ID is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Department validation
    if (!formData.department.trim()) {
      newErrors.department = 'Department is required';
    }
    
    // Tickets validation
    if (formData.tickets < 1) {
      newErrors.tickets = 'Must book at least 1 ticket';
    } else if (formData.tickets > event.availableTickets) {
      newErrors.tickets = `Only ${event.availableTickets} tickets available`;
    }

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
    
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/book', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          department: formData.department,
          ticketsBooked: parseInt(formData.tickets),
          eventId: event.id || event._id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Booking failed');
      }

      setSuccessData(data.booking);
      onSuccess(parseInt(formData.tickets)); 
    } catch (err) {
      setGlobalError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({ 
      name: user?.name || '', 
      email: user?.email || '', 
      department: '', 
      tickets: 1 
    });
    setErrors({});
    setGlobalError('');
    setSuccessData(null);
  };

  if (successData) {
    return (
      <div className="success-card">
        <div className="success-icon">🎉</div>
        <h2>Booking Confirmed!</h2>
        <div className="success-details">
          <p><span>Name:</span> <span>{formData.name}</span></p>
          <p><span>Event:</span> <span>{event.name}</span></p>
          <p><span>Tickets:</span> <span>{successData.ticketsBooked}</span></p>
          <p><span>Total Paid:</span> <span>${successData.totalAmount}</span></p>
        </div>
        <button className="btn" onClick={resetForm}>Book Another Ticket</button>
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
          <input 
            type="text" 
            name="name"
            className="form-control" 
            placeholder="Your Name"
            value={formData.name} 
            onChange={handleChange} 
          />
          {errors.name && <span className="error-message">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label>Email ID</label>
          <input 
            type="email" 
            name="email"
            className="form-control" 
            placeholder="you@university.edu"
            value={formData.email} 
            onChange={handleChange} 
          />
          {errors.email && <span className="error-message">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label>Department</label>
          <input 
            type="text" 
            name="department" 
            className="form-control" 
            placeholder="e.g. Engineering"
            value={formData.department} 
            onChange={handleChange} 
          />
          {errors.department && <span className="error-message">{errors.department}</span>}
        </div>

        <div className="form-group">
          <label>Number of Tickets</label>
          <input 
            type="number" 
            name="tickets" 
            min="1"
            max={event.availableTickets}
            className="form-control" 
            value={formData.tickets} 
            onChange={handleChange} 
          />
          {errors.tickets && <span className="error-message">{errors.tickets}</span>}
        </div>

        <button 
          type="submit" 
          className="btn" 
          disabled={isSubmitting || event.availableTickets < 1}
        >
          {isSubmitting ? 'Processing...' : `Pay $${(formData.tickets * event.price) || 0}`}
        </button>
      </form>
    </div>
  );
};

export default BookingForm;
