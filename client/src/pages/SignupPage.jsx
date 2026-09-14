import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const SignupPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    studentId: '',
    department: 'Computer Engineering (COE)',
    role: 'student',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      setErrorMsg('Please complete all required fields.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (formData.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    try {
      setLoading(true);
      setErrorMsg('');
      const res = await signup(formData);
      if (res?.user?.role === 'admin' || res?.user?.role === 'organizer') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split-layout">
      {/* =========================================================
          Left Visual Side (Screen #8 Specification)
      ========================================================= */}
      <div className="auth-visual-side">
        <img
          src="/assets/anime-students-group.jpg"
          alt="Students community together"
          className="auth-visual-bg"
        />
        <div className="auth-visual-overlay" />

        <div className="auth-visual-content">
          <span className="doodle-text" style={{ color: '#a7f3d0', fontSize: '1.25rem', marginBottom: '0.5rem' }}>
            Built for Students, By Students ♡
          </span>
          <h2>Find your people. Shape your campus story.</h2>
          <p>
            Join thousands of students and be part of something bigger. Discover events, societies, and workshops across campus.
          </p>
        </div>
      </div>

      {/* =========================================================
          Right Form Side (Screen #8 Specification)
      ========================================================= */}
      <div className="auth-form-side">
        <div className="auth-card-inner" style={{ maxWidth: '480px' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '1rem' }}>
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
              Create an Account
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Join CampusConnect to get started.
            </p>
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
                <span>Full Name</span>
                <span className="required">*</span>
              </label>
              <input
                type="text"
                name="name"
                className="form-control"
                placeholder="e.g. Aditi Sharma"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <span>University Email</span>
                  <span className="required">*</span>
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
                <label className="form-label">
                  <span>Student Roll / ID</span>
                </label>
                <input
                  type="text"
                  name="studentId"
                  className="form-control"
                  placeholder="e.g. 2024UCO1500"
                  value={formData.studentId}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <span>Department</span>
                </label>
                <select
                  name="department"
                  className="form-control"
                  value={formData.department}
                  onChange={handleChange}
                >
                  <option value="Computer Engineering (COE)">Computer Engineering (COE)</option>
                  <option value="Information Technology (IT)">Information Technology (IT)</option>
                  <option value="Artificial Intelligence (AI/DS)">Artificial Intelligence (AI/DS)</option>
                  <option value="Electronics & Communication (ECE)">Electronics & Communication (ECE)</option>
                  <option value="Electrical Engineering (EE)">Electrical Engineering (EE)</option>
                  <option value="Mechanical Engineering (ME)">Mechanical Engineering (ME)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <span>Account Role</span>
                </label>
                <select
                  name="role"
                  className="form-control"
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option value="student">Student</option>
                  <option value="organizer">Society Organizer</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <span>Password</span>
                  <span className="required">*</span>
                </label>
                <input
                  type="password"
                  name="password"
                  className="form-control"
                  placeholder="At least 6 chars"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <span>Confirm Password</span>
                  <span className="required">*</span>
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  className="form-control"
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              style={{ width: '100%', marginTop: '0.5rem' }}
            >
              {loading ? 'Creating Account...' : 'Sign Up →'}
            </button>
          </form>

          <div
            style={{
              textAlign: 'center',
              marginTop: '1.5rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-subtle)',
              fontSize: '0.88rem',
              color: 'var(--text-muted)'
            }}
          >
            Already have an account?{' '}
            <Link to="/login" style={{ fontWeight: 700, color: 'var(--brand-primary)' }}>
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
