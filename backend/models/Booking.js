const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  department: { type: String, required: true },
  ticketsBooked: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true }
});

module.exports = mongoose.model('Booking', bookingSchema);
