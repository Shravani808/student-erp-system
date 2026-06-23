const attendanceModel = require('../models/attendanceModel');
const studentModel = require('../models/studentModel');

const VALID_STATUSES = ['Present', 'Absent'];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function validateAttendanceBody(body, requireDate = true) {
  const errors = [];

  if (body.student_id === undefined || body.student_id === null || body.student_id === '') {
    errors.push('student_id is required');
  } else if (!Number.isInteger(Number(body.student_id)) || Number(body.student_id) < 1) {
    errors.push('student_id must be a valid integer');
  }

  if (requireDate) {
    if (!body.attendance_date || !String(body.attendance_date).trim()) {
      errors.push('attendance_date is required');
    } else if (!DATE_REGEX.test(String(body.attendance_date).trim())) {
      errors.push('attendance_date must be in YYYY-MM-DD format');
    }
  }

  if (!body.status || !VALID_STATUSES.includes(body.status)) {
    errors.push("status must be 'Present' or 'Absent'");
  }

  return errors;
}

function escapeCsvValue(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function parseStudentId(param) {
  const studentId = Number(param);
  if (!Number.isInteger(studentId) || studentId < 1) return null;
  return studentId;
}

async function markAttendance(req, res, next) {
  try {
    const errors = validateAttendanceBody(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    const studentId = Number(req.body.student_id);
    const student = await studentModel.findById(studentId);

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const existing = await attendanceModel.findByStudentAndDate(
      studentId,
      req.body.attendance_date
    );

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Attendance already marked for this student on this date',
      });
    }

    const record = await attendanceModel.create({
      student_id: studentId,
      attendance_date: req.body.attendance_date,
      status: req.body.status,
    });

    res.status(201).json({ success: true, attendance: record });
  } catch (error) {
    next(error);
  }
}

async function bulkMarkAttendance(req, res, next) {
  try {
    const { attendance_date, records } = req.body;
    const errors = [];

    if (!attendance_date || !DATE_REGEX.test(String(attendance_date).trim())) {
      errors.push('attendance_date must be in YYYY-MM-DD format');
    }

    if (!Array.isArray(records) || records.length === 0) {
      errors.push('records must be a non-empty array');
    }

    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    const normalizedRecords = [];

    for (const record of records) {
      const recordErrors = validateAttendanceBody(
        { ...record, attendance_date },
        false
      );

      if (recordErrors.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: recordErrors,
        });
      }

      const student = await studentModel.findById(Number(record.student_id));

      if (!student) {
        return res.status(404).json({
          success: false,
          message: `Student not found: ${record.student_id}`,
        });
      }

      normalizedRecords.push({
        student_id: Number(record.student_id),
        status: record.status,
      });
    }

    const count = await attendanceModel.bulkCreate(attendance_date, normalizedRecords);

    res.status(201).json({
      success: true,
      message: `Attendance marked for ${count} students`,
      count,
    });
  } catch (error) {
    if (error.code === 'DUPLICATE_ATTENDANCE') {
      return res.status(409).json({ success: false, message: error.message });
    }
    next(error);
  }
}

async function getStudentAttendanceHistory(req, res, next) {
  try {
    const studentId = parseStudentId(req.params.studentId);

    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Invalid student id' });
    }

    const student = await studentModel.findById(studentId);

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const history = await attendanceModel.findHistoryByStudentId(studentId);

    res.json({ success: true, student, history });
  } catch (error) {
    next(error);
  }
}

async function getStudentAttendanceSummary(req, res, next) {
  try {
    const studentId = parseStudentId(req.params.studentId);

    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Invalid student id' });
    }

    const student = await studentModel.findById(studentId);

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const summary = await attendanceModel.getStudentSummary(studentId);

    res.json({
      studentId: student.id,
      studentName: student.name,
      presentDays: summary.presentDays,
      absentDays: summary.absentDays,
      attendancePercentage: summary.attendancePercentage,
    });
  } catch (error) {
    next(error);
  }
}

async function getStudentMonthlyReport(req, res, next) {
  try {
    const studentId = parseStudentId(req.params.studentId);
    const month = Number(req.query.month);
    const year = Number(req.query.year);

    if (!studentId) {
      return res.status(400).json({ success: false, message: 'Invalid student id' });
    }

    if (!Number.isInteger(month) || month < 1 || month > 12) {
      return res.status(400).json({ success: false, message: 'month must be between 1 and 12' });
    }

    if (!Number.isInteger(year) || year < 2000) {
      return res.status(400).json({ success: false, message: 'year must be a valid year' });
    }

    const student = await studentModel.findById(studentId);

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const report = await attendanceModel.getMonthlyReport(studentId, month, year);
    res.json(report);
  } catch (error) {
    next(error);
  }
}

async function getTodayAttendance(req, res, next) {
  try {
    const search = req.query.search || '';
    const records = await attendanceModel.findToday(search);

    res.json({
      success: true,
      date: new Date().toISOString().slice(0, 10),
      records,
    });
  } catch (error) {
    next(error);
  }
}

async function getAttendanceStats(req, res, next) {
  try {
    const stats = await attendanceModel.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

async function exportAttendance(req, res, next) {
  try {
    const rows = await attendanceModel.exportAll();
    const headers = ['student_id', 'student_name', 'date', 'status'];
    const csvRows = rows.map((row) =>
      headers.map((field) => escapeCsvValue(row[field])).join(',')
    );
    const csv = [headers.join(','), ...csvRows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="attendance.csv"');
    res.send(csv);
  } catch (error) {
    next(error);
  }
}

async function updateAttendance(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ success: false, message: 'Invalid attendance id' });
    }

    if (!req.body.status || !VALID_STATUSES.includes(req.body.status)) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: ["status must be 'Present' or 'Absent'"],
      });
    }

    const existing = await attendanceModel.findById(id);

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Attendance record not found' });
    }

    const record = await attendanceModel.update(id, { status: req.body.status });
    res.json({ success: true, attendance: record });
  } catch (error) {
    next(error);
  }
}

async function deleteAttendance(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ success: false, message: 'Invalid attendance id' });
    }

    const deleted = await attendanceModel.remove(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Attendance record not found' });
    }

    res.json({ success: true, message: 'Attendance record deleted successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  markAttendance,
  bulkMarkAttendance,
  getStudentAttendanceHistory,
  getStudentAttendanceSummary,
  getStudentMonthlyReport,
  getTodayAttendance,
  getAttendanceStats,
  exportAttendance,
  updateAttendance,
  deleteAttendance,
};
