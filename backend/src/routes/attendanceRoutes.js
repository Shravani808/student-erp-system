const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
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
} = require('../controllers/attendanceController');

const router = express.Router();

router.use(authMiddleware);

router.get('/stats', getAttendanceStats);
router.get('/export', exportAttendance);
router.get('/today', getTodayAttendance);
router.post('/bulk', bulkMarkAttendance);
router.get('/student/:studentId/summary', getStudentAttendanceSummary);
router.get('/student/:studentId/monthly', getStudentMonthlyReport);
router.get('/student/:studentId', getStudentAttendanceHistory);
router.post('/', markAttendance);
router.put('/:id', updateAttendance);
router.delete('/:id', deleteAttendance);

module.exports = router;
