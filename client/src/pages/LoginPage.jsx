import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const LoginPage = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/dashboard';

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      const res = await login(formData);
      if (res?.user?.role === 'admin' || res?.user?.role === 'organizer') {
        navigate(from === '/dashboard' ? '/admin' : from, { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  // Quick fill helper for convenience
  const handleQuickFill = (role) => {
    if (role === 'admin') {
      setFormData({ email: 'admin@nsut.ac.in', password: 'Admin@123' });
    } else if (role === 'organizer') {
      setFormData({ email: 'organizer@nsut.ac.in', password: 'Organizer@123' });
    } else {
      setFormData({ email: 'student@nsut.ac.in', password: 'Student@123' });
    }
    setErrorMsg('');
  };

  return (
    <div className="auth-split-layout">
      {/* =========================================================
          Left Visual Side (Screen #7 Specification)
      ========================================================= */}
      <div className="auth-visual-side">
        <img
          src="/assets/anime-students-group.jpg"
          alt="Campus student adventure"
          className="auth-visual-bg"
        />
        <div className="auth-visual-overlay" />

        <div className="auth-visual-content">
          <span className="doodle-text" style={{ color: '#a7f3d0', fontSize: '1.25rem', marginBottom: '0.5rem' }}>
            Good People, Great Times ♡
          </span>
          <h2>Your next campus adventure starts here.</h2>
          <p>
            Sign in to access events, communities, and amazing campus opportunities.
          </p>
        </div>
      </div>

      {/* =========================================================
          Right Form Side (Screen #7 Specification)
      ========================================================= */}
      <div className="auth-form-side">
        <div className="auth-card-inner">
          <div style={{ marginBottom: '1.75rem' }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '1.25rem' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--brand-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                  fontSize: '1rem'
                }}
              >
                🎓
              </div>
              <strong style={{ fontSize: '1.15rem', color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
                CampusConnect
              </strong>
            </div>

            <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem', letterSpacing: '-0.03em' }}>
              Welcome Back
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Sign in to your CampusConnect account
            </p>
          </div>

          {/* Quick Demo Fill Buttons */}
          <div
            style={{
              padding: '0.75rem',
              backgroundColor: 'var(--bg-surface-secondary)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              marginBottom: '1.25rem'
            }}
          >
            <span style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', marginBottom: '0.4rem', letterSpacing: '0.05em' }}>
              ⚡ 1-Click Demo Accounts
            </span>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleQuickFill('student')}
                style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
              >
                👨‍🎓 Student
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleQuickFill('organizer')}
                style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
              >
                🏛️ Organizer
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleQuickFill('admin')}
                style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
              >
                👑 Admin
              </button>
            </div>
          </div>

          {errorMsg && (
            <div
              style={{
                padding: '0.65rem 0.85rem',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.25)',
                borderRadius: 'var(--radius-md)',
                color: '#dc2626',
                fontSize: '0.85rem',
                fontWeight: 500,
                marginBottom: '1rem'
              }}
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                <span>University Email</span>
              </label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="student@nsut.ac.in"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>
                  <span>Password</span>
                </label>
                <a href="#forgot" style={{ fontSize: '0.78rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
                  Forgot password?
                </a>
              </div>
              <input
                type="password"
                name="password"
                className="form-control"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
                style={{ marginTop: '0.35rem' }}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              style={{ width: '100%', marginTop: '0.75rem' }}
            >
              {loading ? 'Signing In...' : 'Sign In →'}
            </button>
          </form>

          <div
            style={{
              textAlign: 'center',
              marginTop: '1.5rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--border-subtle)',
              fontSize: '0.88rem',
              color: 'var(--text-muted)'
            }}
          >
            Don't have an account?{' '}
            <Link to="/signup" style={{ fontWeight: 700, color: 'var(--brand-primary)' }}>
              Join for Free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
