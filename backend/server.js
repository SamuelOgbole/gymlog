require('dotenv').config();
const db = require('./db'); // ADD THIS LINE
const express    = require('express');
const cors       = require('cors');
const activities = require('./routes/activities');

const app  = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Routes
app.use('/api/activities', activities);

// Test route
app.get('/', (req, res) => {
  res.json({ message: '🏋️ GymLog API is running!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});