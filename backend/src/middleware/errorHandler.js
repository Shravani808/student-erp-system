function errorHandler(err, req, res, next) {
  console.error(err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  if (err.code === 'ER_DUP_ENTRY') {
    statusCode = 409;
    if (err.message.includes('uq_attendance_student_date')) {
      message = 'Attendance already marked for this student on this date';
    } else if (err.message.includes('student_id')) {
      message = 'A student with this student_id already exists';
    } else if (err.message.includes('email')) {
      message = 'A student with this email already exists';
    } else {
      message = 'Duplicate entry';
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.errors && { errors: err.errors }),
  });
}

module.exports = errorHandler;
