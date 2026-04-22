import React from 'react';

const EventDetails = ({ event }) => {
  if (!event) return null;

  const dateStr = new Date(event.date).toLocaleDateString(undefined, { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="event-details">
      <div>
        <h1 className="gradient-text">{event.name}</h1>
        <span className="tickets-tag">
          {event.availableTickets > 0 
            ? `${event.availableTickets} Tickets Available` 
            : 'Sold Out'}
        </span>
      </div>
      
      <div className="detail-item">
        <span className="detail-label">Department</span>
        <span className="detail-value">{event.department}</span>
      </div>
      
      <div className="detail-item">
        <span className="detail-label">Date & Time</span>
        <span className="detail-value">{dateStr}</span>
      </div>
      
      <div className="detail-item">
        <span className="detail-label">Venue</span>
        <span className="detail-value">{event.venue}</span>
      </div>
      
      <div className="detail-item">
        <span className="detail-label">Ticket Price</span>
        <span className="detail-value price-tag">${event.price}</span>
      </div>
    </div>
  );
};

export default EventDetails;
