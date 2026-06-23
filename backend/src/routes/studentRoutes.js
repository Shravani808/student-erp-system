const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getAllStudents,
  getStudentStats,
  exportStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');

const router = express.Router();

router.use(authMiddleware);

router.get('/stats', getStudentStats);
router.get('/export', exportStudents);
router.get('/', getAllStudents);
router.get('/:id', getStudentById);
router.post('/', createStudent);
router.put('/:id', updateStudent);
router.delete('/:id', deleteStudent);

module.exports = router;
