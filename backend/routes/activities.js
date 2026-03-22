const express = require('express');
const router  = express.Router();
const db      = require('../db');

// CREATE - Add a new activity
router.post('/', async (req, res) => {
  const { person, type, workout, note, meal_name, meal_time, activity_datetime } = req.body;

  if (!person || !type || !activity_datetime) {
    return res.status(400).json({ error: 'person, type and datetime are required' });
  }

  try {
    const result = await db.query(
      `INSERT INTO activities
         (person, type, workout, note, meal_name, meal_time, activity_datetime)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING *`,
      [person, type, workout || null, note || null, meal_name || null, meal_time || null, activity_datetime]
    );
    res.status(201).json({ message: 'Activity created!', data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ - Get all activities
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM activities ORDER BY activity_datetime DESC'
    );
    res.json({ count: result.rowCount, data: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE - Edit an activity
router.put('/:id', async (req, res) => {
  const { workout, note, meal_name, meal_time, activity_datetime } = req.body;

  try {
    const result = await db.query(
      `UPDATE activities
       SET workout=$1, note=$2, meal_name=$3, meal_time=$4, activity_datetime=$5
       WHERE id=$6
       RETURNING *`,
      [workout || null, note || null, meal_name || null, meal_time || null, activity_datetime, req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Activity not found' });
    res.json({ message: 'Activity updated!', data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE - Remove an activity
router.delete('/:id', async (req, res) => {
  try {
    const result = await db.query(
      'DELETE FROM activities WHERE id=$1 RETURNING *',
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Activity not found' });
    res.json({ message: 'Activity deleted!', data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;