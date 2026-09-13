import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { registrationApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal, ConfirmModal } from '../components/Modal';
import { QRCodeTicket } from '../components/QRCodeTicket';

export const MyRegistrationsPage = () => {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicketReg, setSelectedTicketReg] = useState(null);
  const [cancellingEventId, setCancellingEventId] = useState(null);
  const [cancellingTitle, setCancellingTitle] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const res = await registrationApi.getMyRegistrations();
      if (res.success) {
        setRegistrations(res.registrations || []);
      }
    } catch (err) {
      toastError(err.message || 'Failed to load registrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleCancelRegistration = async () => {
    if (!cancellingEventId) return;

    try {
      setCancelling(true);
      const res = await registrationApi.cancel(cancellingEventId);
      if (res.success) {
        success('Registration cancelled successfully.');
        setCancellingEventId(null);
        setRegistrations((prev) => prev.filter((r) => r.event._id !== cancellingEventId));
      }
    } catch (err) {
      toastError(err.message || 'Failed to cancel registration.');
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="my-registrations-page" style={{ padding: '3.5rem 0' }}>
      <div className="container">
        <div style={{ marginBottom: '2.5rem' }}>
          <span className="section-tag">Student Activity</span>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>My Registered Events</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
            View and present your official entry tickets or manage existing seat reservations.
          </p>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="skeleton" style={{ height: '90px', borderRadius: 'var(--radius-lg)' }} />
            <div className="skeleton" style={{ height: '90px', borderRadius: 'var(--radius-lg)' }} />
            <div className="skeleton" style={{ height: '90px', borderRadius: 'var(--radius-lg)' }} />
          </div>
        ) : registrations.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🎟️</div>
            <h3 className="empty-state-title">No Registered Events Found</h3>
            <p className="empty-state-desc">
              You have not registered for any events yet. Explore upcoming hackathons and fests.
            </p>
            <Link to="/events" className="btn btn-primary">
              Browse Events Directory
            </Link>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Event & Society</th>
                  <th>Date & Time</th>
                  <th>Venue</th>
                  <th>Ticket ID</th>
                  <th>Check-In Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((reg) => {
                  const evt = reg.event;
                  const isPast = new Date(evt.date) < new Date();

                  return (
                    <tr key={reg._id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <strong style={{ color: 'var(--text-main)', fontSize: '1rem' }}>
                            <Link to={`/events/${evt._id}`}>{evt.title}</Link>
                          </strong>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {evt.organizer} • {evt.category}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div style={{ fontSize: '0.9rem' }}>
                          <div>{new Date(evt.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{evt.startTime}</span>
                        </div>
                      </td>

                      <td style={{ fontSize: '0.9rem' }}>{evt.venue}</td>

                      <td>
                        <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--brand-primary)' }}>
                          {reg.ticketId}
                        </span>
                      </td>

                      <td>
                        <span className={`badge ${reg.checkedIn ? 'badge-success' : 'badge-neutral'}`}>
                          {reg.checkedIn ? '✓ Verified Entry' : 'Pass Issued'}
                        </span>
                      </td>

                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => setSelectedTicketReg(reg)}
                          >
                            📱 Show Pass
                          </button>
                          {!isPast && (
                            <button
                              className="btn btn-danger-outline btn-sm"
                              onClick={() => {
                                setCancellingEventId(evt._id);
                                setCancellingTitle(evt.title);
                              }}
                            >
                              Cancel
                            </button>
                          )}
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

      {/* QR Ticket Modal */}
      <Modal
        isOpen={Boolean(selectedTicketReg)}
        onClose={() => setSelectedTicketReg(null)}
        title="Official Entry Pass"
      >
        {selectedTicketReg && (
          <QRCodeTicket
            ticketId={selectedTicketReg.ticketId}
            eventTitle={selectedTicketReg.event?.title}
            eventDate={selectedTicketReg.event?.date}
            venue={selectedTicketReg.event?.venue}
            studentName={user?.name}
            studentId={user?.studentId}
            checkedIn={selectedTicketReg.checkedIn}
          />
        )}
      </Modal>

      {/* Cancel Confirmation Dialog */}
      <ConfirmModal
        isOpen={Boolean(cancellingEventId)}
        onClose={() => setCancellingEventId(null)}
        onConfirm={handleCancelRegistration}
        title="Cancel Event Registration?"
        message={`Are you sure you want to cancel your registration for "${cancellingTitle}"?`}
        confirmText="Yes, Cancel Seat"
        confirmVariant="danger"
        loading={cancelling}
      />
    </div>
  );
};
