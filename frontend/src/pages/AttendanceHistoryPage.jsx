import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  fetchStudentAttendanceHistory,
  fetchStudentAttendanceSummary,
  fetchStudentMonthlyReport,
} from '../api/attendanceApi';
import './AttendanceHistoryPage.css';

function AttendanceHistoryPage() {
  const { studentId } = useParams();
  const [student, setStudent] = useState(null);
  const [history, setHistory] = useState([]);
  const [summary, setSummary] = useState(null);
  const [monthlyReport, setMonthlyReport] = useState(null);
  const [month, setMonth] = useState(String(new Date().getMonth() + 1));
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadHistory() {
      setLoading(true);
      setError('');
      try {
        const [historyData, summaryData] = await Promise.all([
          fetchStudentAttendanceHistory(studentId),
          fetchStudentAttendanceSummary(studentId),
        ]);
        setStudent(historyData.student);
        setHistory(historyData.history);
        setSummary(summaryData);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load attendance history.');
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, [studentId]);

  useEffect(() => {
    async function loadMonthly() {
      try {
        const data = await fetchStudentMonthlyReport(studentId, Number(month), Number(year));
        setMonthlyReport(data);
      } catch {
        setMonthlyReport(null);
      }
    }
    if (studentId && month && year) loadMonthly();
  }, [studentId, month, year]);

  if (loading) {
    return <p className="history-loading">Loading attendance history...</p>;
  }

  return (
    <section className="attendance-history">
      <div className="history-header">
        <div>
          <h1 className="history-title">Attendance History</h1>
          {student && (
            <p className="history-subtitle">
              {student.name} ({student.student_id}) — {student.course}
            </p>
          )}
        </div>
        <Link to="/attendance" className="history-back-link">← Back to Attendance</Link>
      </div>

      {error && <p className="alert alert-error">{error}</p>}

      {summary && (
        <div className="history-summary-grid">
          <div className="history-summary-card history-summary-pct">
            <span className="history-summary-label">Attendance %</span>
            <span className="history-summary-value">{summary.attendancePercentage}%</span>
          </div>
          <div className="history-summary-card">
            <span className="history-summary-label">Present Days</span>
            <span className="history-summary-value">{summary.presentDays}</span>
          </div>
          <div className="history-summary-card">
            <span className="history-summary-label">Absent Days</span>
            <span className="history-summary-value">{summary.absentDays}</span>
          </div>
        </div>
      )}

      <div className="monthly-report-section">
        <h2 className="monthly-report-title">Monthly Report</h2>
        <div className="monthly-selectors">
          <label>
            Month
            <select value={month} onChange={(e) => setMonth(e.target.value)}>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>{i + 1}</option>
              ))}
            </select>
          </label>
          <label>
            Year
            <select value={year} onChange={(e) => setYear(e.target.value)}>
              {[2024, 2025, 2026, 2027].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </label>
        </div>
        {monthlyReport && (
          <div className="monthly-report-card">
            <h3>{monthlyReport.month}</h3>
            <p>Present: {monthlyReport.presentDays} | Absent: {monthlyReport.absentDays}</p>
            <p className="monthly-pct">{monthlyReport.attendancePercentage}% attendance</p>
          </div>
        )}
      </div>

      {!error && history.length === 0 && (
        <div className="history-empty"><p>No attendance records found for this student.</p></div>
      )}

      {!error && history.length > 0 && (
        <div className="history-table-wrapper">
          <table className="history-table">
            <thead>
              <tr><th>Date</th><th>Status</th><th>Recorded At</th></tr>
            </thead>
            <tbody>
              {history.map((record) => (
                <tr key={record.id}>
                  <td>{record.attendance_date}</td>
                  <td>
                    <span className={record.status === 'Present' ? 'status-badge status-present' : 'status-badge status-absent'}>
                      {record.status}
                    </span>
                  </td>
                  <td>{new Date(record.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default AttendanceHistoryPage;
