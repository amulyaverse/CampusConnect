import React, { useState } from 'react';
import { contactApi } from '../services/api';
import { useToast } from '../context/ToastContext';

export const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const { success, error: toastError } = useToast();

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Full name is required';
    if (!formData.email.trim()) {
      errs.email = 'Email address is required';
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      errs.email = 'Please provide a valid email address';
    }
    if (!formData.subject.trim()) errs.subject = 'Subject is required';
    if (!formData.message.trim()) errs.message = 'Message content cannot be empty';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      const res = await contactApi.submit(formData);
      if (res.success) {
        success('Your message has been received by the CampusConnect team!');
        setSubmitted(true);
        setFormData({ name: '', email: '', subject: '', message: '' });
      }
    } catch (err) {
      toastError(err.message || 'Failed to submit message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contact-page" style={{ padding: '3.5rem 0' }}>
      <div className="container">
        {/* Header */}
        <div style={{ maxWidth: '700px', marginBottom: '3.5rem' }}>
          <span className="section-tag">Get in Touch</span>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>Contact Organizers & Support</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
            Have questions about an upcoming event, society affiliation, or room bookings? Send us a message and our team will get back to you.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1.2fr',
            gap: '3.5rem',
            alignItems: 'start'
          }}
        >
          {/* Left Column: Campus Info Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>📍</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.35rem' }}>Campus Headquarters</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Netaji Subhas University of Technology (NSUT)<br />
                Sector 3, Dwarka, New Delhi - 110078
              </p>
            </div>

            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>✉️</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.35rem' }}>Direct Email</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                General inquiries: <strong>events@nsut.ac.in</strong><br />
                Tech Team: <strong>iif@nsut.ac.in</strong>
              </p>
            </div>

            <div className="card" style={{ padding: '2rem' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>⏰</div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.35rem' }}>Admin Desk Hours</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Monday to Friday: 9:00 AM – 5:30 PM<br />
                Student Activity Center (SAC) Desk #4
              </p>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="card" style={{ padding: '2.5rem', boxShadow: 'var(--shadow-md)' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Send Us a Message</h2>

            {submitted ? (
              <div
                style={{
                  padding: '2rem',
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: 'var(--radius-lg)',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>✅</div>
                <h3 style={{ color: 'var(--accent-emerald)', marginBottom: '0.5rem' }}>Message Submitted!</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  Your submission has been logged into the CampusConnect database. We will reply to your email address shortly.
                </p>
                <button className="btn btn-secondary btn-sm" onClick={() => setSubmitted(false)}>
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">
                    <span>Your Full Name</span>
                    <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    placeholder="e.g. Amulya Garg"
                    value={formData.name}
                    onChange={handleChange}
                  />
                  {errors.name && <span className="form-error">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <span>Email Address</span>
                    <span className="required">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="e.g. student@nsut.ac.in"
                    value={formData.email}
                    onChange={handleChange}
                  />
                  {errors.email && <span className="form-error">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <span>Subject / Society</span>
                    <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    name="subject"
                    className="form-control"
                    placeholder="e.g. HackNSUT Logistics Question"
                    value={formData.subject}
                    onChange={handleChange}
                  />
                  {errors.subject && <span className="form-error">{errors.subject}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <span>Message</span>
                    <span className="required">*</span>
                  </label>
                  <textarea
                    name="message"
                    rows={5}
                    className="form-control"
                    placeholder="Type your question, venue booking request, or event inquiry here..."
                    value={formData.message}
                    onChange={handleChange}
                  />
                  {errors.message && <span className="form-error">{errors.message}</span>}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={submitting}
                  style={{ width: '100%', marginTop: '0.75rem' }}
                >
                  {submitting ? 'Submitting Message...' : 'Submit Inquiries ✉️'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
