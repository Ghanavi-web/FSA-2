const mysql = require('mysql2/promise');

async function updateDepartment() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Ghxnxvi@965218',
    database: 'event_booking',
  });

  const [result] = await connection.query(
    "UPDATE events SET department = 'Information Technology'"
  );

  console.log(`✅ Updated ${result.affectedRows} events → department = "Information Technology"`);
  await connection.end();
}

updateDepartment().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
