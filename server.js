// Express + PostGIS API for the Aabpara Web GIS
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const pool = new Pool(); // reads PGHOST, PGUSER, PGPASSWORD, PGDATABASE, PGPORT from .env
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// Convert DB rows to a GeoJSON FeatureCollection
function toGeoJSON(rows) {
  return {
    type: 'FeatureCollection',
    features: rows.map(r => {
      const { geometry, ...props } = r;
      return { type: 'Feature', geometry: JSON.parse(geometry), properties: props };
    })
  };
}

const SELECT_COLS = `id, name, category, address, timings, phone, services,
                     ST_AsGeoJSON(geom) AS geometry`;

// GET /api/offices?category=Revenue&search=post
app.get('/api/offices', async (req, res) => {
  try {
    const conditions = [];
    const values = [];
    if (req.query.category && req.query.category !== 'All') {
      values.push(req.query.category);
      conditions.push(`category = $${values.length}`);
    }
    if (req.query.search) {
      values.push(`%${req.query.search}%`);
      conditions.push(`(name ILIKE $${values.length} OR services ILIKE $${values.length})`);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const { rows } = await pool.query(`SELECT ${SELECT_COLS} FROM gov_offices ${where} ORDER BY name`, values);
    res.json(toGeoJSON(rows));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database query failed' });
  }
});

// GET /api/offices/:id
app.get('/api/offices/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT ${SELECT_COLS} FROM gov_offices WHERE id = $1`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'Office not found' });
    res.json(toGeoJSON(rows).features[0]);
  } catch (err) {
    res.status(500).json({ error: 'Database query failed' });
  }
});

// GET /api/categories  -> list of categories with counts
app.get('/api/categories', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT category, COUNT(*)::int AS count FROM gov_offices GROUP BY category ORDER BY category'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Database query failed' });
  }
});

// GET /api/nearby?lat=33.707&lng=73.082&radius=300  (spatial query with PostGIS)
app.get('/api/nearby', async (req, res) => {
  const lat = parseFloat(req.query.lat);
  const lng = parseFloat(req.query.lng);
  const radius = parseFloat(req.query.radius) || 300; // metres
  if (isNaN(lat) || isNaN(lng)) return res.status(400).json({ error: 'lat and lng are required' });
  try {
    const { rows } = await pool.query(
      `SELECT ${SELECT_COLS},
              ROUND(ST_Distance(geom::geography, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography)) AS distance_m
       FROM gov_offices
       WHERE ST_DWithin(geom::geography, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, $3)
       ORDER BY distance_m`,
      [lng, lat, radius]
    );
    res.json(toGeoJSON(rows));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database query failed' });
  }
});

app.listen(PORT, () => {
  console.log(`Web GIS running at http://localhost:${PORT}`);
});
