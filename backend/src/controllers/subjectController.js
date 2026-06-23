const subjectModel = require('../models/subjectModel');

async function getAllSubjects(req, res, next) {
  try {
    const subjects = await subjectModel.findAll();
    res.json({ success: true, subjects });
  } catch (error) {
    next(error);
  }
}

async function createSubject(req, res, next) {
  try {
    const { subject_name } = req.body;

    if (!subject_name || !String(subject_name).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: ['subject_name is required'],
      });
    }

    const subject = await subjectModel.create(String(subject_name).trim());

    res.status(201).json({ success: true, subject });
  } catch (error) {
    next(error);
  }
}

module.exports = { getAllSubjects, createSubject };
