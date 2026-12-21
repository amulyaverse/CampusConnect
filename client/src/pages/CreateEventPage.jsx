import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { eventApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { FileUploader } from '../components/FileUploader';
import { ResourceList } from '../components/ResourceList';

export const CreateEventPage = () => {
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    shortDescription: '',
    description: '',
    category: 'Hackathon',
    organizer: '',
    organizerContact: 'events@nsut.ac.in',
    venue: '',
    date: '',
    startTime: '10:00 AM',
    endTime: '05:00 PM',
    capacity: 100,
    registrationDeadline: '',
    bannerUrl: '',
    bannerAsset: null,
    prizes: '',
    tags: '',
    rules: '',
    featured: false,
    status: 'published'
  });

  const [uploadedResources, setUploadedResources] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) errs.title = 'Title is required';
    if (!formData.description.trim()) errs.description = 'Description is required';
    if (!formData.organizer.trim()) errs.organizer = 'Organizer society name is required';
    if (!formData.venue.trim()) errs.venue = 'Venue is required';
    if (!formData.date) errs.date = 'Event date is required';
    if (!formData.registrationDeadline) errs.registrationDeadline = 'Registration deadline is required';
    if (Number(formData.capacity) < 1) errs.capacity = 'Capacity must be at least 1';

    if (formData.date && formData.registrationDeadline) {
      if (new Date(formData.registrationDeadline) > new Date(formData.date)) {
        errs.registrationDeadline = 'Deadline cannot be after the event date';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      const res = await eventApi.create({
        ...formData,
        bannerAsset: formData.bannerAsset || null,
        resources: uploadedResources.map((r) => r._id),
        capacity: Number(formData.capacity)
      });
      if (res.success) {
        success('Campus event created and published successfully!');
        navigate('/admin/events');
      }
    } catch (err) {
      toastError(err.message || 'Failed to create event.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-event-page" style={{ padding: '3.5rem 0' }}>
      <div className="container" style={{ maxWidth: '900px' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <Link to="/admin/events" style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            ← Back to Event Management
          </Link>
          <h1 style={{ fontSize: '2.5rem', marginTop: '0.5rem', marginBottom: '0.5rem' }}>
            Create New Campus Event
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Publish a hackathon, seminar, or competition with capacity and ticketing rules.
          </p>
        </div>

        <div className="card" style={{ padding: '2.5rem', boxShadow: 'var(--shadow-md)' }}>
          <form onSubmit={handleSubmit}>
            {/* 1. Basic Info */}
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
              1. General Details
            </h3>

            <div className="form-group">
              <label className="form-label">
                <span>Event Title</span>
                <span className="required">*</span>
              </label>
              <input
                type="text"
                name="title"
                className="form-control"
                placeholder="e.g. HackNSUT 2026: 36-Hour National Hackathon"
                value={formData.title}
                onChange={handleChange}
              />
              {errors.title && <span className="form-error">{errors.title}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <span>Category</span>
                  <span className="required">*</span>
                </label>
                <select
                  name="category"
                  className="form-control"
                  value={formData.category}
                  onChange={handleChange}
                >
                  <option value="Hackathon">Hackathon</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Technical">Technical</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Sports">Sports</option>
                  <option value="Seminar">Seminar</option>
                  <option value="Competition">Competition</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  <span>Status</span>
                </label>
                <select
                  name="status"
                  className="form-control"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="published">Published (Active)</option>
                  <option value="draft">Draft (Hidden)</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <span>Host Society / Organizer</span>
                  <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="organizer"
                  className="form-control"
                  placeholder="e.g. TechSoc & IEEE NSUT"
                  value={formData.organizer}
                  onChange={handleChange}
                />
                {errors.organizer && <span className="form-error">{errors.organizer}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <span>Organizer Contact Email</span>
                </label>
                <input
                  type="email"
                  name="organizerContact"
                  className="form-control"
                  value={formData.organizerContact}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>Short Summary (for Card Teaser)</span>
              </label>
              <input
                type="text"
                name="shortDescription"
                className="form-control"
                placeholder="1-2 sentences summarizing the event..."
                value={formData.shortDescription}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>Full Event Description</span>
                <span className="required">*</span>
              </label>
              <textarea
                name="description"
                rows={5}
                className="form-control"
                placeholder="Detailed itinerary, overview, requirements, and background..."
                value={formData.description}
                onChange={handleChange}
              />
              {errors.description && <span className="form-error">{errors.description}</span>}
            </div>

            {/* 2. Logistics & Capacity */}
            <h3 style={{ fontSize: '1.25rem', margin: '2rem 0 1.25rem 0', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
              2. Venue, Date & Capacity
            </h3>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <span>Event Venue / Room</span>
                  <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="venue"
                  className="form-control"
                  placeholder="e.g. APJ Block Room 204 or Main Auditorium"
                  value={formData.venue}
                  onChange={handleChange}
                />
                {errors.venue && <span className="form-error">{errors.venue}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <span>Event Date</span>
                  <span className="required">*</span>
                </label>
                <input
                  type="date"
                  name="date"
                  className="form-control"
                  value={formData.date}
                  onChange={handleChange}
                />
                {errors.date && <span className="form-error">{errors.date}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <span>Start Time</span>
                  <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="startTime"
                  className="form-control"
                  placeholder="e.g. 10:00 AM"
                  value={formData.startTime}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <span>End Time</span>
                  <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="endTime"
                  className="form-control"
                  placeholder="e.g. 05:00 PM"
                  value={formData.endTime}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <span>Max Participant Capacity</span>
                  <span className="required">*</span>
                </label>
                <input
                  type="number"
                  name="capacity"
                  min="1"
                  className="form-control"
                  value={formData.capacity}
                  onChange={handleChange}
                />
                {errors.capacity && <span className="form-error">{errors.capacity}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">
                  <span>Registration Deadline</span>
                  <span className="required">*</span>
                </label>
                <input
                  type="date"
                  name="registrationDeadline"
                  className="form-control"
                  value={formData.registrationDeadline}
                  onChange={handleChange}
                />
                {errors.registrationDeadline && <span className="form-error">{errors.registrationDeadline}</span>}
              </div>
            </div>

            {/* 3. Media & Extra Guidelines */}
            <h3 style={{ fontSize: '1.25rem', margin: '2rem 0 1.25rem 0', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-subtle)' }}>
              3. Visuals & Rules
            </h3>

            <div className="form-group">
              <label className="form-label">
                <span>Event Poster (Upload to Amazon S3)</span>
              </label>
              <FileUploader
                category="event-poster"
                visibility="campus"
                label="Upload Event Poster Image"
                onUploaded={(asset) => {
                  setFormData((prev) => ({ ...prev, bannerAsset: asset._id }));
                  success('Event poster uploaded to Amazon S3!');
                }}
              />
              {formData.bannerAsset && (
                <div style={{ fontSize: '0.8rem', color: 'var(--primary-700)', marginTop: '0.35rem', fontWeight: 600 }}>
                  Linked S3 poster asset ID: {formData.bannerAsset}
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>Or Fallback Banner Image URL</span>
              </label>
              <input
                type="url"
                name="bannerUrl"
                className="form-control"
                placeholder="https://images.unsplash.com/..."
                value={formData.bannerUrl}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>Event Resources &amp; Rulebooks (Private S3 PDFs/Docs)</span>
              </label>
              <FileUploader
                category="event-resource"
                visibility="registered"
                label="Upload Resource Document"
                helperText="Accessible only to registered students, organizers & admins"
                onUploaded={(asset) => {
                  setUploadedResources((prev) => [...prev, asset]);
                  success(`Added resource "${asset.originalName}".`);
                }}
              />
              {uploadedResources.length > 0 && (
                <div style={{ marginTop: '0.75rem' }}>
                  <ResourceList
                    resources={uploadedResources}
                    canDelete
                    onDeleted={(deletedId) =>
                      setUploadedResources((prev) => prev.filter((r) => r._id !== deletedId))
                    }
                  />
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>Prizes & Awards</span>
              </label>
              <input
                type="text"
                name="prizes"
                className="form-control"
                placeholder="e.g. ₹50,000 Cash Pool + Certificates"
                value={formData.prizes}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>Rules & Guidelines (One per line)</span>
              </label>
              <textarea
                name="rules"
                rows={3}
                className="form-control"
                placeholder="Valid ID required&#10;Teams of 2-4 members&#10;Bring your own laptop"
                value={formData.rules}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>Search Tags (comma-separated)</span>
              </label>
              <input
                type="text"
                name="tags"
                className="form-control"
                placeholder="AI/ML, Python, Coding, Swag"
                value={formData.tags}
                onChange={handleChange}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '1.5rem 0' }}>
              <input
                type="checkbox"
                id="featured"
                name="featured"
                checked={formData.featured}
                onChange={handleChange}
                style={{ width: '18px', height: '18px' }}
              />
              <label htmlFor="featured" style={{ fontWeight: 600, color: 'var(--text-main)', cursor: 'pointer' }}>
                🌟 Feature this event prominently on the Homepage Hero carousel
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
              style={{ width: '100%', marginTop: '1rem' }}
            >
              {loading ? 'Publishing Event...' : 'Publish Campus Event 🚀'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
