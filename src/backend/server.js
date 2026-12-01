require('dotenv').config({ path: 'src/backend/.env' });
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { Reservation, ROOMS, SLOTS, REASONS } = require('./models/reservation');

const app = express();
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:4200')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS.'));
  }
}));
app.use(express.json({ limit: '1mb' }));

function sendError(res, err) {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'That room is already reserved at that date and time.' });
  }
  console.error(err);
  return res.status(500).json({ error: 'Server error.' });
}

function parseDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) return null;

  if (date.toISOString().slice(0, 10) !== value) return null;

  return date;
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

app.get('/api/meta', (_req, res) => {
  res.json({ rooms: ROOMS, slots: SLOTS, reasons: REASONS });
});

app.get('/api/schedule', async (req, res) => {
  const date = parseDateOnly(req.query.date);
  if (!date) return res.status(400).json({ error: 'date must use YYYY-MM-DD format.' });
  try {
    const reservations = await Reservation.find({ date });
    const schedule = ROOMS.map((room) => ({
      room,
      slots: SLOTS.map((slot) => {
        const found = reservations.find((item) => item.room === room && item.slot === slot.id);
        return { slot: slot.id, label: slot.label, status: found ? 'occupied' : 'available', reservation: found || null };
      })
    }));
    res.json(schedule);
  } catch (err) { sendError(res, err); }
});

app.get('/api/reservations', async (req, res) => {
  try {
    const filter = {};
    if (req.query.date) {
      const date = parseDateOnly(req.query.date);
      if (!date) return res.status(400).json({ error: 'date must use YYYY-MM-DD format.' });
      filter.date = date;
    }
    const records = await Reservation.find(filter).sort({ date: 1, slot: 1 });
    res.json(records);
  } catch (err) { sendError(res, err); }
});

app.get('/api/reservations/:id', async (req, res) => {
  try {
    const record = await Reservation.findById(req.params.id);
    if (!record) return res.status(404).json({ error: 'Reservation not found.' });
    res.json(record);
  } catch (err) { sendError(res, err); }
});

app.post('/api/reservations', async (req, res) => {
  try {
    const date = parseDateOnly(req.body.date);
    if (!date) return res.status(400).json({ error: 'A valid reservation date is required.' });
    const record = await Reservation.create({ ...req.body, date });
    res.status(201).json(record);
  } catch (err) { sendError(res, err); }
});

app.put('/api/reservations/:id', async (req, res) => {
  try {
    const date = parseDateOnly(req.body.date);
    if (!date) return res.status(400).json({ error: 'A valid reservation date is required.' });
    const record = await Reservation.findByIdAndUpdate(
      req.params.id,
      { ...req.body, date },
      { new: true, runValidators: true }
    );
    if (!record) return res.status(404).json({ error: 'Reservation not found.' });
    res.json(record);
  } catch (err) { sendError(res, err); }
});

app.delete('/api/reservations/:id', async (req, res) => {
  try {
    const record = await Reservation.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ error: 'Reservation not found.' });
    res.status(204).end();
  } catch (err) { sendError(res, err); }
});

const port = Number(process.env.PORT || 3000);
if (!process.env.MONGODB_URI) {
  console.error('Missing MONGODB_URI. Add it to src/backend/.env.');
  process.exit(1);
}

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB.');
    app.listen(port, () => console.log(`API running at http://localhost:${port}`));
  })
  .catch((err) => {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  });
