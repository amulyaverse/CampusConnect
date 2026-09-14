import React, { useState } from 'react';
import { contactApi } from '../services/api';
import { useToast } from '../context/ToastContext';

export const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    messageType: 'General Inquiry',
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
        success('Your message has been sent to the CampusConnect team!');
        setSubmitted(true);
        setFormData({ name: '', email: '', subject: '', messageType: 'General Inquiry', message: '' });
      }
    } catch (err) {
      toastError(err.message || 'Failed to submit message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contact-page" style={{ padding: '3.5rem 0 6rem 0' }}>
      <div className="container" style={{ maxWidth: '1000px' }}>
        {/* =========================================================
            Header (Screen #10 Specification)
        ========================================================= */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <span className="section-tag">MORE THAN EVENTS</span>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.4rem', letterSpacing: '-0.03em' }}>
            Get in Touch
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
            We'd love to hear from you!
          </p>
        </div>

        {/* =========================================================
            Split Container: Left Form / Right 3D Student with Doodle
        ========================================================= */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.15fr 0.85fr',
            gap: '3rem',
            alignItems: 'center',
            backgroundColor: 'var(--bg-surface)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-xl)',
            padding: '3rem',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          {/* Left Form */}
          <div>
            {submitted ? (
              <div
                style={{
                  padding: '2rem',
                  backgroundColor: '#ecfdf5',
                  border: '1px solid #a7f3d0',
                  borderRadius: 'var(--radius-lg)',
                  textAlign: 'center'
                }}
              >
                <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>✅</div>
                <h3 style={{ color: '#059669', marginBottom: '0.5rem' }}>Message Sent Successfully!</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  Your submission has been logged into our system. Our student team will get back to you shortly.
                </p>
                <button className="btn btn-secondary btn-sm" onClick={() => setSubmitted(false)}>
                  Send Another Message
                </button>
              </div>
            ) : (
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
                    placeholder="student@nsut.ac.in"
                    value={formData.email}
                    onChange={handleChange}
                  />
                  {errors.email && <span className="form-error">{errors.email}</span>}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      <span>Subject</span>
                      <span className="required">*</span>
                    </label>
                    <input
                      type="text"
                      name="subject"
                      className="form-control"
                      placeholder="e.g. Event Inquiry"
                      value={formData.subject}
                      onChange={handleChange}
                    />
                    {errors.subject && <span className="form-error">{errors.subject}</span>}
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <span>Message Type</span>
                    </label>
                    <select
                      name="messageType"
                      className="form-control"
                      value={formData.messageType}
                      onChange={handleChange}
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Event Collaboration">Event Collaboration</option>
                      <option value="Society Registration">Society Registration</option>
                      <option value="Technical Support">Technical Support</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    <span>Message</span>
                    <span className="required">*</span>
                  </label>
                  <textarea
                    name="message"
                    rows={4}
                    className="form-control"
                    placeholder="Tell us what's on your mind..."
                    value={formData.message}
                    onChange={handleChange}
                  />
                  {errors.message && <span className="form-error">{errors.message}</span>}
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={submitting}
                  style={{ width: '100%', marginTop: '0.5rem' }}
                >
                  {submitting ? 'Sending...' : 'Send Message →'}
                </button>
              </form>
            )}
          </div>

          {/* Right 3D Student Waving with Speech Bubble Doodle */}
          <div style={{ position: 'relative', textAlign: 'center' }}>
            <div
              style={{
                position: 'absolute',
                top: '-15px',
                right: '10px',
                backgroundColor: '#ffffff',
                padding: '0.45rem 1rem',
                borderRadius: 'var(--radius-full)',
                boxShadow: 'var(--shadow-md)',
                border: '1px solid var(--border-subtle)',
                zIndex: 2
              }}
            >
              <span className="doodle-text" style={{ color: '#059669', fontSize: '1.2rem' }}>
                Questions? Ideas? Let's Talk! ♡
              </span>
            </div>

            <img
              src="/assets/anime-students-characters.jpg"
              alt="Student waving"
              style={{
                width: '100%',
                maxHeight: '380px',
                objectFit: 'cover',
                borderRadius: 'var(--radius-xl)',
                boxShadow: 'var(--shadow-md)'
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
