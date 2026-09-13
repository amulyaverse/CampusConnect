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

  // Quick fill helper for examiner testing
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
    <div style={{ padding: '4rem 1.5rem', display: 'flex', justifyContent: 'center' }}>
      <div style={{ maxWidth: '460px', width: '100%' }}>
        {/* Card */}
        <div className="card" style={{ padding: '2.5rem', boxShadow: 'var(--shadow-lg)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--brand-gradient)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                color: '#fff',
                marginBottom: '1rem'
              }}
            >
              🎓
            </div>
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Welcome Back</h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Sign in to manage your campus event registrations and passes.
            </p>
          </div>

          {/* Quick Fill Test Accounts */}
          <div
            style={{
              padding: '1rem',
              backgroundColor: 'var(--bg-surface-secondary)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              marginBottom: '1.5rem'
            }}
          >
            <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
              ⚡ 1-Click Demo Accounts (Test Convenience)
            </span>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleQuickFill('student')}
                style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
              >
                👨‍🎓 Student
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleQuickFill('organizer')}
                style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
              >
                🏛️ Organizer
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleQuickFill('admin')}
                style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}
              >
                👑 Admin
              </button>
            </div>
          </div>

          {errorMsg && (
            <div
              style={{
                padding: '0.75rem 1rem',
                backgroundColor: 'rgba(244, 63, 94, 0.1)',
                border: '1px solid rgba(244, 63, 94, 0.3)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--accent-rose)',
                fontSize: '0.85rem',
                fontWeight: 500,
                marginBottom: '1.25rem'
              }}
            >
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                <span>Email Address</span>
              </label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="e.g. student@nsut.ac.in"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>Password</span>
              </label>
              <input
                type="password"
                name="password"
                className="form-control"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              style={{ width: '100%', marginTop: '0.75rem' }}
            >
              {loading ? 'Authenticating...' : 'Sign In 🚀'}
            </button>
          </form>

          <div
            style={{
              textAlign: 'center',
              marginTop: '1.75rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--border-subtle)',
              fontSize: '0.9rem',
              color: 'var(--text-muted)'
            }}
          >
            Don't have an account yet?{' '}
            <Link to="/signup" style={{ fontWeight: 700, color: 'var(--brand-primary)' }}>
              Sign Up here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
