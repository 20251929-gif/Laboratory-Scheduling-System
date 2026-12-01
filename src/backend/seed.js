require('dotenv').config({ path: 'src/backend/.env' });
const mongoose = require('mongoose');
const { Reservation } = require('./models/reservation');

//Samples
const samples = [
  { room: 'F213', slot: '08:00-10:00', reserveeName: 'Maria Santos', reason: 'Regular Class', attendees: 35 },
  { room: 'F215', slot: '08:00-10:00', reserveeName: 'Jose Ramirez', reason: 'Examination', attendees: 40 },
  { room: 'F217', slot: '10:00-12:00', reserveeName: 'Ana Reyes', reason: 'Regular Class', attendees: 30 },
  { room: 'F219', slot: '13:00-15:00', reserveeName: 'Carlo Mendoza', reason: 'Faculty Meeting', attendees: 12 },
  { room: 'F211', slot: '08:00-10:00', reserveeName: 'Sofia Garcia', reason: 'Make-up Class', attendees: 28 },
  { room: 'F213', slot: '10:00-12:00', reserveeName: 'Daniel Cruz', reason: 'Seminar/Workshop', attendees: 24 },
  { room: 'F215', slot: '13:00-15:00', reserveeName: 'Isabella Flores', reason: 'Student Organization Meeting', attendees: 18 },
  { room: 'F217', slot: '15:00-17:00', reserveeName: 'Miguel Torres', reason: 'Research Activity', attendees: 16 },
  { room: 'F219', slot: '08:00-10:00', reserveeName: 'Gabriela Lopez', reason: 'Examination', attendees: 32 },
  { room: 'F211', slot: '10:00-12:00', reserveeName: 'Nathaniel Ramos', reason: 'Regular Class', attendees: 36 }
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
