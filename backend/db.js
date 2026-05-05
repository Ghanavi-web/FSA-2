const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'Ghxnxvi@965218'
};

const DBNAME = 'event_booking';

async function initializeDb() {
  // 1. Connect first without specific DB to ensure creation
  const connection = await mysql.createConnection(dbConfig);
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${DBNAME}\``);
  await connection.end();

  // 2. Initialize the pool connected to event_booking
  const pool = mysql.createPool({
    ...dbConfig,
    database: DBNAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  // 3. Setup Tables
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      isAdmin BOOLEAN NOT NULL DEFAULT FALSE
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS events (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      department VARCHAR(255) NOT NULL,
      date VARCHAR(255) NOT NULL,
      venue VARCHAR(255) NOT NULL,
      price DECIMAL(10,2) NOT NULL,
      availableTickets INT NOT NULL,
      location_url VARCHAR(500) DEFAULT NULL
    );
  `);

  // Add location_url column if it doesn't exist (for existing DBs)
  try {
    await pool.query(`ALTER TABLE events ADD COLUMN location_url VARCHAR(500) DEFAULT NULL`);
    console.log('Added location_url column to events table.');
  } catch (err) {
    // Column already exists — ignore
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      userId INT NOT NULL,
      eventId INT NOT NULL,
      ticketsBooked INT NOT NULL,
      totalAmount DECIMAL(10,2) NOT NULL,
      department VARCHAR(255),
      transactionId VARCHAR(255) DEFAULT NULL,
      FOREIGN KEY (userId) REFERENCES users(id),
      FOREIGN KEY (eventId) REFERENCES events(id)
    );
  `);

  // Add transactionId column if it doesn't exist (for existing DBs)
  try {
    await pool.query(`ALTER TABLE bookings ADD COLUMN transactionId VARCHAR(255) DEFAULT NULL`);
    console.log('Added transactionId column to bookings table.');
  } catch (err) {
    // Column already exists — ignore
  }

  // 4. Default Seed Data
  const [rows] = await pool.query('SELECT COUNT(*) as count FROM events');
  if (rows[0].count === 0) {
    await pool.query(`
      INSERT INTO events (name, department, date, venue, price, availableTickets, location_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      'Annual Tech Symposium',
      'Information Technology',
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      'Main Auditorium',
      500.00,
      100,
      'https://maps.google.com/?q=Main+Auditorium'
    ]);
    console.log('Default event seeded in MySQL database.');
  }

  return pool;
}

module.exports = { initializeDb };
