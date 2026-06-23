-- Student ERP schema (Phase 1 — approved)
-- Prerequisites: run database/init.sql first
-- Usage: npm run db:schema   (from backend/)

USE student_erp;

-- Login users (no public registration — admin seeded manually)
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('admin', 'staff') NOT NULL DEFAULT 'staff'
);

-- Students
CREATE TABLE IF NOT EXISTS students (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  student_id  VARCHAR(50)  NOT NULL UNIQUE,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) UNIQUE,
  course      VARCHAR(100) NOT NULL,
  year        INT          NOT NULL,
  phone       VARCHAR(20)
);
