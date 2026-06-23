const { pool } = require('../config/db');

const SELECT_FIELDS =
  'id, student_id, name, email, course, year, phone';

async function findAll(search) {
  let query = `SELECT ${SELECT_FIELDS} FROM students`;
  const params = [];

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    query += ` WHERE student_id LIKE ? OR name LIKE ? OR course LIKE ?`;
    params.push(term, term, term);
  }

  query += ' ORDER BY id ASC';

  const [rows] = await pool.execute(query, params);
  return rows;
}

async function getStats() {
  const [rows] = await pool.execute(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN year = 1 THEN 1 ELSE 0 END) AS year1,
      SUM(CASE WHEN year = 2 THEN 1 ELSE 0 END) AS year2,
      SUM(CASE WHEN year = 3 THEN 1 ELSE 0 END) AS year3,
      SUM(CASE WHEN year = 4 THEN 1 ELSE 0 END) AS year4
    FROM students
  `);

  const stats = rows[0];

  return {
    total: Number(stats.total) || 0,
    year1: Number(stats.year1) || 0,
    year2: Number(stats.year2) || 0,
    year3: Number(stats.year3) || 0,
    year4: Number(stats.year4) || 0,
  };
}

async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT ${SELECT_FIELDS} FROM students WHERE id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function findByStudentId(studentId) {
  const [rows] = await pool.execute(
    `SELECT ${SELECT_FIELDS} FROM students WHERE student_id = ?`,
    [studentId]
  );
  return rows[0] || null;
}

async function create({ student_id, name, email, course, year, phone }) {
  const [result] = await pool.execute(
    `INSERT INTO students (student_id, name, email, course, year, phone)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [student_id, name, email ?? null, course, year, phone ?? null]
  );
  return findById(result.insertId);
}

async function update(id, { student_id, name, email, course, year, phone }) {
  await pool.execute(
    `UPDATE students
     SET student_id = ?, name = ?, email = ?, course = ?, year = ?, phone = ?
     WHERE id = ?`,
    [student_id, name, email ?? null, course, year, phone ?? null, id]
  );
  return findById(id);
}

async function remove(id) {
  const [result] = await pool.execute(
    'DELETE FROM students WHERE id = ?',
    [id]
  );
  return result.affectedRows > 0;
}

module.exports = {
  findAll,
  getStats,
  findById,
  findByStudentId,
  create,
  update,
  remove,
};
