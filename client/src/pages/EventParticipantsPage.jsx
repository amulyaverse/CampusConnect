import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { eventApi, registrationApi } from '../services/api';
import { useToast } from '../context/ToastContext';

export const EventParticipantsPage = () => {
  const { id } = useParams();
  const [eventData, setEventData] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const { success, error: toastError } = useToast();

  const fetchParticipants = async () => {
    try {
      setLoading(true);
      const res = await eventApi.getParticipants(id);
      if (res.success) {
        setEventData(res.event);
        setParticipants(res.participants || []);
      }
    } catch (err) {
      toastError(err.message || 'Failed to load attendee roster.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants();
  }, [id]);

  const handleToggleCheckIn = async (regId) => {
    try {
      setUpdatingId(regId);
      const res = await registrationApi.toggleCheckIn(regId);
      if (res.success) {
        success(res.message);
        setParticipants((prev) =>
          prev.map((p) => (p._id === regId ? { ...p, checkedIn: res.registration.checkedIn } : p))
        );
      }
    } catch (err) {
      toastError(err.message || 'Failed to update check-in status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredParticipants = participants.filter((p) => {
    const term = searchTerm.toLowerCase();
    const name = p.user?.name?.toLowerCase() || '';
    const email = p.user?.email?.toLowerCase() || '';
    const roll = p.user?.studentId?.toLowerCase() || '';
    const ticket = p.ticketId?.toLowerCase() || '';
    return name.includes(term) || email.includes(term) || roll.includes(term) || ticket.includes(term);
  });

  const checkedInCount = participants.filter((p) => p.checkedIn).length;

  return (
    <div className="participants-page" style={{ padding: '3.5rem 0' }}>
      <div className="container">
        {/* Header */}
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
            <Link to="/admin/events" style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              ← Back to Event Management
            </Link>
            <h1 style={{ fontSize: '2.25rem', marginTop: '0.5rem', marginBottom: '0.35rem' }}>
              Participant Roster
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
              Event: <strong>{eventData?.title}</strong> • Venue: {eventData?.venue}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to={`/events/${id}`} className="btn btn-secondary btn-sm">
              View Public Page
            </Link>
            <Link to={`/admin/events/${id}/edit`} className="btn btn-secondary btn-sm">
              ✏️ Edit Event
            </Link>
          </div>
        </div>

        {/* Stats Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.25rem',
            marginBottom: '2rem'
          }}
        >
          <div className="card" style={{ padding: '1.25rem' }}>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 700 }}>
              Total Registered
            </span>
            <h3 style={{ fontSize: '1.75rem', color: 'var(--brand-primary)', margin: '0.2rem 0' }}>
              {participants.length} / {eventData?.capacity || 0}
            </h3>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 700 }}>
              Venue Checked-In
            </span>
            <h3 style={{ fontSize: '1.75rem', color: 'var(--accent-emerald)', margin: '0.2rem 0' }}>
              {checkedInCount}
            </h3>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.75rem', textTransform: 'uppercase', fontWeight: 700 }}>
              Attendance Rate
            </span>
            <h3 style={{ fontSize: '1.75rem', color: 'var(--text-main)', margin: '0.2rem 0' }}>
              {participants.length > 0 ? Math.round((checkedInCount / participants.length) * 100) : 0}%
            </h3>
          </div>
        </div>

        {/* Search Filter */}
        <div className="card" style={{ padding: '1.25rem', marginBottom: '2rem' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Search roster by attendee name, email, roll number, or ticket code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Participants Table */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="skeleton" style={{ height: '70px' }} />
            <div className="skeleton" style={{ height: '70px' }} />
          </div>
        ) : filteredParticipants.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <h3 className="empty-state-title">No registered participants found</h3>
            <p className="empty-state-desc">
              {participants.length === 0
                ? 'No students have registered for this event yet.'
                : 'No attendees matched your search query.'}
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Attendee Name</th>
                  <th>Email Address</th>
                  <th>Student Roll ID</th>
                  <th>Department</th>
                  <th>Ticket ID</th>
                  <th>Registration Date</th>
                  <th>Check-In Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredParticipants.map((reg) => (
                  <tr key={reg._id}>
                    <td>
                      <strong style={{ color: 'var(--text-main)' }}>{reg.user?.name || 'Unknown'}</strong>
                    </td>
                    <td style={{ color: 'var(--text-muted)' }}>{reg.user?.email}</td>
                    <td>
                      <span className="badge badge-neutral">
                        {reg.user?.studentId || 'N/A'}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>{reg.user?.department || 'Engineering'}</td>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--brand-primary)' }}>
                        {reg.ticketId}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {new Date(reg.registeredAt).toLocaleDateString()}
                    </td>
                    <td>
                      <span className={`badge ${reg.checkedIn ? 'badge-success' : 'badge-neutral'}`}>
                        {reg.checkedIn ? '✓ Checked In' : 'Pending Entry'}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`btn ${reg.checkedIn ? 'btn-secondary' : 'btn-success'} btn-sm`}
                        disabled={updatingId === reg._id}
                        onClick={() => handleToggleCheckIn(reg._id)}
                      >
                        {updatingId === reg._id
                          ? 'Updating...'
                          : reg.checkedIn
                          ? 'Undo Check-In'
                          : 'Mark Checked-In ✓'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
