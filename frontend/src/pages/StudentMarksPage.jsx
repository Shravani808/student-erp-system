import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  createMark,
  deleteMark,
  fetchStudentMarks,
  fetchStudentMarksSummary,
  fetchSubjects,
  updateMark,
} from '../api/marksApi';
import './StudentMarksPage.css';

const EMPTY_FORM = {
  subject_id: '',
  marks_obtained: '',
  max_marks: '100',
  exam_type: 'Midterm',
};

function StudentMarksPage() {
  const { studentId } = useParams();
  const [student, setStudent] = useState(null);
  const [marks, setMarks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [summary, setSummary] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [marksData, summaryData, subjectsData] = await Promise.all([
        fetchStudentMarks(studentId),
        fetchStudentMarksSummary(studentId),
        fetchSubjects(),
      ]);
      setStudent(marksData.student);
      setMarks(marksData.marks);
      setSummary(summaryData.summary);
      setSubjects(subjectsData.subjects);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load marks.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [studentId]);

  function handleFormChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function startEdit(mark) {
    setEditingId(mark.id);
    setForm({
      subject_id: String(mark.subject_id),
      marks_obtained: String(mark.marks_obtained),
      max_marks: String(mark.max_marks),
      exam_type: mark.exam_type,
    });
    setError('');
    setSuccess('');
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      student_id: Number(studentId),
      subject_id: Number(form.subject_id),
      marks_obtained: Number(form.marks_obtained),
      max_marks: Number(form.max_marks),
      exam_type: form.exam_type.trim(),
    };

    try {
      if (editingId) {
        await updateMark(editingId, payload);
        setSuccess('Marks updated successfully.');
      } else {
        await createMark(payload);
        setSuccess('Marks added successfully.');
      }
      cancelEdit();
      await loadData();
    } catch (err) {
      const msg =
        err.response?.data?.errors?.join(', ') ||
        err.response?.data?.message ||
        'Failed to save marks.';
      setError(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this mark record?')) return;
    setError('');
    setSuccess('');
    try {
      await deleteMark(id);
      setSuccess('Mark record deleted.');
      if (editingId === id) cancelEdit();
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete mark.');
    }
  }

  if (loading) {
    return <p className="student-marks-loading">Loading marks...</p>;
  }

  return (
    <section className="student-marks-page">
      <Link to="/marks" className="student-marks-back">← Back to Marks Management</Link>

      <h1 className="student-marks-title">
        Marks — {student?.name} ({student?.student_id})
      </h1>

      {error && <p className="alert alert-error">{error}</p>}
      {success && <p className="alert alert-success">{success}</p>}

      {summary && (
        <div className="marks-summary-grid">
          <div className="marks-summary-card marks-summary-grade">
            <span className="marks-summary-label">Grade</span>
            <span className="marks-summary-value">{summary.grade}</span>
          </div>
          <div className="marks-summary-card">
            <span className="marks-summary-label">Percentage</span>
            <span className="marks-summary-value">{summary.percentage}%</span>
          </div>
          <div className="marks-summary-card">
            <span className="marks-summary-label">Total Marks</span>
            <span className="marks-summary-value">{summary.totalMarks}</span>
          </div>
          <div className="marks-summary-card">
            <span className="marks-summary-label">Subjects</span>
            <span className="marks-summary-value">{summary.totalSubjects}</span>
          </div>
        </div>
      )}

      <div className="student-marks-card">
        <h2>{editingId ? 'Edit Marks' : 'Add Marks'}</h2>
        <form className="student-marks-form" onSubmit={handleSubmit}>
          <select name="subject_id" value={form.subject_id} onChange={handleFormChange} required>
            <option value="">Select subject</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.subject_name}</option>
            ))}
          </select>
          <input
            type="number"
            name="marks_obtained"
            value={form.marks_obtained}
            onChange={handleFormChange}
            placeholder="Marks obtained"
            min="0"
            required
          />
          <input
            type="number"
            name="max_marks"
            value={form.max_marks}
            onChange={handleFormChange}
            placeholder="Max marks"
            min="1"
            required
          />
          <input
            type="text"
            name="exam_type"
            value={form.exam_type}
            onChange={handleFormChange}
            placeholder="Exam type"
            required
          />
          <div className="student-marks-form-actions">
            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Marks' : 'Add Marks'}
            </button>
            {editingId && (
              <button type="button" className="btn-cancel" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="student-marks-card">
        <h2>Marks History</h2>
        {marks.length === 0 ? (
          <p className="student-marks-empty">No marks recorded yet.</p>
        ) : (
          <table className="student-marks-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Exam Type</th>
                <th>Marks</th>
                <th>Percentage</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {marks.map((mark) => {
                const pct = ((mark.marks_obtained / mark.max_marks) * 100).toFixed(1);
                return (
                  <tr key={mark.id}>
                    <td>{mark.subject_name}</td>
                    <td>{mark.exam_type}</td>
                    <td>{mark.marks_obtained} / {mark.max_marks}</td>
                    <td>{pct}%</td>
                    <td className="student-marks-actions">
                      <button type="button" onClick={() => startEdit(mark)}>Edit</button>
                      <button type="button" className="btn-delete" onClick={() => handleDelete(mark.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}

export default StudentMarksPage;
