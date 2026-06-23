import { useEffect, useState } from 'react';
import './HomePage.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function HomePage() {
  const [health, setHealth] = useState({ loading: true, data: null, error: null });

  useEffect(() => {
    async function checkHealth() {
      try {
        const response = await fetch(`${API_URL}/health`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Health check failed');
        }

        setHealth({ loading: false, data, error: null });
      } catch (error) {
        setHealth({ loading: false, data: null, error: error.message });
      }
    }

    checkHealth();
  }, []);

  return (
    <section className="home">
      <h1 className="home-title">Welcome to Student ERP</h1>
      <p className="home-subtitle">
        React frontend + Node.js backend + MySQL database
      </p>

      <div className="status-card">
        <h2 className="status-card-title">System Status</h2>

        {health.loading && <p className="status-loading">Checking backend connection...</p>}

        {!health.loading && health.error && (
          <p className="status-error">
            Backend unreachable: {health.error}
          </p>
        )}

        {!health.loading && health.data && (
          <ul className="status-list">
            <li>
              <span>API</span>
              <span className="status-ok">{health.data.message}</span>
            </li>
            <li>
              <span>Database</span>
              <span className="status-ok">{health.data.database}</span>
            </li>
            <li>
              <span>Timestamp</span>
              <span>{health.data.timestamp}</span>
            </li>
          </ul>
        )}
      </div>

      <p className="home-note">
        Phase 0 complete. Authentication and student CRUD will be added in later phases.
      </p>
    </section>
  );
}

export default HomePage;
