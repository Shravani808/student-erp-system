import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchStudentById } from '../api/studentApi';
import './StudentDetailsPage.css';

function StudentDetailsPage() {
  const { id } = useParams();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadStudent() {
      setLoading(true);
      setError('');

      try {
        const response = await fetchStudentById(id);
        setStudent(response.student);
      } catch (err) {
        const message =
          err.response?.data?.message || 'Failed to load student details.';
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    loadStudent();
  }, [id]);

  if (loading) {
    return <p className="details-loading">Loading student details...</p>;
  }

  if (error) {
    return (
      <section className="student-details">
        <p className="alert alert-error">{error}</p>
        <Link to="/students" className="details-back-link">
          ← Back to Student Management
        </Link>
      </section>
    );
  }

  return (
    <section className="student-details">
      <div className="details-header">
        <div>
          <h1 className="details-title">Student Details</h1>
          <p className="details-subtitle">{student.name}</p>
        </div>
        <Link to="/students" className="details-back-link">
          ← Back to Student Management
        </Link>
      </div>

      <div className="details-card">
        <ul className="details-list">
          <li>
            <span className="details-label">Student ID</span>
            <span className="details-value">{student.student_id}</span>
          </li>
          <li>
            <span className="details-label">Name</span>
            <span className="details-value">{student.name}</span>
          </li>
          <li>
            <span className="details-label">Email</span>
            <span className="details-value">{student.email || '—'}</span>
          </li>
          <li>
            <span className="details-label">Course</span>
            <span className="details-value">{student.course}</span>
          </li>
          <li>
            <span className="details-label">Year</span>
            <span className="details-value">Year {student.year}</span>
          </li>
          <li>
            <span className="details-label">Phone</span>
            <span className="details-value">{student.phone || '—'}</span>
          </li>
        </ul>
      </div>
    </section>
  );
}

export default StudentDetailsPage;
