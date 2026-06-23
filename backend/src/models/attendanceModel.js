const { pool } = require('../config/db');

async function create({ student_id, attendance_date, status }) {
  const [result] = await pool.execute(
    `INSERT INTO attendance (student_id, attendance_date, status)
     VALUES (?, ?, ?)`,
    [student_id, attendance_date, status]
  );
  return findById(result.insertId);
}

async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT a.id, a.student_id, a.attendance_date, a.status, a.created_at,
            s.student_id AS student_code, s.name, s.course
     FROM attendance a
     INNER JOIN students s ON s.id = a.student_id
     WHERE a.id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function findByStudentAndDate(studentId, attendanceDate) {
  const [rows] = await pool.execute(
    `SELECT id, student_id, attendance_date, status, created_at
     FROM attendance
     WHERE student_id = ? AND attendance_date = ?`,
    [studentId, attendanceDate]
  );
  return rows[0] || null;
}

async function findHistoryByStudentId(studentId) {
  const [rows] = await pool.execute(
    `SELECT a.id, a.student_id, a.attendance_date, a.status, a.created_at,
            s.student_id AS student_code, s.name, s.course
     FROM attendance a
     INNER JOIN students s ON s.id = a.student_id
     WHERE a.student_id = ?
     ORDER BY a.attendance_date DESC`,
    [studentId]
  );
  return rows;
}

async function findToday(search = '') {
  let query = `
    SELECT s.id AS student_db_id,
           s.student_id,
           s.name,
           s.course,
           a.id AS attendance_id,
           a.status,
           a.attendance_date
    FROM students s
    LEFT JOIN attendance a
      ON s.id = a.student_id AND a.attendance_date = CURDATE()
  `;
  const params = [];

  if (search && search.trim()) {
    const term = `%${search.trim()}%`;
    query += ` WHERE s.student_id LIKE ? OR s.name LIKE ? OR s.course LIKE ?`;
    params.push(term, term, term);
  }

  query += ' ORDER BY s.name ASC';

  const [rows] = await pool.execute(query, params);
  return rows;
}

async function getStats() {
  const [studentRows] = await pool.execute(
    'SELECT COUNT(*) AS total FROM students'
  );
  const [attendanceRows] = await pool.execute(
    `SELECT
       SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) AS presentToday,
       SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) AS absentToday
     FROM attendance
     WHERE attendance_date = CURDATE()`
  );

  const totalStudents = Number(studentRows[0].total) || 0;
  const presentToday = Number(attendanceRows[0].presentToday) || 0;
  const absentToday = Number(attendanceRows[0].absentToday) || 0;
  const attendancePercentage = totalStudents > 0
    ? Math.round((presentToday / totalStudents) * 100)
    : 0;

  return {
    totalStudents,
    presentToday,
    absentToday,
    attendancePercentage,
  };
}

async function update(id, { status }) {
  await pool.execute(
    'UPDATE attendance SET status = ? WHERE id = ?',
    [status, id]
  );
  return findById(id);
}

async function remove(id) {
  const [result] = await pool.execute(
    'DELETE FROM attendance WHERE id = ?',
    [id]
  );
  return result.affectedRows > 0;
}

async function getStudentSummary(studentId) {
  const [rows] = await pool.execute(
    `SELECT
       SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) AS presentDays,
       SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) AS absentDays
     FROM attendance
     WHERE student_id = ?`,
    [studentId]
  );

  const presentDays = Number(rows[0].presentDays) || 0;
  const absentDays = Number(rows[0].absentDays) || 0;
  const total = presentDays + absentDays;
  const attendancePercentage = total > 0
    ? Math.round((presentDays / total) * 100)
    : 0;

  return { presentDays, absentDays, attendancePercentage };
}

async function getMonthlyReport(studentId, month, year) {
  const [rows] = await pool.execute(
    `SELECT
       SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) AS presentDays,
       SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) AS absentDays
     FROM attendance
     WHERE student_id = ?
       AND MONTH(attendance_date) = ?
       AND YEAR(attendance_date) = ?`,
    [studentId, month, year]
  );

  const presentDays = Number(rows[0].presentDays) || 0;
  const absentDays = Number(rows[0].absentDays) || 0;
  const total = presentDays + absentDays;
  const attendancePercentage = total > 0
    ? Math.round((presentDays / total) * 10000) / 100
    : 0;

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  return {
    month: `${monthNames[month - 1]} ${year}`,
    presentDays,
    absentDays,
    attendancePercentage,
  };
}

async function getAverageAttendancePercentage() {
  const [rows] = await pool.execute(
    `SELECT student_id,
       SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) AS presentDays,
       COUNT(*) AS totalDays
     FROM attendance
     GROUP BY student_id`
  );

  if (rows.length === 0) return 0;

  const percentages = rows.map((row) => {
    const total = Number(row.totalDays) || 0;
    const present = Number(row.presentDays) || 0;
    return total > 0 ? (present / total) * 100 : 0;
  });

  const average = percentages.reduce((sum, p) => sum + p, 0) / percentages.length;
  return Math.round(average * 100) / 100;
}

async function exportAll() {
  const [rows] = await pool.execute(
    `SELECT s.student_id, s.name AS student_name,
            a.attendance_date AS date, a.status
     FROM attendance a
     INNER JOIN students s ON s.id = a.student_id
     ORDER BY a.attendance_date DESC, s.name ASC`
  );
  return rows;
}

async function bulkCreate(attendanceDate, records) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    for (const record of records) {
      const [existing] = await connection.execute(
        `SELECT id FROM attendance WHERE student_id = ? AND attendance_date = ?`,
        [record.student_id, attendanceDate]
      );

      if (existing.length > 0) {
        const error = new Error(
          `Attendance already marked for student_id ${record.student_id} on ${attendanceDate}`
        );
        error.code = 'DUPLICATE_ATTENDANCE';
        throw error;
      }

      await connection.execute(
        `INSERT INTO attendance (student_id, attendance_date, status)
         VALUES (?, ?, ?)`,
        [record.student_id, attendanceDate, record.status]
      );
    }

    await connection.commit();
    return records.length;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  create,
  findById,
  findByStudentAndDate,
  findHistoryByStudentId,
  findToday,
  getStats,
  getStudentSummary,
  getMonthlyReport,
  getAverageAttendancePercentage,
  exportAll,
  bulkCreate,
  update,
  remove,
};
