const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');

// ── Edit these credentials as you like ──
const ADMIN_NAME     = 'Admin';
const ADMIN_EMAIL    = 'admin@event.com';
const ADMIN_PASSWORD = 'admin123';
// ────────────────────────────────────────

async function createAdmin() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Ghxnxvi@965218',
    database: 'event_booking',
  });

  const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);

  // Insert or update if email already exists
  const [existing] = await connection.query('SELECT id FROM users WHERE email = ?', [ADMIN_EMAIL]);

  if (existing.length > 0) {
    await connection.query(
      'UPDATE users SET isAdmin = TRUE, password = ? WHERE email = ?',
      [hashed, ADMIN_EMAIL]
    );
    console.log(`✅ Existing user "${ADMIN_EMAIL}" promoted to admin.`);
  } else {
    await connection.query(
      'INSERT INTO users (name, email, password, isAdmin) VALUES (?, ?, ?, TRUE)',
      [ADMIN_NAME, ADMIN_EMAIL, hashed]
    );
    console.log(`✅ Admin user created!`);
  }

  console.log(`\n📧 Email:    ${ADMIN_EMAIL}`);
  console.log(`🔑 Password: ${ADMIN_PASSWORD}`);
  console.log(`\nYou can now login at: http://localhost:5173/admin/login`);

  await connection.end();
}

createAdmin().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
