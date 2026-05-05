const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const QRCode = require('qrcode');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();
const { initializeDb } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_123';

// ─── Nodemailer Transporter ──────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ─── Gemini AI Client ────────────────────────────────────────────────────────
let genAI;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// ─── In-Memory OTP Store (otpStore[email] = { otp, expiresAt }) ─────────────
const otpStore = {};

let db;

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'Access denied. No token provided.' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid or expired token.' });
    req.user = user;
    next();
  });
};

// Admin-only Middleware
const isAdminMiddleware = (req, res, next) => {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({ message: 'Faculty access required.' });
  }
  next();
};

// ─── Helper: Send Booking Confirmation Email with QR ─────────────────────────
async function sendBookingConfirmationEmail({ toEmail, name, event, ticketsBooked, totalAmount, department, bookingId, locationUrl }) {
  try {
    // Build QR data with all participant details
    const qrData = JSON.stringify({
      bookingId,
      name,
      email: toEmail,
      event: event.name,
      date: event.date,
      venue: event.venue,
      department,
      ticketsBooked,
      totalAmount: `₹${totalAmount}`
    });

    // Generate QR as base64 PNG
    const qrBase64 = await QRCode.toDataURL(qrData, { width: 200, margin: 2, color: { dark: '#1e1b4b', light: '#ffffff' } });
    const qrBuffer = Buffer.from(qrBase64.split(',')[1], 'base64');

    const locationButton = locationUrl
      ? `<a href="${locationUrl}" style="display:inline-block;background:#8b5cf6;color:#fff;padding:0.6rem 1.5rem;border-radius:8px;text-decoration:none;font-weight:700;margin-top:0.5rem;">📍 View Location on Maps</a>`
      : '';

    await transporter.sendMail({
      from: `"IT Dept Events" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: `🎉 Booking Confirmed — ${event.name}`,
      html: `
        <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:560px;margin:auto;background:#0f111a;color:#f8fafc;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.1);">
          <!-- Header -->
          <div style="background:linear-gradient(135deg,#7c3aed,#4f46e5);padding:2rem;text-align:center;">
            <div style="font-size:2.5rem;margin-bottom:0.5rem;">🎟️</div>
            <h1 style="margin:0;font-size:1.6rem;color:#fff;">Booking Confirmed!</h1>
            <p style="margin:0.4rem 0 0;color:rgba(255,255,255,0.8);font-size:0.9rem;">Your ticket for <strong>${event.name}</strong> is ready.</p>
          </div>

          <!-- Body -->
          <div style="padding:2rem;">
            <p style="color:#94a3b8;margin-bottom:1.5rem;">Hi <strong style="color:#f8fafc;">${name}</strong>, your registration has been confirmed. Please present this QR code at the event venue.</p>

            <!-- QR Code -->
            <div style="text-align:center;margin-bottom:1.5rem;">
              <div style="display:inline-block;background:#fff;padding:1rem;border-radius:12px;">
                <img src="cid:qr_ticket" alt="QR Ticket" width="180" style="display:block;" />
              </div>
              <div style="margin-top:0.5rem;font-size:0.8rem;color:#64748b;font-weight:600;letter-spacing:0.1em;">TICKET #${bookingId}</div>
            </div>

            <!-- Details Table -->
            <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:1.25rem;margin-bottom:1.5rem;">
              <table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
                <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
                  <td style="padding:0.6rem 0;color:#94a3b8;width:40%;">👤 Name</td>
                  <td style="padding:0.6rem 0;font-weight:600;">${name}</td>
                </tr>
                <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
                  <td style="padding:0.6rem 0;color:#94a3b8;">🎪 Event</td>
                  <td style="padding:0.6rem 0;font-weight:600;">${event.name}</td>
                </tr>
                <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
                  <td style="padding:0.6rem 0;color:#94a3b8;">📅 Date</td>
                  <td style="padding:0.6rem 0;font-weight:600;">${event.date}</td>
                </tr>
                <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
                  <td style="padding:0.6rem 0;color:#94a3b8;">📍 Venue</td>
                  <td style="padding:0.6rem 0;font-weight:600;">${event.venue}</td>
                </tr>
                <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
                  <td style="padding:0.6rem 0;color:#94a3b8;">🏢 Department</td>
                  <td style="padding:0.6rem 0;font-weight:600;">${department}</td>
                </tr>
                <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
                  <td style="padding:0.6rem 0;color:#94a3b8;">🎟 Tickets</td>
                  <td style="padding:0.6rem 0;font-weight:600;">${ticketsBooked}</td>
                </tr>
                <tr>
                  <td style="padding:0.6rem 0;color:#94a3b8;">💰 Total Paid</td>
                  <td style="padding:0.6rem 0;font-weight:700;color:#a78bfa;font-size:1rem;">₹${totalAmount}</td>
                </tr>
              </table>
            </div>

            <!-- Location Button -->
            <div style="text-align:center;margin-bottom:1.5rem;">
              ${locationButton}
            </div>

            <p style="color:#64748b;font-size:0.8rem;text-align:center;">This ticket is valid for ${ticketsBooked} person(s). Please don't share this email. — IT Department Events</p>
          </div>
        </div>
      `,
      attachments: [
        {
          filename: `ticket-${bookingId}.png`,
          content: qrBuffer,
          cid: 'qr_ticket'
        }
      ]
    });
    console.log(`Confirmation email sent to ${toEmail}`);
  } catch (err) {
    console.error('Email send error:', err.message);
  }
}

initializeDb().then(pool => {
  db = pool;
  console.log('MySQL Database initialized and connected.');

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize MySQL database:', err);
});

// ─── Admin Setup Route — create an admin account ─────────────────────────────
app.post('/admin/setup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const [existing] = await db.query('SELECT id, isAdmin FROM users WHERE email = ?', [email]);
    const hashed = await bcrypt.hash(password, 10);

    if (existing.length > 0) {
      await db.query('UPDATE users SET isAdmin = TRUE, password = ?, name = ? WHERE email = ?', [hashed, name, email]);
      const [updated] = await db.query('SELECT id, name, email, isAdmin FROM users WHERE email = ?', [email]);
      const token = jwt.sign({ id: updated[0].id, name: updated[0].name, email: updated[0].email, isAdmin: true }, JWT_SECRET, { expiresIn: '1h' });
      return res.json({ message: 'Account updated and promoted to faculty.', token, user: { ...updated[0], isAdmin: true } });
    }

    const [result] = await db.query(
      'INSERT INTO users (name, email, password, isAdmin) VALUES (?, ?, ?, TRUE)',
      [name, email, hashed]
    );
    const token = jwt.sign({ id: result.insertId, name, email, isAdmin: true }, JWT_SECRET, { expiresIn: '1h' });
    res.status(201).json({ message: 'Faculty account created successfully!', token, user: { id: result.insertId, name, email, isAdmin: true } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Send OTP Route ───────────────────────────────────────────────────────────
app.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required.' });

    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Student with this email already exists.' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore[email] = { otp, expiresAt: Date.now() + 10 * 60 * 1000 };

    await transporter.sendMail({
      from: `"IT Dept Events" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: '🔐 Your OTP for IT Department Event Registration',
      html: `
        <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:2rem;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;">
          <h2 style="color:#6366f1;margin-bottom:0.5rem;">IT Department Events</h2>
          <p style="color:#475569;">Use the OTP below to verify your email and create your student account.</p>
          <div style="font-size:2.5rem;font-weight:900;letter-spacing:0.35em;text-align:center;color:#1e293b;background:#fff;border:2px dashed #6366f1;border-radius:10px;padding:1rem;margin:1.5rem 0;">${otp}</div>
          <p style="color:#94a3b8;font-size:0.85rem;">This OTP expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
        </div>
      `,
    });

    res.json({ message: 'OTP sent successfully. Please check your email.' });
  } catch (err) {
    console.error('Email send error:', err);
    res.status(500).json({ message: 'Failed to send OTP. Check your email configuration.', error: err.message });
  }
});

// ─── Verify OTP Route ─────────────────────────────────────────────────────────
app.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp) return res.status(400).json({ message: 'Email and OTP are required.' });

    const record = otpStore[email];
    if (!record) return res.status(400).json({ message: 'No OTP found for this email. Please request a new one.' });
    if (Date.now() > record.expiresAt) {
      delete otpStore[email];
      return res.status(400).json({ message: 'OTP has expired. Please request a new one.' });
    }
    if (record.otp !== otp) return res.status(400).json({ message: 'Invalid OTP. Please try again.' });

    delete otpStore[email];
    res.json({ message: 'OTP verified successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── User Registration Route ──────────────────────────────────────────────────
app.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const [existingUsers] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return res.status(400).json({ message: 'Student with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await db.query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword]
    );

    res.status(201).json({ message: 'Student registered successfully!', userId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── User Login Route ─────────────────────────────────────────────────────────
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    const user = users[0];
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    const token = jwt.sign({ id: user.id, name: user.name, email: user.email, isAdmin: !!user.isAdmin }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ message: 'Login successful', token, user: { id: user.id, name: user.name, email: user.email, isAdmin: !!user.isAdmin } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Get Event Route (Public) ─────────────────────────────────────────────────
app.get('/event', async (req, res) => {
  try {
    const [events] = await db.query('SELECT * FROM events LIMIT 1');
    if (events.length === 0) return res.status(404).json({ message: 'Event not found' });
    res.json(events[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Get All Events Route (Public) ───────────────────────────────────────────
app.get('/events', async (req, res) => {
  try {
    const [events] = await db.query('SELECT * FROM events ORDER BY date ASC');
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// ─── Verify Ticket Route (Public) — for QR Scanner ───────────────────────────
app.get('/verify-ticket/:id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT b.id, b.ticketsBooked, b.totalAmount, b.department,
             u.name, u.email,
             e.name AS eventName, e.date, e.venue, e.location_url
      FROM bookings b
      JOIN users u ON b.userId = u.id
      JOIN events e ON b.eventId = e.id
      WHERE b.id = ?
    `, [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({ valid: false, message: 'Ticket not found.' });
    }
    res.json({ valid: true, booking: rows[0] });
  } catch (err) {
    res.status(500).json({ valid: false, message: 'Server error', error: err.message });
  }
});

// ─── Book Ticket Route (Protected) ───────────────────────────────────────────
app.post('/book', authenticateToken, async (req, res) => {
  const connection = await db.getConnection();
  try {
    const { department, ticketsBooked, eventId, transactionId } = req.body;
    const userId = req.user.id;

    if (!department || !ticketsBooked || !eventId) {
      return res.status(400).json({ message: 'Department, ticketsBooked, and eventId are required.' });
    }

    if (ticketsBooked <= 0) {
      return res.status(400).json({ message: 'Invalid ticket count.' });
    }

    await connection.beginTransaction();

    const [events] = await connection.query('SELECT * FROM events WHERE id = ?', [eventId]);
    if (events.length === 0) throw new Error('Event not found');
    const event = events[0];

    if (ticketsBooked > event.availableTickets) throw new Error('Not enough tickets available');

    const totalAmount = ticketsBooked * event.price;

    const [bookingResult] = await connection.query(
      'INSERT INTO bookings (userId, eventId, ticketsBooked, totalAmount, department, transactionId) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, eventId, ticketsBooked, totalAmount, department, transactionId || null]
    );

    await connection.query(
      'UPDATE events SET availableTickets = availableTickets - ? WHERE id = ?',
      [ticketsBooked, eventId]
    );

    await connection.commit();

    // Fetch user details
    const [users] = await db.query('SELECT name, email FROM users WHERE id = ?', [userId]);
    const userName = users[0].name;
    const userEmail = users[0].email;

    // Send confirmation email asynchronously (don't block response)
    sendBookingConfirmationEmail({
      toEmail: userEmail,
      name: userName,
      event,
      ticketsBooked,
      totalAmount,
      department,
      bookingId: bookingResult.insertId,
      locationUrl: event.location_url
    });

    res.status(201).json({
      message: 'Booking successful',
      booking: {
        id: bookingResult.insertId,
        name: userName,
        email: userEmail,
        department,
        ticketsBooked,
        totalAmount,
        eventId,
        eventName: event.name,
        eventDate: event.date,
        eventVenue: event.venue,
        locationUrl: event.location_url
      }
    });

  } catch (err) {
    await connection.rollback();
    res.status(400).json({ message: err.message || 'Booking error occurred.' });
  } finally {
    connection.release();
  }
});

// ─── Gemini Chat Route ────────────────────────────────────────────────────────
app.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ message: 'Message is required.' });

    if (!genAI) {
      return res.status(503).json({ reply: 'AI assistant is not configured. Please add GEMINI_API_KEY to .env.' });
    }
    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });
    const systemContext = `You are a helpful virtual assistant for the IT Department Event Booking System at a college. 
    You help students and faculty with questions about:
    - How to register/login and book event tickets
    - Event information, dates, venues
    - QR ticket scanning and verification
    - Faculty dashboard features (adding/editing events)
    - Technical issues with the platform
    Keep responses concise (2-3 sentences max), friendly and helpful. 
    Always refer to currency as Indian Rupees (₹).`;

    const result = await model.generateContent(`${systemContext}\n\nUser: ${message}`);
    const reply = result.response.text();

    res.json({ reply });
  } catch (err) {
    console.error('Gemini error full object:', err);
    res.status(500).json({ reply: 'Sorry, I had trouble connecting to the AI. Please try again!' });
  }
});

// ─── Admin Routes ─────────────────────────────────────────────────────────────

// GET /admin/bookings — All bookings with user + event info
app.get('/admin/bookings', authenticateToken, isAdminMiddleware, async (req, res) => {
  try {
    const [bookings] = await db.query(`
      SELECT b.id, u.name, u.email, e.name AS eventName, b.ticketsBooked, b.totalAmount, b.department
      FROM bookings b
      JOIN users u ON b.userId = u.id
      JOIN events e ON b.eventId = e.id
      ORDER BY b.id DESC
    `);
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /admin/users — All registered users
app.get('/admin/users', authenticateToken, isAdminMiddleware, async (req, res) => {
  try {
    const [users] = await db.query('SELECT id, name, email, isAdmin FROM users ORDER BY id DESC');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// GET /admin/events — All events
app.get('/admin/events', authenticateToken, isAdminMiddleware, async (req, res) => {
  try {
    const [events] = await db.query('SELECT * FROM events ORDER BY date ASC');
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// POST /admin/events — Create a new event
app.post('/admin/events', authenticateToken, isAdminMiddleware, async (req, res) => {
  try {
    const { name, department, date, venue, price, availableTickets, location_url } = req.body;
    if (!name || !department || !date || !venue || price == null || !availableTickets) {
      return res.status(400).json({ message: 'All event fields are required.' });
    }
    const [result] = await db.query(
      'INSERT INTO events (name, department, date, venue, price, availableTickets, location_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, department, date, venue, price, availableTickets, location_url || null]
    );
    res.status(201).json({ message: 'Event created successfully!', eventId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /admin/events/:id — Update event details
app.put('/admin/events/:id', authenticateToken, isAdminMiddleware, async (req, res) => {
  try {
    const { name, department, date, venue, price, availableTickets, location_url } = req.body;
    await db.query(
      'UPDATE events SET name=?, department=?, date=?, venue=?, price=?, availableTickets=?, location_url=? WHERE id=?',
      [name, department, date, venue, price, availableTickets, location_url || null, req.params.id]
    );
    res.json({ message: 'Event updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// DELETE /admin/events/:id — Delete event
app.delete('/admin/events/:id', authenticateToken, isAdminMiddleware, async (req, res) => {
  try {
    await db.query('DELETE FROM events WHERE id=?', [req.params.id]);
    res.json({ message: 'Event deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PATCH /admin/users/:id/promote — Grant admin to a user
app.patch('/admin/users/:id/promote', authenticateToken, isAdminMiddleware, async (req, res) => {
  try {
    await db.query('UPDATE users SET isAdmin = TRUE WHERE id = ?', [req.params.id]);
    res.json({ message: 'Student promoted to faculty.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});
