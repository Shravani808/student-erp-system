const { pool } = require('../config/db');

async function findByEmail(email) {
  const [rows] = await pool.execute(
    'SELECT id, email, password_hash, role FROM users WHERE email = ?',
    [email]
  );
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.execute(
    'SELECT id, email, role FROM users WHERE id = ?',
    [id]
  );
  return rows[0] || null;
}

async function create({ email, password_hash, role = 'staff' }) {
  const [result] = await pool.execute(
    'INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)',
    [email, password_hash, role]
  );
  return findById(result.insertId);
}

module.exports = {
  findByEmail,
  findById,
  create,
};
