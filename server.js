const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// PostgreSQL connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Test route
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Add this temporary test in your server.js
pool.connect((err, client, release) => {
  if (err) {
    return console.error('Error connecting:', err.stack);
  }
  console.log('Connected to PostgreSQL!');
  release();
});

// Get all matches
app.get('/matches', async (req, res) => {
  const result = await pool.query('SELECT * FROM matches ORDER BY id DESC');
  res.json(result.rows);
});

// Add a match
app.post('/matches', async (req, res) => {
  const { team1, team2, score1, score2, type } = req.body;

  const result = await pool.query(
    `INSERT INTO matches (team1, team2, score1, score2, type)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [team1, team2, score1, score2, type]
  );

  res.json(result.rows[0]);
});

app.listen(3000, () => console.log('Server running on port 3000'));