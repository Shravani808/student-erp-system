import { useCallback, useEffect, useState } from 'react';
import {
  bulkMarkAttendance,
  exportAttendanceCsv,
  fetchAttendanceStats,
  fetchTodayAttendance,
  markAttendance,
  updateAttendance,
} from '../api/attendanceApi';
import AttendanceTable from '../components/Attendance/AttendanceTable';
import './AttendancePage.css';

function AttendancePage() {
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [todayDate, setTodayDate] = useState('');
  const [statusMap, setStatusMap] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [markingId, setMarkingId] = useState(null);
  const [savingAll, setSavingAll] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data = await fetchAttendanceStats();
      setStats(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load attendance statistics.');
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadToday = useCallback(async (search = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchTodayAttendance(search);
      setRecords(data.records);
      setTodayDate(data.date);
      const initialStatus = {};
      data.records.forEach((record) => {
        initialStatus[record.student_db_id] = record.status || 'Present';
      });
      setStatusMap(initialStatus);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load today\'s attendance.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  useEffect(() => {
    const timer = setTimeout(() => loadToday(searchTerm), 300);
    return () => clearTimeout(timer);
  }, [searchTerm, loadToday]);

  function handleStatusChange(studentDbId, status) {
    setStatusMap((prev) => ({ ...prev, [studentDbId]: status }));
  }

  async function handleMark(record) {
    const status = statusMap[record.student_db_id] || 'Present';
    setMarkingId(record.student_db_id);
    setError('');
    setSuccess('');
    try {
      if (record.attendance_id) {
        await updateAttendance(record.attendance_id, { status });
        setSuccess(`Attendance updated for ${record.name}.`);
      } else {
        await markAttendance({
          student_id: record.student_db_id,
          attendance_date: todayDate,
          status,
        });
        setSuccess(`Attendance marked for ${record.name}.`);
      }
      await loadToday(searchTerm);
      await loadStats();
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.join(', ') || 'Failed to save attendance.');
    } finally {
      setMarkingId(null);
    }
  }

  async function handleSaveAll() {
    setSavingAll(true);
    setError('');
    setSuccess('');
    try {
      const unmarked = records.filter((r) => !r.attendance_id);
      const marked = records.filter((r) => r.attendance_id);

      if (unmarked.length > 0) {
        await bulkMarkAttendance({
          attendance_date: todayDate,
          records: unmarked.map((r) => ({
            student_id: r.student_db_id,
            status: statusMap[r.student_db_id] || 'Present',
          })),
        });
      }

      for (const record of marked) {
        await updateAttendance(record.attendance_id, {
          status: statusMap[record.student_db_id] || record.status,
        });
      }

      setSuccess(`Attendance saved for ${records.length} student(s).`);
      await loadToday(searchTerm);
      await loadStats();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save all attendance.');
    } finally {
      setSavingAll(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    setError('');
    try {
      await exportAttendanceCsv();
      setSuccess('Attendance exported to CSV successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to export attendance.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <section className="attendance-page">
      <div className="attendance-header">
        <div>
          <h1 className="attendance-title">Attendance Management</h1>
          <p className="attendance-subtitle">Daily attendance for {todayDate || 'today'}</p>
        </div>
        <div className="attendance-header-actions">
          <button type="button" className="attendance-export-btn" onClick={handleExport} disabled={exporting}>
            {exporting ? 'Exporting...' : 'Export Attendance'}
          </button>
          <button type="button" className="attendance-save-all-btn" onClick={handleSaveAll} disabled={savingAll || loading}>
            {savingAll ? 'Saving All...' : 'Save All'}
          </button>
        </div>
      </div>

      <div className="attendance-stats-section">
        <h2 className="attendance-section-title">Today&apos;s Statistics</h2>
        {statsLoading && <p className="attendance-loading">Loading stats...</p>}
        {!statsLoading && stats && (
          <div className="attendance-stats-grid">
            <div className="attendance-stat-card attendance-stat-present">
              <span className="attendance-stat-label">Present Today</span>
              <span className="attendance-stat-value">{stats.presentToday}</span>
            </div>
            <div className="attendance-stat-card attendance-stat-absent">
              <span className="attendance-stat-label">Absent Today</span>
              <span className="attendance-stat-value">{stats.absentToday}</span>
            </div>
            <div className="attendance-stat-card attendance-stat-percent">
              <span className="attendance-stat-label">Attendance %</span>
              <span className="attendance-stat-value">{stats.attendancePercentage}%</span>
            </div>
          </div>
        )}
      </div>

      <div className="attendance-search">
        <input type="text" className="attendance-search-input" placeholder="Search by student ID, name, or course..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
      </div>

      {error && <p className="alert alert-error">{error}</p>}
      {success && <p className="alert alert-success">{success}</p>}

      {loading ? (
        <p className="attendance-loading">Loading attendance...</p>
      ) : (
        <AttendanceTable records={records} statusMap={statusMap} onStatusChange={handleStatusChange} onMark={handleMark} markingId={markingId} searchTerm={searchTerm} />
      )}
    </section>
  );
}

export default AttendancePage;
