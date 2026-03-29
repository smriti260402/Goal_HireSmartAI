const db = require('../models/db');

exports.createJob = async (req, res) => {
  const { title, description, skills } = req.body;
  try {
    const [result] = await db.execute(
      'INSERT INTO Jobs (title, description, skills, status, user_id) VALUES (?, ?, ?, ?, ?)',
      [title, description, skills, 'active', req.userId]
    );
    res.status(201).json({ message: 'Job created successfully', jobId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Error creating job', error: err.message });
  }
};

exports.saveDraft = async (req, res) => {
  const { title, description, skills } = req.body;
  try {
    const [result] = await db.execute(
      'INSERT INTO Jobs (title, description, skills, status, user_id) VALUES (?, ?, ?, ?, ?)',
      [title, description, skills, 'draft', req.userId]
    );
    res.status(201).json({ message: 'Job saved as draft', jobId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: 'Error saving draft', error: err.message });
  }
};

exports.getAllJobs = async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT * FROM Jobs WHERE user_id = ? ORDER BY created_at DESC',
      [req.userId]
    );
    res.status(200).json(rows);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching jobs', error: err.message });
  }
};

exports.getJobById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.execute(
      'SELECT * FROM Jobs WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Job not found' });
    res.status(200).json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching job', error: err.message });
  }
};

exports.deleteJob = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.execute(
      'DELETE FROM Jobs WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Job not found' });
    res.status(200).json({ message: 'Job deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting job', error: err.message });
  }
};
