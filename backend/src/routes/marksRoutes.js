const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  getStudentMarks,
  getStudentMarksSummary,
  createMark,
  updateMark,
  deleteMark,
} = require('../controllers/marksController');

const router = express.Router();

router.use(authMiddleware);

router.get('/student/:studentId/summary', getStudentMarksSummary);
router.get('/student/:studentId', getStudentMarks);
router.post('/', createMark);
router.put('/:id', updateMark);
router.delete('/:id', deleteMark);

module.exports = router;
