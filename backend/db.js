const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host:     process.env.DB_HOST,
  port:     process.env.DB_PORT,
  database: process.env.DB_NAME,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Create the table automatically
pool.query(`
  CREATE TABLE IF NOT EXISTS activities (
    id                SERIAL PRIMARY KEY,
    person            VARCHAR(50)  NOT NULL,
    type              VARCHAR(10)  NOT NULL,
    workout           VARCHAR(50),
    note              TEXT,
    meal_name         VARCHAR(100),
    meal_time         VARCHAR(30),
    activity_datetime TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )
`, (err) => {
  if (err) {
    console.error('Table creation failed:', err.message);
  } else {
    console.log('Activities table ready!');
  }
});

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('DB connection failed:', err.message);
  } else {
    console.log('Connected to PostgreSQL at:', res.rows[0].now);
  }
});

pool.on('error', (err) => console.error('DB error:', err));

module.exports = pool;