// routes/courses.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');

// list courses (with optional stream filter)
router.get('/', auth, async (req, res) => {
  try {
    const { stream } = req.query;
    if (stream) {
      const [rows] = await pool.query('SELECT * FROM courses WHERE stream = ?', [stream]);
      return res.json(rows);
    }
    const [rows] = await pool.query('SELECT * FROM courses');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// add course (PL)
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'pl') return res.status(403).json({ message: 'Forbidden' });
    const { course_name, course_code, stream, assigned_lecturer_id } = req.body;
    const [result] = await pool.query('INSERT INTO courses (course_name, course_code, stream, assigned_lecturer_id) VALUES (?, ?, ?, ?)', [course_name, course_code, stream, assigned_lecturer_id || null]);
    res.json({ id: result.insertId, message: 'Course added' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
