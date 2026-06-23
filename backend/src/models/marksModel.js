const { pool } = require('../config/db');
const { calculateGrade } = require('../utils/grade');

const SELECT_FIELDS = `
  m.id, m.student_id, m.subject_id, m.marks_obtained, m.max_marks,
  m.exam_type, m.created_at, s.subject_name
`;

async function findByStudentId(studentId) {
  const [rows] = await pool.execute(
    `SELECT ${SELECT_FIELDS}
     FROM marks m
     INNER JOIN subjects s ON s.id = m.subject_id
     WHERE m.student_id = ?
     ORDER BY m.created_at DESC`,
    [studentId]
  );
  return rows;
}

async function findById(id) {
  const [rows] = await pool.execute(
    `SELECT ${SELECT_FIELDS}
     FROM marks m
     INNER JOIN subjects s ON s.id = m.subject_id
     WHERE m.id = ?`,
    [id]
  );
  return rows[0] || null;
}

async function create({ student_id, subject_id, marks_obtained, max_marks, exam_type }) {
  const [result] = await pool.execute(
    `INSERT INTO marks (student_id, subject_id, marks_obtained, max_marks, exam_type)
     VALUES (?, ?, ?, ?, ?)`,
    [student_id, subject_id, marks_obtained, max_marks, exam_type]
  );
  return findById(result.insertId);
}

async function update(id, { marks_obtained, max_marks, exam_type, subject_id }) {
  await pool.execute(
    `UPDATE marks
     SET marks_obtained = ?, max_marks = ?, exam_type = ?, subject_id = ?
     WHERE id = ?`,
    [marks_obtained, max_marks, exam_type, subject_id, id]
  );
  return findById(id);
}

async function remove(id) {
  const [result] = await pool.execute('DELETE FROM marks WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

async function getStudentSummary(studentId) {
  const [rows] = await pool.execute(
    `SELECT COUNT(DISTINCT subject_id) AS totalSubjects,
            COALESCE(SUM(marks_obtained), 0) AS totalMarks,
            COALESCE(SUM(max_marks), 0) AS totalMaxMarks
     FROM marks
     WHERE student_id = ?`,
    [studentId]
  );

  const totalSubjects = Number(rows[0].totalSubjects) || 0;
  const totalMarks = Number(rows[0].totalMarks) || 0;
  const totalMaxMarks = Number(rows[0].totalMaxMarks) || 0;
  const percentage = totalMaxMarks > 0
    ? Math.round((totalMarks / totalMaxMarks) * 10000) / 100
    : 0;

  return {
    totalSubjects,
    totalMarks,
    percentage,
    grade: calculateGrade(percentage),
  };
}

async function getAverageStudentPercentage() {
  const [rows] = await pool.execute(
    `SELECT student_id,
            COALESCE(SUM(marks_obtained), 0) AS totalMarks,
            COALESCE(SUM(max_marks), 0) AS totalMaxMarks
     FROM marks
     GROUP BY student_id`
  );

  if (rows.length === 0) return 0;

  const percentages = rows.map((row) => {
    const max = Number(row.totalMaxMarks) || 0;
    const obtained = Number(row.totalMarks) || 0;
    return max > 0 ? (obtained / max) * 100 : 0;
  });

  const average = percentages.reduce((sum, p) => sum + p, 0) / percentages.length;
  return Math.round(average * 100) / 100;
}

async function getTopPerformingStudent() {
  const [rows] = await pool.execute(
    `SELECT st.id, st.name, st.student_id,
            COALESCE(SUM(m.marks_obtained), 0) AS totalMarks,
            COALESCE(SUM(m.max_marks), 0) AS totalMaxMarks
     FROM students st
     INNER JOIN marks m ON m.student_id = st.id
     GROUP BY st.id, st.name, st.student_id
     HAVING totalMaxMarks > 0
     ORDER BY (totalMarks / totalMaxMarks) DESC
     LIMIT 1`
  );

  if (rows.length === 0) return null;

  const row = rows[0];
  const percentage = Math.round(
    (Number(row.totalMarks) / Number(row.totalMaxMarks)) * 10000
  ) / 100;

  return {
    studentId: row.id,
    studentCode: row.student_id,
    studentName: row.name,
    percentage,
    grade: calculateGrade(percentage),
  };
}

module.exports = {
  findByStudentId,
  findById,
  create,
  update,
  remove,
  getStudentSummary,
  getAverageStudentPercentage,
  getTopPerformingStudent,
};
