import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchStudents } from '../api/studentApi';
import { createSubject, fetchSubjects } from '../api/marksApi';
import './MarksPage.css';

function MarksPage() {
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjectName, setSubjectName] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [subjectsData, studentsData] = await Promise.all([
        fetchSubjects(),
        fetchStudents(searchTerm),
      ]);
      setSubjects(subjectsData.subjects);
      setStudents(studentsData.students);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load marks data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => loadData(), 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  async function handleAddSubject(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      await createSubject(subjectName);
      setSubjectName('');
      setSuccess('Subject added successfully.');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add subject.');
    }
  }

  return (
    <section className="marks-page">
      <h1 className="marks-title">Marks Management</h1>
      <p className="marks-subtitle">Manage subjects and student marks</p>

      {error && <p className="alert alert-error">{error}</p>}
      {success && <p className="alert alert-success">{success}</p>}

      <div className="marks-card">
        <h2>Add Subject</h2>
        <form className="marks-form" onSubmit={handleAddSubject}>
          <input
            type="text"
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            placeholder="Subject name"
            required
          />
          <button type="submit">Add Subject</button>
        </form>
        <div className="subject-tags">
          {subjects.map((s) => (
            <span key={s.id} className="subject-tag">{s.subject_name}</span>
          ))}
        </div>
      </div>

      <div className="marks-card">
        <h2>Student Marks</h2>
        <input
          type="text"
          className="marks-search"
          placeholder="Search students..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {loading ? (
          <p className="marks-loading">Loading...</p>
        ) : (
          <table className="marks-student-table">
            <thead>
              <tr><th>Student ID</th><th>Name</th><th>Course</th><th>Action</th></tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td>{s.student_id}</td>
                  <td>{s.name}</td>
                  <td>{s.course}</td>
                  <td>
                    <Link to={`/marks/student/${s.id}`} className="marks-link">View Marks</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

export default MarksPage;
