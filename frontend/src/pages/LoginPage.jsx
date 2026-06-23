import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LoginPage.css';

function LoginPage() {
  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="login-page">
        <p className="login-loading">Loading...</p>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email, password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      // #region agent log
      fetch('http://127.0.0.1:7778/ingest/7b94cca4-ac54-4374-bb20-0274c4e1d166',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c3856f'},body:JSON.stringify({sessionId:'c3856f',runId:'pre-fix',hypothesisId:'A,B',location:'LoginPage.jsx:handleSubmit-catch',message:'Login request failed on frontend',data:{errorMessage:err.message,status:err.response?.status||null,responseMessage:err.response?.data?.message||null,apiBaseUrl:import.meta.env.VITE_API_URL||'http://localhost:5000/api',pageOrigin:window.location.origin},timestamp:Date.now()})}).catch(()=>{});
      // #endregion
      const message =
        err.response?.data?.message || 'Login failed. Please try again.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h1 className="login-title">Student ERP</h1>
        <p className="login-subtitle">Sign in to your account</p>

        {error && <p className="login-error">{error}</p>}

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="login-label">
            Email
            <input
              type="email"
              className="login-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@studenterp.com"
              required
              autoComplete="email"
            />
          </label>

          <label className="login-label">
            Password
            <input
              type="password"
              className="login-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
            />
          </label>

          <button
            type="submit"
            className="login-button"
            disabled={submitting}
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
