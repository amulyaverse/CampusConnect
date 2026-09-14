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
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                overflow: 'hidden',
                border: '3px solid var(--brand-primary)',
                background: 'var(--brand-primary-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <img
                src={user?.role === 'admin' ? '/assets/anime-avatar-boy-glasses.jpg' : '/assets/anime-avatar-girl-pink-glasses.jpg'}
                alt={user?.name || 'Profile'}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement.innerText = user?.name ? user.name.charAt(0).toUpperCase() : 'U';
                }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                <h2 style={{ fontSize: '1.6rem', margin: 0, fontWeight: 800 }}>{user?.name}</h2>
                <span className="badge badge-technical" style={{ textTransform: 'capitalize' }}>
                  {user?.role === 'admin' ? '🛡️ Admin' : '🎓 Student'}
                </span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: 0 }}>
                {user?.email}
              </p>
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
