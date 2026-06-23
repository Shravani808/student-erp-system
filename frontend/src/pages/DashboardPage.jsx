import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAttendanceStats } from '../api/attendanceApi';
import { fetchDashboardStats } from '../api/dashboardApi';
import { fetchStudentStats } from '../api/studentApi';
import { useAuth } from '../context/AuthContext';
import './DashboardPage.css';

function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [attendanceStats, setAttendanceStats] = useState(null);
  const [erpStats, setErpStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [attendanceLoading, setAttendanceLoading] = useState(true);
  const [erpLoading, setErpLoading] = useState(true);
  const [statsError, setStatsError] = useState('');
  const [attendanceError, setAttendanceError] = useState('');
  const [erpError, setErpError] = useState('');

  useEffect(() => {
    async function loadStats() {
      setStatsLoading(true);
      setStatsError('');

      try {
        const data = await fetchStudentStats();
        setStats(data);
      } catch (err) {
        const message =
          err.response?.data?.message || 'Failed to load student statistics.';
        setStatsError(message);
      } finally {
        setStatsLoading(false);
      }
    }

    async function loadAttendanceStats() {
      setAttendanceLoading(true);
      setAttendanceError('');

      try {
        const data = await fetchAttendanceStats();
        setAttendanceStats(data);
      } catch (err) {
        const message =
          err.response?.data?.message || 'Failed to load attendance statistics.';
        setAttendanceError(message);
      } finally {
        setAttendanceLoading(false);
      }
    }

    async function loadErpStats() {
      setErpLoading(true);
      setErpError('');

      try {
        const data = await fetchDashboardStats();
        setErpStats(data);
      } catch (err) {
        const message =
          err.response?.data?.message || 'Failed to load ERP statistics.';
        setErpError(message);
      } finally {
        setErpLoading(false);
      }
    }

    loadStats();
    loadAttendanceStats();
    loadErpStats();
  }, []);

  return (
    <section className="dashboard">
      <h1 className="dashboard-title">Dashboard</h1>
      <p className="dashboard-welcome">
        Welcome back, <strong>{user?.email}</strong>
      </p>

      <div className="stats-section">
        <h2 className="dashboard-section-title">Attendance Today</h2>

        {attendanceLoading && (
          <p className="stats-loading">Loading attendance statistics...</p>
        )}

        {attendanceError && (
          <p className="alert alert-error">{attendanceError}</p>
        )}

        {!attendanceLoading && !attendanceError && attendanceStats && (
          <div className="stats-grid">
            <div className="stat-card stat-card-present">
              <span className="stat-label">Present Today</span>
              <span className="stat-value">{attendanceStats.presentToday}</span>
            </div>
            <div className="stat-card stat-card-absent">
              <span className="stat-label">Absent Today</span>
              <span className="stat-value">{attendanceStats.absentToday}</span>
            </div>
            <div className="stat-card stat-card-attendance-pct">
              <span className="stat-label">Attendance %</span>
              <span className="stat-value">
                {attendanceStats.attendancePercentage}%
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="stats-section">
        <h2 className="dashboard-section-title">Student Statistics</h2>

        {statsLoading && (
          <p className="stats-loading">Loading statistics...</p>
        )}

        {statsError && (
          <p className="alert alert-error">{statsError}</p>
        )}

        {!statsLoading && !statsError && stats && (
          <div className="stats-grid">
            <div className="stat-card stat-card-total">
              <span className="stat-label">Total Students</span>
              <span className="stat-value">{stats.total}</span>
            </div>
            <div className="stat-card stat-card-year1">
              <span className="stat-label">First Year</span>
              <span className="stat-value">{stats.year1}</span>
            </div>
            <div className="stat-card stat-card-year2">
              <span className="stat-label">Second Year</span>
              <span className="stat-value">{stats.year2}</span>
            </div>
            <div className="stat-card stat-card-year3">
              <span className="stat-label">Third Year</span>
              <span className="stat-value">{stats.year3}</span>
            </div>
            <div className="stat-card stat-card-year4">
              <span className="stat-label">Fourth Year</span>
              <span className="stat-value">{stats.year4}</span>
            </div>
          </div>
        )}
      </div>

      <div className="dashboard-card">
        <h2 className="dashboard-card-title">Account Info</h2>
        <ul className="dashboard-info">
          <li>
            <span>Email</span>
            <span>{user?.email}</span>
          </li>
          <li>
            <span>Role</span>
            <span className="dashboard-role">{user?.role}</span>
          </li>
        </ul>
      </div>

      <div className="dashboard-card">
        <h2 className="dashboard-card-title">Quick Links</h2>
        <div className="dashboard-links">
          <Link to="/students" className="dashboard-link">
            Go to Student Management →
          </Link>
          <Link to="/attendance" className="dashboard-link">
            Go to Attendance Management →
          </Link>
          <Link to="/marks" className="dashboard-link">
            Go to Marks Management →
          </Link>
        </div>
      </div>
    </section>
  );
}

export default DashboardPage;
