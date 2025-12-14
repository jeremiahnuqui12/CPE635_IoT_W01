require('dotenv').config();
const express = require('express');
const pool = require('./db');
const app = express();

app.use(express.json());

// Health endpoint
app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, db: 'up' });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// IoT Temperature ingestion endpoint
app.post('/sensor/temperature', async (req, res) => {
  const { sourceDevice, tempValue } = req.body;

  if (!sourceDevice || !tempValue) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  try {
    await pool.query(
      'INSERT INTO temperature_readings (sourceDevice, tempValue) VALUES (?, ?)',
      [sourceDevice, tempValue]
    );
    res.json({ ok: true, message: 'Temperature recorded' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log('IoT server listening on :' + port));
