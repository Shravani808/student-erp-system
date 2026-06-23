const studentModel = require('../models/studentModel');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\d{10}$/;

function validateStudentData(body) {
  const errors = [];

  if (!body.student_id || !String(body.student_id).trim()) {
    errors.push('student_id is required');
  }

  if (!body.name || !String(body.name).trim()) {
    errors.push('name is required');
  }

  if (!body.course || !String(body.course).trim()) {
    errors.push('course is required');
  }

  if (body.year === undefined || body.year === null || body.year === '') {
    errors.push('year is required');
  } else {
    const year = Number(body.year);
    if (!Number.isInteger(year) || year < 1 || year > 4) {
      errors.push('year must be between 1 and 4');
    }
  }

  if (body.email && String(body.email).trim()) {
    if (!EMAIL_REGEX.test(String(body.email).trim())) {
      errors.push('email must be a valid email format');
    }
  }

  if (body.phone && String(body.phone).trim()) {
    if (!PHONE_REGEX.test(String(body.phone).trim())) {
      errors.push('phone must be exactly 10 digits');
    }
  }

  return errors;
}

function buildStudentPayload(body) {
  return {
    student_id: String(body.student_id).trim(),
    name: String(body.name).trim(),
    email: body.email && String(body.email).trim()
      ? String(body.email).trim()
      : null,
    course: String(body.course).trim(),
    year: Number(body.year),
    phone: body.phone && String(body.phone).trim()
      ? String(body.phone).trim()
      : null,
  };
}

function escapeCsvValue(value) {
  if (value === null || value === undefined) return '';

  const str = String(value);

  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

async function getAllStudents(req, res, next) {
  try {
    const search = req.query.search || '';
    const students = await studentModel.findAll(search);

    res.json({
      success: true,
      students,
    });
  } catch (error) {
    next(error);
  }
}

async function getStudentStats(req, res, next) {
  try {
    const stats = await studentModel.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

async function exportStudents(req, res, next) {
  try {
    const students = await studentModel.findAll();

    const headers = [
      'id',
      'student_id',
      'name',
      'email',
      'course',
      'year',
      'phone',
    ];

    const rows = students.map((student) =>
      headers.map((field) => escapeCsvValue(student[field])).join(',')
    );

    const csv = [headers.join(','), ...rows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="students.csv"'
    );
    res.send(csv);
  } catch (error) {
    next(error);
  }
}

async function getStudentById(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student id',
      });
    }

    const student = await studentModel.findById(id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    res.json({
      success: true,
      student,
    });
  } catch (error) {
    next(error);
  }
}

async function createStudent(req, res, next) {
  try {
    const errors = validateStudentData(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    const payload = buildStudentPayload(req.body);
    const student = await studentModel.create(payload);

    res.status(201).json({
      success: true,
      student,
    });
  } catch (error) {
    next(error);
  }
}

async function updateStudent(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student id',
      });
    }

    const errors = validateStudentData(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    const existing = await studentModel.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    const payload = buildStudentPayload(req.body);
    const student = await studentModel.update(id, payload);

    res.json({
      success: true,
      student,
    });
  } catch (error) {
    next(error);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student id',
      });
    }

    const deleted = await studentModel.remove(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Student not found',
      });
    }

    res.json({
      success: true,
      message: 'Student deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllStudents,
  getStudentStats,
  exportStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
