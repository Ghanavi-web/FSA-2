const mysql = require('mysql2/promise');

const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'Ghxnxvi@965218',
  database: 'event_booking',
};

const events = [
  { name: 'HackFest 2025',                 department: 'Information Technology', date: '2025-05-10', venue: 'Innovation Lab, Block A',    price: 0,   availableTickets: 200 },
  { name: 'AI & Machine Learning Summit',  department: 'Information Technology', date: '2025-05-15', venue: 'Seminar Hall 1',             price: 99,  availableTickets: 150 },
  { name: 'Web Development Bootcamp',      department: 'Information Technology', date: '2025-05-20', venue: 'Computer Lab C',             price: 49,  availableTickets: 80  },
  { name: 'Cybersecurity Workshop',        department: 'Information Technology', date: '2025-05-22', venue: 'Tech Hub, Floor 2',          price: 75,  availableTickets: 60  },
  { name: 'Cloud Computing Conference',    department: 'Information Technology', date: '2025-05-28', venue: 'Main Auditorium',            price: 120, availableTickets: 300 },
  { name: 'IoT & Embedded Systems Expo',   department: 'Information Technology', date: '2025-06-02', venue: 'Electronics Lab, Block B',   price: 60,  availableTickets: 100 },
  { name: 'Data Science Symposium',        department: 'Information Technology', date: '2025-06-05', venue: 'Seminar Hall 2',             price: 85,  availableTickets: 120 },
  { name: 'Blockchain & Web3 Workshop',    department: 'Information Technology', date: '2025-06-10', venue: 'Conference Room A',          price: 110, availableTickets: 50  },
];

async function seedEvents() {
  const connection = await mysql.createConnection(dbConfig);

  console.log('🌱 Seeding technical events...\n');

  for (const event of events) {
    // Avoid duplicates
    const [existing] = await connection.query('SELECT id FROM events WHERE name = ?', [event.name]);
    if (existing.length > 0) {
      console.log(`⚠️  Skipped (already exists): ${event.name}`);
      continue;
    }

    await connection.query(
      'INSERT INTO events (name, department, date, venue, price, availableTickets) VALUES (?, ?, ?, ?, ?, ?)',
      [event.name, event.department, event.date, event.venue, event.price, event.availableTickets]
    );
    console.log(`✅ Added: ${event.name}`);
  }

  console.log('\n🎉 Done! All technical events seeded.');
  await connection.end();
}

seedEvents().catch(err => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
