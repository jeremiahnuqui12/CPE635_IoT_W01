require('dotenv').config();
const express = require('express');
const pool = require('./db');
const app = express();

app.use(express.json());

app.get('/health', async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, database: "connected" });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// POST temperature reading
app.post('/sensor/temperature', async (req, res) => {
  const { sourceDevice, tempValue } = req.body;

  if (!sourceDevice || !tempValue) {
    return res.status(400).json({ error: "Missing sourceDevice or tempValue" });
  }

  try {
    await pool.query(
      "INSERT INTO temperature_readings (sourceDevice, tempValue) VALUES (?, ?)",
      [sourceDevice, tempValue]
    );
    res.json({ ok: true, message: "Temperature recorded" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET all temperature readings
app.get('/sensor/temperature', async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM temperature_readings ORDER BY id DESC");
    res.json({ ok: true, data: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log("IoT Server running on port " + port);
});
