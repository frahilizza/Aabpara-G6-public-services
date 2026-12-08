// Creates the database (if missing) and loads schema.sql
// Usage: npm run db:setup
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const dbName = process.env.PGDATABASE || 'aabpara_webgis';

async function run() {
  // 1. connect to default "postgres" DB and create ours if needed
  const admin = new Client({ database: 'postgres' });
  await admin.connect();
  const exists = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
  if (exists.rowCount === 0) {
    await admin.query(`CREATE DATABASE ${dbName}`);
    console.log(`Created database "${dbName}"`);
  } else {
    console.log(`Database "${dbName}" already exists`);
  }
  await admin.end();

  // 2. load schema + data
  const client = new Client({ database: dbName });
  await client.connect();
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await client.query(sql);
  const { rows } = await client.query('SELECT COUNT(*)::int AS n FROM gov_offices');
  console.log(`Loaded ${rows[0].n} points into gov_offices`);
  await client.end();
}

run().catch(err => {
  console.error('Setup failed:', err.message);
  console.error('Check your .env password and that PostGIS is installed.');
  process.exit(1);
});
