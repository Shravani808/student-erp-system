const express = require('express');
const { testConnection } = require('../config/db');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    await testConnection();

    res.json({
      success: true,
      message: 'Server is running',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    error.statusCode = 503;
    error.message = 'Server is running but database is not connected';
    next(error);
  }
});

module.exports = router;
