import { Link } from 'react-router-dom';
import './StudentTable.css';

function StudentTable({ students, onEdit, onDelete, deletingId, searchTerm }) {
  if (students.length === 0) {
    return (
      <div className="table-empty">
        <p>
          {searchTerm
            ? 'No students found matching your search.'
            : 'No students found. Click "Add Student" to create one.'}
        </p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="student-table">
        <thead>
          <tr>
            <th>Student ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Course</th>
            <th>Year</th>
            <th>Phone</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student) => (
            <tr key={student.id}>
              <td>{student.student_id}</td>
              <td>{student.name}</td>
              <td>{student.email || '—'}</td>
              <td>{student.course}</td>
              <td>{student.year}</td>
              <td>{student.phone || '—'}</td>
              <td className="table-actions">
                <Link
                  to={`/students/${student.id}`}
                  className="table-btn table-btn-view"
                >
                  View Details
                </Link>
                <button
                  type="button"
                  className="table-btn table-btn-edit"
                  onClick={() => onEdit(student)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="table-btn table-btn-delete"
                  onClick={() => onDelete(student)}
                  disabled={deletingId === student.id}
                >
                  {deletingId === student.id ? 'Deleting...' : 'Delete'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default StudentTable;
