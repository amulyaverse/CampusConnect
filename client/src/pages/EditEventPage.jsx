import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { eventApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { FileUploader } from '../components/FileUploader';
import { ResourceList } from '../components/ResourceList';

export const EditEventPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    shortDescription: '',
    description: '',
    category: 'Hackathon',
    organizer: '',
    organizerContact: '',
    venue: '',
    date: '',
    startTime: '',
    endTime: '',
    capacity: 100,
    registrationDeadline: '',
    bannerUrl: '',
    prizes: '',
    tags: '',
    rules: '',
    featured: false,
    status: 'published'
  });

  const [registeredCount, setRegisteredCount] = useState(0);
  const [bannerAssetId, setBannerAssetId] = useState(null);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const res = await eventApi.getById(id);
        if (res.success && res.event) {
          const e = res.event;
          setRegisteredCount(e.registeredCount || 0);
          setBannerAssetId(e.bannerAsset?._id || e.bannerAsset || null);
          setResources(Array.isArray(e.resources) ? e.resources : []);

          const formattedDate = e.date ? new Date(e.date).toISOString().split('T')[0] : '';
          const formattedDeadline = e.registrationDeadline
            ? new Date(e.registrationDeadline).toISOString().split('T')[0]
            : '';

          setFormData({
            title: e.title || '',
            shortDescription: e.shortDescription || '',
            description: e.description || '',
            category: e.category || 'Hackathon',
            organizer: e.organizer || '',
            organizerContact: e.organizerContact || '',
            venue: e.venue || '',
            date: formattedDate,
            startTime: e.startTime || '',
            endTime: e.endTime || '',
            capacity: e.capacity || 100,
            registrationDeadline: formattedDeadline,
            bannerUrl: e.bannerUrl || '',
            prizes: e.prizes || '',
            tags: Array.isArray(e.tags) ? e.tags.join(', ') : '',
            rules: Array.isArray(e.rules) ? e.rules.join('\n') : '',
            featured: Boolean(e.featured),
            status: e.status || 'published'
          });
        }
      } catch (err) {
        toastError(err.message || 'Failed to load event data.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) errs.title = 'Title is required';
    if (!formData.description.trim()) errs.description = 'Description is required';
    if (!formData.organizer.trim()) errs.organizer = 'Organizer is required';
    if (!formData.venue.trim()) errs.venue = 'Venue is required';
    if (!formData.date) errs.date = 'Event date is required';
    if (!formData.registrationDeadline) errs.registrationDeadline = 'Deadline is required';

    const numCap = Number(formData.capacity);
    if (numCap < 1) {
      errs.capacity = 'Capacity must be at least 1';
    } else if (numCap < registeredCount) {
      errs.capacity = `Capacity cannot be lower than existing confirmed registrations (${registeredCount})`;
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
      setSaving(true);
      const res = await eventApi.update(id, {
        ...formData,
        bannerAsset: bannerAssetId || null,
        resources: resources.map((r) => r._id),
        capacity: Number(formData.capacity)
      });
      if (res.success) {
        success('Event updated successfully!');
        navigate('/admin/events');
      }
    } catch (err) {
      toastError(err.message || 'Failed to update event.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <div className="skeleton" style={{ height: '400px', borderRadius: 'var(--radius-lg)' }} />
      </div>
    );
  }

  return (
    <div className="edit-event-page" style={{ padding: '3.5rem 0' }}>
      <div className="container" style={{ maxWidth: '900px' }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <Link to="/admin/events" style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            ← Back to Event Management
          </Link>
          <h1 style={{ fontSize: '2.5rem', marginTop: '0.5rem', marginBottom: '0.5rem' }}>
            Edit Event: {formData.title}
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Currently <strong>{registeredCount} active student registrations</strong> for this event.
          </p>
        </div>

        <div className="card" style={{ padding: '2.5rem', boxShadow: 'var(--shadow-md)' }}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                <span>Event Title</span>
                <span className="required">*</span>
              </label>
              <input
                type="text"
                name="title"
                className="form-control"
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
                  <span>Publication Status</span>
                </label>
                <select
                  name="status"
                  className="form-control"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="published">Published (Active)</option>
                  <option value="draft">Draft (Hidden)</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <span>Host Society</span>
                  <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="organizer"
                  className="form-control"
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
                <span>Short Summary</span>
              </label>
              <input
                type="text"
                name="shortDescription"
                className="form-control"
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
                value={formData.description}
                onChange={handleChange}
              />
              {errors.description && <span className="form-error">{errors.description}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <span>Venue</span>
                  <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="venue"
                  className="form-control"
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
                </label>
                <input
                  type="text"
                  name="startTime"
                  className="form-control"
                  value={formData.startTime}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <span>End Time</span>
                </label>
                <input
                  type="text"
                  name="endTime"
                  className="form-control"
                  value={formData.endTime}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  <span>Total Capacity (Min: {registeredCount})</span>
                  <span className="required">*</span>
                </label>
                <input
                  type="number"
                  name="capacity"
                  min={registeredCount || 1}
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

            <div className="form-group">
              <label className="form-label">
                <span>Event Poster (Amazon S3)</span>
              </label>
              <FileUploader
                category="event-poster"
                eventId={id}
                visibility="campus"
                label="Upload New Event Poster"
                onUploaded={(asset) => {
                  setBannerAssetId(asset._id);
                  success('Event poster updated in Amazon S3!');
                }}
              />
              {bannerAssetId && (
                <div style={{ fontSize: '0.8rem', color: 'var(--primary-700)', marginTop: '0.35rem', fontWeight: 600 }}>
                  Active S3 poster asset ID: {bannerAssetId}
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
                value={formData.bannerUrl}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>Event Resources &amp; Rulebooks (Amazon S3)</span>
              </label>
              <FileUploader
                category="event-resource"
                eventId={id}
                visibility="registered"
                label="Attach PDF, Slides or Guide"
                onUploaded={(asset) => {
                  setResources((prev) => [...prev, asset]);
                  success(`Attached "${asset.originalName}".`);
                }}
              />
              <div style={{ marginTop: '0.75rem' }}>
                <ResourceList
                  resources={resources}
                  canDelete
                  onDeleted={(deletedId) =>
                    setResources((prev) => prev.filter((r) => r._id !== deletedId))
                  }
                  emptyMessage="No S3 resources attached to this event yet."
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>Prizes & Awards</span>
              </label>
              <input
                type="text"
                name="prizes"
                className="form-control"
                value={formData.prizes}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <span>Rules (One per line)</span>
              </label>
              <textarea
                name="rules"
                rows={3}
                className="form-control"
                value={formData.rules}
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
                🌟 Feature this event on Homepage
              </label>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              <button
                type="submit"
                className="btn btn-primary btn-lg"
                disabled={saving}
                style={{ flex: 1 }}
              >
                {saving ? 'Saving Changes...' : 'Update Event Details 💾'}
              </button>
              <Link to="/admin/events" className="btn btn-secondary btn-lg">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
