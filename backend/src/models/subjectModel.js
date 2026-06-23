const { pool } = require('../config/db');

async function findAll() {
  const [rows] = await pool.execute(
    'SELECT id, subject_name, created_at FROM subjects ORDER BY subject_name ASC'
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute(
    'SELECT id, subject_name, created_at FROM subjects WHERE id = ?',
    [id]
  );
  return rows[0] || null;
}

async function create(subject_name) {
  const [result] = await pool.execute(
    'INSERT INTO subjects (subject_name) VALUES (?)',
    [subject_name]
  );
  return findById(result.insertId);
}

async function countAll() {
  const [rows] = await pool.execute('SELECT COUNT(*) AS total FROM subjects');
  return Number(rows[0].total) || 0;
}

module.exports = { findAll, findById, create, countAll };
