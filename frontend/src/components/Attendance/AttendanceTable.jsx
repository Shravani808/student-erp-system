import { Link } from 'react-router-dom';
import './AttendanceTable.css';

function AttendanceTable({
  records,
  statusMap,
  onStatusChange,
  onMark,
  markingId,
  searchTerm,
}) {
  if (records.length === 0) {
    return (
      <div className="attendance-empty">
        <p>
          {searchTerm
            ? 'No students found matching your search.'
            : 'No students available for attendance.'}
        </p>
      </div>
    );
  }

  return (
    <div className="attendance-table-wrapper">
      <table className="attendance-table">
        <thead>
          <tr>
            <th>Student ID</th>
            <th>Name</th>
            <th>Course</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => {
            const currentStatus =
              statusMap[record.student_db_id] ||
              record.status ||
              'Present';
            const isMarked = Boolean(record.attendance_id);

            return (
              <tr key={record.student_db_id}>
                <td>{record.student_id}</td>
                <td>{record.name}</td>
                <td>{record.course}</td>
                <td>
                  <select
                    className="attendance-select"
                    value={currentStatus}
                    onChange={(e) =>
                      onStatusChange(record.student_db_id, e.target.value)
                    }
                  >
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                  </select>
                  {isMarked && (
                    <span className="attendance-marked-badge">Marked</span>
                  )}
                </td>
                <td className="attendance-actions">
                  <button
                    type="button"
                    className="attendance-mark-btn"
                    onClick={() => onMark(record)}
                    disabled={markingId === record.student_db_id}
                  >
                    {markingId === record.student_db_id
                      ? 'Saving...'
                      : isMarked
                        ? 'Update'
                        : 'Mark Attendance'}
                  </button>
                  <Link
                    to={`/attendance/student/${record.student_db_id}`}
                    className="attendance-history-link"
                  >
                    History
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default AttendanceTable;
