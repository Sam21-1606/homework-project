// routes/reports.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');
const ExcelJS = require('exceljs');

// create report (lecturer)
router.post('/', auth, async (req, res) => {
  try {
    // user must be a lecturer (but allow PRL/PL to create if needed)
    const allowed = ['lecturer','prl','pl'];
    if (!allowed.includes(req.user.role)) return res.status(403).json({ message: 'Forbidden' });

    const {
      faculty_name, class_name, week_of_reporting, date_of_lecture,
      course_name, course_code, lecturer_name, actual_students_present,
      total_registered_students, venue, scheduled_time, topic_taught,
      learning_outcomes, lecturer_recommendation
    } = req.body;

    const [result] = await pool.query(
      `INSERT INTO reports
      (faculty_name,class_name,week_of_reporting,date_of_lecture,course_name,course_code,lecturer_name,actual_students_present,total_registered_students,venue,scheduled_time,topic_taught,learning_outcomes,lecturer_recommendation)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [faculty_name,class_name,week_of_reporting,date_of_lecture,course_name,course_code,lecturer_name,actual_students_present,total_registered_students,venue,scheduled_time,topic_taught,learning_outcomes,lecturer_recommendation]
    );
    res.json({ id: result.insertId, message: 'Report submitted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// search & list reports (supports query params: q (text), from, to, course_code, lecturer_name, limit, offset)
router.get('/', auth, async (req, res) => {
  try {
    const { q, from, to, course_code, lecturer_name, limit = 50, offset = 0 } = req.query;
    let filters = [];
    let params = [];

    if (q) {
      filters.push('(course_name LIKE ? OR topic_taught LIKE ? OR lecturer_name LIKE ? OR class_name LIKE ? OR faculty_name LIKE ?)');
      for (let i=0;i<4;i++) params.push(`%${q}%`);
    }
    if (course_code) {
      filters.push('course_code = ?');
      params.push(course_code);
    }
    if (lecturer_name) {
      filters.push('lecturer_name LIKE ?');
      params.push(`%${lecturer_name}%`);
    }
    if (from) {
      filters.push('date_of_lecture >= ?');
      params.push(from);
    }
    if (to) {
      filters.push('date_of_lecture <= ?');
      params.push(to);
    }

    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const [rows] = await pool.query(`SELECT * FROM reports ${where} ORDER BY date_of_lecture DESC LIMIT ? OFFSET ?`, [...params, parseInt(limit), parseInt(offset)]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// get single report
router.get('/:id', auth, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM reports WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// export reports to excel (supports same query filters as list)
router.get('/export/excel', auth, async (req, res) => {
  try {
    // fetch with same logic as list
    const { q, from, to, course_code, lecturer_name } = req.query;
    let filters = [];
    let params = [];

    if (q) {
      filters.push('(course_name LIKE ? OR topic_taught LIKE ? OR lecturer_name LIKE ? OR class_name LIKE ? OR faculty_name LIKE ?)');
      for (let i=0;i<5;i++) params.push(`%${q}%`);
    }
    if (course_code) { filters.push('course_code = ?'); params.push(course_code); }
    if (lecturer_name) { filters.push('lecturer_name LIKE ?'); params.push(`%${lecturer_name}%`); }
    if (from) { filters.push('date_of_lecture >= ?'); params.push(from); }
    if (to) { filters.push('date_of_lecture <= ?'); params.push(to); }

    const where = filters.length ? `WHERE ${filters.join(' AND ')}` : '';
    const [rows] = await pool.query(`SELECT * FROM reports ${where} ORDER BY date_of_lecture DESC`, params);

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Reports');

    sheet.columns = [
      { header: 'ID', key: 'id', width: 6 },
      { header: 'Faculty', key: 'faculty_name', width: 20 },
      { header: 'Class', key: 'class_name', width: 18 },
      { header: 'Week', key: 'week_of_reporting', width: 12 },
      { header: 'Date', key: 'date_of_lecture', width: 12 },
      { header: 'Course Name', key: 'course_name', width: 22 },
      { header: 'Course Code', key: 'course_code', width: 12 },
      { header: 'Lecturer', key: 'lecturer_name', width: 20 },
      { header: 'Present', key: 'actual_students_present', width: 10 },
      { header: 'Registered', key: 'total_registered_students', width: 10 },
      { header: 'Venue', key: 'venue', width: 14 },
      { header: 'Scheduled Time', key: 'scheduled_time', width: 12 },
      { header: 'Topic', key: 'topic_taught', width: 30 },
      { header: 'Learning Outcomes', key: 'learning_outcomes', width: 40 },
      { header: 'Recommendation', key: 'lecturer_recommendation', width: 30 }
    ];

    rows.forEach(r => {
      sheet.addRow(r);
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=reports_${Date.now()}.xlsx`);
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Export failed' });
  }
});

module.exports = router;
