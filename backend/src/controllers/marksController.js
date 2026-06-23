const marksModel = require('../models/marksModel');
const subjectModel = require('../models/subjectModel');
const studentModel = require('../models/studentModel');

function validateMarksBody(body) {
  const errors = [];

  if (!body.student_id || !Number.isInteger(Number(body.student_id)) || Number(body.student_id) < 1) {
    errors.push('student_id is required and must be a valid integer');
  }

  if (!body.subject_id || !Number.isInteger(Number(body.subject_id)) || Number(body.subject_id) < 1) {
    errors.push('subject_id is required and must be a valid integer');
  }

  if (body.marks_obtained === undefined || body.marks_obtained === null || body.marks_obtained === '') {
    errors.push('marks_obtained is required');
  } else if (Number(body.marks_obtained) < 0) {
    errors.push('marks_obtained must be zero or greater');
  }

  if (!body.max_marks || Number(body.max_marks) <= 0) {
    errors.push('max_marks is required and must be greater than zero');
  }

  if (Number(body.marks_obtained) > Number(body.max_marks)) {
    errors.push('marks_obtained cannot exceed max_marks');
  }

  if (!body.exam_type || !String(body.exam_type).trim()) {
    errors.push('exam_type is required');
  }

  return errors;
}

async function getStudentMarks(req, res, next) {
  try {
    const studentId = Number(req.params.studentId);

    if (!Number.isInteger(studentId) || studentId < 1) {
      return res.status(400).json({ success: false, message: 'Invalid student id' });
    }

    const student = await studentModel.findById(studentId);

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const marks = await marksModel.findByStudentId(studentId);

    res.json({ success: true, student, marks });
  } catch (error) {
    next(error);
  }
}

async function getStudentMarksSummary(req, res, next) {
  try {
    const studentId = Number(req.params.studentId);

    if (!Number.isInteger(studentId) || studentId < 1) {
      return res.status(400).json({ success: false, message: 'Invalid student id' });
    }

    const student = await studentModel.findById(studentId);

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const summary = await marksModel.getStudentSummary(studentId);

    res.json({ success: true, student, summary });
  } catch (error) {
    next(error);
  }
}

async function createMark(req, res, next) {
  try {
    const errors = validateMarksBody(req.body);

    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    const student = await studentModel.findById(Number(req.body.student_id));
    const subject = await subjectModel.findById(Number(req.body.subject_id));

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found' });
    }

    const mark = await marksModel.create({
      student_id: Number(req.body.student_id),
      subject_id: Number(req.body.subject_id),
      marks_obtained: Number(req.body.marks_obtained),
      max_marks: Number(req.body.max_marks),
      exam_type: String(req.body.exam_type).trim(),
    });

    res.status(201).json({ success: true, mark });
  } catch (error) {
    next(error);
  }
}

async function updateMark(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ success: false, message: 'Invalid mark id' });
    }

    const errors = validateMarksBody(req.body);

    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    const existing = await marksModel.findById(id);

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Mark record not found' });
    }

    const subject = await subjectModel.findById(Number(req.body.subject_id));

    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found' });
    }

    const mark = await marksModel.update(id, {
      subject_id: Number(req.body.subject_id),
      marks_obtained: Number(req.body.marks_obtained),
      max_marks: Number(req.body.max_marks),
      exam_type: String(req.body.exam_type).trim(),
    });

    res.json({ success: true, mark });
  } catch (error) {
    next(error);
  }
}

async function deleteMark(req, res, next) {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ success: false, message: 'Invalid mark id' });
    }

    const deleted = await marksModel.remove(id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Mark record not found' });
    }

    res.json({ success: true, message: 'Mark record deleted successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getStudentMarks,
  getStudentMarksSummary,
  createMark,
  updateMark,
  deleteMark,
};
