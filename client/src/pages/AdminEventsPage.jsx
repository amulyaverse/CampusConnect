import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { eventApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ConfirmModal } from '../components/Modal';

export const AdminEventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [deletingEvent, setDeletingEvent] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { success, error: toastError } = useToast();

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await eventApi.getAll('limit=100');
      if (res.success) {
        setEvents(res.events || []);
      }
    } catch (err) {
      toastError(err.message || 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleDelete = async () => {
    if (!deletingEvent) return;

    try {
      setDeleting(true);
      const res = await eventApi.delete(deletingEvent._id);
      if (res.success) {
        success('Event and associated registrations deleted successfully.');
        setEvents((prev) => prev.filter((e) => e._id !== deletingEvent._id));
        setDeletingEvent(null);
      }
    } catch (err) {
      toastError(err.message || 'Failed to delete event.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredEvents = events.filter((evt) => {
    const matchesSearch =
      evt.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.organizer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.venue.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || evt.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="admin-events-page" style={{ padding: '3.5rem 0' }}>
      <div className="container">
        {/* Header & Create CTA */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.5rem',
            marginBottom: '2.5rem'
          }}
        >
          <div>
            <span className="section-tag">Campus Administration</span>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Manage Campus Events</h1>
            <p style={{ color: 'var(--text-muted)' }}>
              Create, edit, delete, and monitor attendee rosters for all registered events.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/admin" className="btn btn-secondary">
              ← Dashboard
            </Link>
            <Link to="/admin/events/create" className="btn btn-primary">
              ➕ Create New Event
            </Link>
          </div>
        </div>

        {/* Filter Controls */}
        <div
          className="card"
          style={{
            padding: '1.25rem',
            marginBottom: '2rem',
            display: 'flex',
            gap: '1rem',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}
        >
          <div style={{ flex: 1, minWidth: '240px' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search events by title, organizer, or venue..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="form-control"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            style={{ width: 'auto', minWidth: '180px' }}
          >
            <option value="All">All Categories</option>
            <option value="Hackathon">Hackathon</option>
            <option value="Workshop">Workshop</option>
            <option value="Technical">Technical</option>
            <option value="Cultural">Cultural</option>
            <option value="Sports">Sports</option>
            <option value="Seminar">Seminar</option>
            <option value="Competition">Competition</option>
          </select>

          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            {filteredEvents.length} events listed
          </span>
        </div>

        {/* Events Table */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="skeleton" style={{ height: '70px' }} />
            <div className="skeleton" style={{ height: '70px' }} />
            <div className="skeleton" style={{ height: '70px' }} />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📅</div>
            <h3 className="empty-state-title">No events matching your filters</h3>
            <p className="empty-state-desc">Try modifying the search term or category selector.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Event Title</th>
                  <th>Category</th>
                  <th>Date & Time</th>
                  <th>Venue</th>
                  <th>Capacity & Bookings</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((evt) => {
                  const eventDate = new Date(evt.date);
                  const isFull = evt.registeredCount >= evt.capacity;

                  return (
                    <tr key={evt._id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <strong style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>
                            <Link to={`/events/${evt._id}`}>{evt.title}</Link>
                          </strong>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            🏛️ {evt.organizer}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span className="badge badge-technical">{evt.category}</span>
                      </td>

                      <td>
                        <div style={{ fontSize: '0.875rem' }}>
                          <div>{eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{evt.startTime}</span>
                        </div>
                      </td>

                      <td style={{ fontSize: '0.875rem' }}>{evt.venue}</td>

                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <strong style={{ color: isFull ? 'var(--accent-rose)' : 'var(--text-main)' }}>
                            {evt.registeredCount}/{evt.capacity}
                          </strong>
                          {isFull && <span className="badge badge-danger" style={{ fontSize: '0.65rem' }}>Full</span>}
                        </div>
                      </td>

                      <td>
                        <span className={`badge ${evt.status === 'published' ? 'badge-success' : 'badge-neutral'}`}>
                          {evt.status}
                        </span>
                      </td>

                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <Link
                            to={`/admin/events/${evt._id}/participants`}
                            className="btn btn-secondary btn-sm"
                            title="View registered student roster"
                          >
                            👥 Roster ({evt.registeredCount})
                          </Link>
                          <Link
                            to={`/admin/events/${evt._id}/edit`}
                            className="btn btn-secondary btn-sm"
                            title="Edit event details"
                          >
                            ✏️ Edit
                          </Link>
                          <button
                            className="btn btn-danger-outline btn-sm"
                            onClick={() => setDeletingEvent(evt)}
                            title="Delete event"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deletingEvent)}
        onClose={() => setDeletingEvent(null)}
        onConfirm={handleDelete}
        title="Delete Campus Event?"
        message={`Are you sure you want to permanently delete "${deletingEvent?.title}"? All ${deletingEvent?.registeredCount || 0} student registrations and tickets associated with this event will also be removed safely.`}
        confirmText="Yes, Permanently Delete"
        confirmVariant="danger"
        loading={deleting}
      />
    </div>
  );
};
