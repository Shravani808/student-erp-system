-- Attendance module schema
-- Prerequisites: database/schema.sql applied
-- Usage: npm run db:attendance   (from backend/)

USE student_erp;

CREATE TABLE IF NOT EXISTS attendance (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  student_id      INT NOT NULL,
  attendance_date DATE NOT NULL,
  status          ENUM('Present', 'Absent') NOT NULL,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_attendance_student
    FOREIGN KEY (student_id) REFERENCES students(id)
    ON DELETE CASCADE,
  CONSTRAINT uq_attendance_student_date
    UNIQUE (student_id, attendance_date)
);

CREATE INDEX idx_attendance_date ON attendance (attendance_date);
CREATE INDEX idx_attendance_student ON attendance (student_id);
CREATE INDEX idx_attendance_status ON attendance (status);
