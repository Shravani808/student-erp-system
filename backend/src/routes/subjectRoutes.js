const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { getAllSubjects, createSubject } = require('../controllers/subjectController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', getAllSubjects);
router.post('/', createSubject);

module.exports = router;
