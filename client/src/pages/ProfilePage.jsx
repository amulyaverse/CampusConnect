import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const { success, error: toastError } = useToast();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    studentId: user?.studentId || '',
    department: user?.department || 'Computer Engineering (COE)',
    college: user?.college || 'Netaji Subhas University of Technology (NSUT)',
    phone: user?.phone || '',
    bio: user?.bio || ''
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateProfile(formData);
    } catch (err) {
      // Toast already shown in context
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page" style={{ padding: '3.5rem 0' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <span className="section-tag">User Account</span>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Personal Profile</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Manage your personal details, campus affiliation, and notification preferences.
          </p>
        </div>

        <div className="card" style={{ padding: '2.5rem', boxShadow: 'var(--shadow-md)' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1.5rem',
              marginBottom: '2rem',
              paddingBottom: '1.5rem',
              borderBottom: '1px solid var(--border-subtle)'
            }}
          >
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: 'var(--brand-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: '2rem',
                fontWeight: 700
              }}
            >
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>

            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>{user?.name}</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.4rem' }}>
                {user?.email}
              </p>
              <span className="badge badge-technical" style={{ textTransform: 'capitalize' }}>
                Role: {user?.role}
              </span>
            </div>
          </div>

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
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <span>Student Roll / ID</span>
                </label>
                <input
                  type="text"
                  name="studentId"
                  className="form-control"
                  placeholder="e.g. 2024UCO1542"
                  value={formData.studentId}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <span>Contact Phone</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  className="form-control"
                  placeholder="e.g. +91 98765 43210"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>Department / Branch</span>
              </label>
              <input
                type="text"
                name="department"
                className="form-control"
                value={formData.department}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>University / Institute</span>
              </label>
              <input
                type="text"
                name="college"
                className="form-control"
                value={formData.college}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>Short Bio / Interests</span>
              </label>
              <textarea
                name="bio"
                rows={3}
                className="form-control"
                placeholder="Share your technical interests, coding societies, or sports teams..."
                value={formData.bio}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={saving}
              style={{ marginTop: '1rem' }}
            >
              {saving ? 'Saving Changes...' : 'Save Profile Changes 💾'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
