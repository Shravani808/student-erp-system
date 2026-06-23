const attendanceModel = require('../models/attendanceModel');
const subjectModel = require('../models/subjectModel');
const marksModel = require('../models/marksModel');

async function getDashboardStats(req, res, next) {
  try {
    const [
      averageAttendancePercentage,
      averageStudentPercentage,
      topPerformingStudent,
      totalSubjects,
    ] = await Promise.all([
      attendanceModel.getAverageAttendancePercentage(),
      marksModel.getAverageStudentPercentage(),
      marksModel.getTopPerformingStudent(),
      subjectModel.countAll(),
    ]);

    res.json({
      success: true,
      averageAttendancePercentage,
      averageStudentPercentage,
      topPerformingStudent,
      totalSubjects,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getDashboardStats };
