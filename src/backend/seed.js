require('dotenv').config({ path: 'src/backend/.env' });
const mongoose = require('mongoose');
const { Reservation } = require('./models/reservation');

//Samples
const samples = [
  { room: 'F213', slot: '08:00-10:00', reserveeName: 'Maria Santos', reason: 'Regular Class', attendees: 35 },
  { room: 'F215', slot: '08:00-10:00', reserveeName: 'Jose Ramirez', reason: 'Examination', attendees: 40 },
  { room: 'F217', slot: '10:00-12:00', reserveeName: 'Ana Reyes', reason: 'Regular Class', attendees: 30 },
  { room: 'F219', slot: '13:00-15:00', reserveeName: 'Carlo Mendoza', reason: 'Faculty Meeting', attendees: 12 }
];

async function seed() {
  if (!process.env.MONGODB_URI) throw new Error('Missing MONGODB_URI in src/backend/.env');
  await mongoose.connect(process.env.MONGODB_URI);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const docs = samples.map((item) => ({ ...item, date: today }));
  await Reservation.insertMany(docs);
  console.log(`Inserted ${docs.length} sample reservations.`);
}

seed()
  .catch((err) => { console.error('Seeding failed:', err.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
