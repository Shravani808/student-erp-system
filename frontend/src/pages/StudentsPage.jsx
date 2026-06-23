import { useCallback, useEffect, useState } from 'react';
import {
  createStudent,
  deleteStudent,
  exportStudentsCsv,
  fetchStudents,
  updateStudent,
} from '../api/studentApi';
import StudentForm from '../components/Students/StudentForm';
import StudentTable from '../components/Students/StudentTable';
import './StudentsPage.css';

function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formMode, setFormMode] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const loadStudents = useCallback(async (search = '') => {
    setLoading(true);
    setError('');

    try {
      const response = await fetchStudents(search);
      setStudents(response.students);
    } catch (err) {
      const message =
        err.response?.data?.message || 'Failed to load students.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadStudents(searchTerm);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, loadStudents]);

  function clearMessages() {
    setError('');
    setSuccess('');
  }

  function openAddForm() {
    clearMessages();
    setSelectedStudent(null);
    setFormMode('add');
  }

  function openEditForm(student) {
    clearMessages();
    setSelectedStudent(student);
    setFormMode('edit');
  }

  function closeForm() {
    setFormMode(null);
    setSelectedStudent(null);
  }

  async function handleCreate(payload) {
    setSubmitting(true);
    clearMessages();

    try {
      await createStudent(payload);
      setSuccess('Student added successfully.');
      closeForm();
      await loadStudents(searchTerm);
    } catch (err) {
      const message =
        err.response?.data?.errors?.join(', ') ||
        err.response?.data?.message ||
        'Failed to add student.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdate(payload) {
    setSubmitting(true);
    clearMessages();

    try {
      await updateStudent(selectedStudent.id, payload);
      setSuccess('Student updated successfully.');
      closeForm();
      await loadStudents(searchTerm);
    } catch (err) {
      const message =
        err.response?.data?.errors?.join(', ') ||
        err.response?.data?.message ||
        'Failed to update student.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(student) {
    const confirmed = window.confirm(
      `Delete student "${student.name}" (${student.student_id})?`
    );

    if (!confirmed) return;

    setDeletingId(student.id);
    clearMessages();

    try {
      await deleteStudent(student.id);
      setSuccess('Student deleted successfully.');
      await loadStudents(searchTerm);
    } catch (err) {
      const message =
        err.response?.data?.message || 'Failed to delete student.';
      setError(message);
    } finally {
      setDeletingId(null);
    }
  }

  async function handleExport() {
    setExporting(true);
    clearMessages();

    try {
      await exportStudentsCsv();
      setSuccess('Students exported to CSV successfully.');
    } catch (err) {
      const message =
        err.response?.data?.message || 'Failed to export students.';
      setError(message);
    } finally {
      setExporting(false);
    }
  }

  return (
    <section className="students-page">
      <div className="students-header">
        <div>
          <h1 className="students-title">Student Management</h1>
          <p className="students-subtitle">Manage student records</p>
        </div>
        <div className="students-header-actions">
          <button
            type="button"
            className="students-export-btn"
            onClick={handleExport}
            disabled={exporting}
          >
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
          <button type="button" className="students-add-btn" onClick={openAddForm}>
            + Add Student
          </button>
        </div>
      </div>

      <div className="students-search">
        <input
          type="text"
          className="students-search-input"
          placeholder="Search by student ID, name, or course..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {error && <p className="alert alert-error">{error}</p>}
      {success && <p className="alert alert-success">{success}</p>}

      {loading ? (
        <p className="students-loading">Loading students...</p>
      ) : (
        <StudentTable
          students={students}
          onEdit={openEditForm}
          onDelete={handleDelete}
          deletingId={deletingId}
          searchTerm={searchTerm}
        />
      )}

      {formMode && (
        <StudentForm
          mode={formMode}
          initialData={selectedStudent}
          onSubmit={formMode === 'edit' ? handleUpdate : handleCreate}
          onCancel={closeForm}
          submitting={submitting}
        />
      )}
    </section>
  );
}

export default StudentsPage;
