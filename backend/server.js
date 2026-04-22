const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const { initializeDb } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_123';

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

initializeDb().then(pool => {
  db = pool;
  console.log('MySQL Database initialized and connected.');

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize MySQL database:', err);
});

// Admin Setup Route — create an admin account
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
      // Update existing user to admin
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

// User Registration Route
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

// User Login Route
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

// Get Event Route (Public)
app.get('/event', async (req, res) => {
  try {
    const [events] = await db.query('SELECT * FROM events LIMIT 1');
    if (events.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(events[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get All Events Route (Public)
app.get('/events', async (req, res) => {
  try {
    const [events] = await db.query('SELECT * FROM events ORDER BY date ASC');
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Book Ticket Route (Protected)
app.post('/book', authenticateToken, async (req, res) => {
  const connection = await db.getConnection();
  try {
    const { department, ticketsBooked, eventId } = req.body;
    const userId = req.user.id;

    // Validation
    if (!department || !ticketsBooked || !eventId) {
      return res.status(400).json({ message: 'Department, ticketsBooked, and eventId are required.' });
    }

    if (ticketsBooked <= 0) {
      return res.status(400).json({ message: 'Invalid ticket count.' });
    }

    await connection.beginTransaction();

    const [events] = await connection.query('SELECT * FROM events WHERE id = ?', [eventId]);
    if (events.length === 0) {
      throw new Error('Event not found');
    }
    const event = events[0];

    if (ticketsBooked > event.availableTickets) {
      throw new Error('Not enough tickets available');
    }

    const totalAmount = ticketsBooked * event.price;

    const [bookingResult] = await connection.query(
      'INSERT INTO bookings (userId, eventId, ticketsBooked, totalAmount, department) VALUES (?, ?, ?, ?, ?)',
      [userId, eventId, ticketsBooked, totalAmount, department]
    );

    await connection.query(
      'UPDATE events SET availableTickets = availableTickets - ? WHERE id = ?',
      [ticketsBooked, eventId]
    );

    await connection.commit();

    // Fetch user details for confirmation info
    const [users] = await db.query('SELECT name, email FROM users WHERE id = ?', [userId]);

    res.status(201).json({
      message: 'Booking successful',
      booking: {
        id: bookingResult.insertId,
        name: users[0].name,
        email: users[0].email,
        department,
        ticketsBooked,
        totalAmount,
        eventId
      }
    });

  } catch (err) {
    await connection.rollback();
    res.status(400).json({ message: err.message || 'Booking error occurred.' });
  } finally {
    connection.release();
  }
});
// ─── Admin Routes ───────────────────────────────────────────────────────────

// GET /admin/bookings — All bookings with user + event info
app.get('/admin/bookings', authenticateToken, isAdminMiddleware, async (req, res) => {
  try {
    const [bookings] = await db.query(`
      SELECT b.id, u.name, u.email, e.name AS eventName, b.ticketsBooked, b.totalAmount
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
    const [events] = await db.query('SELECT * FROM events');
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /admin/events/:id — Update event details
app.put('/admin/events/:id', authenticateToken, isAdminMiddleware, async (req, res) => {
  try {
    const { name, department, date, venue, price, availableTickets } = req.body;
    await db.query(
      'UPDATE events SET name=?, department=?, date=?, venue=?, price=?, availableTickets=? WHERE id=?',
      [name, department, date, venue, price, availableTickets, req.params.id]
    );
    res.json({ message: 'Event updated successfully.' });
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
