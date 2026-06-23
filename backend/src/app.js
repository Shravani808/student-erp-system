const express = require('express');
const cors = require('cors');
const healthRoutes = require('./routes/healthRoutes');
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const subjectRoutes = require('./routes/subjectRoutes');
const marksRoutes = require('./routes/marksRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

const configuredFrontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use((req, res, next) => {
  if (req.path.startsWith('/api/auth/login') && req.method === 'POST') {
    // #region agent log
    fetch('http://127.0.0.1:7778/ingest/7b94cca4-ac54-4374-bb20-0274c4e1d166',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c3856f'},body:JSON.stringify({sessionId:'c3856f',runId:'pre-fix',hypothesisId:'A',location:'app.js:cors-precheck',message:'Login request received at backend',data:{origin:req.headers.origin||null,configuredFrontendUrl,originMatches:req.headers.origin===configuredFrontendUrl},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
  }
  next();
});

app.use(cors({
  origin: configuredFrontendUrl,
  credentials: true,
}));

app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Student ERP API',
    version: '1.0.0',
  });
});

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/marks', marksRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use(errorHandler);

module.exports = app;
