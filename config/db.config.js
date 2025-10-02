// db.js — PostgreSQL version
require('dotenv').config();
const { Pool } = require('pg');

// Prepare the connection parameters
const dbConfig = {
  host: process.env.DB_HOST ,
  user: process.env.DB_USER ,
  password: process.env.DB_PASSWORD ,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT ,
  max: 10, // max number of clients in pool
  idleTimeoutMillis: 30000, // close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // return error if can't connect after 2 seconds
};

// Create connection pool
const pool = new Pool(dbConfig);

// Query function — identical API to your MySQL version
async function query(sql, params) {
  const client = await pool.connect();
  try {
    const { rows } = await client.query(sql, params);
    return rows;
  } finally {
    client.release(); // Always release the client back to the pool
  }
}

module.exports = {
  query,
  pool, // Optional: export pool if you need direct access later
};