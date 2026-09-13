import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { registrationApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal, ConfirmModal } from '../components/Modal';
import { QRCodeTicket } from '../components/QRCodeTicket';

export const StudentDashboard = () => {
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
      toastError(err.message || 'Failed to load your registrations.');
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
        // Refresh local list
        setRegistrations((prev) => prev.filter((r) => r.event._id !== cancellingEventId));
      }
    } catch (err) {
      toastError(err.message || 'Failed to cancel registration.');
    } finally {
      setCancelling(false);
    }
  };

  const now = new Date();
  const upcomingRegistrations = registrations.filter((r) => r.event && new Date(r.event.date) >= now);
  const pastRegistrations = registrations.filter((r) => r.event && new Date(r.event.date) < now);

  return (
    <div className="student-dashboard" style={{ padding: '3.5rem 0' }}>
      <div className="container">
        {/* Welcome Banner */}
        <div
          className="card"
          style={{
            padding: '2.5rem',
            background: 'var(--brand-gradient)',
            color: '#ffffff',
            borderRadius: 'var(--radius-xl)',
            marginBottom: '2.5rem',
            boxShadow: 'var(--shadow-lg)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
            <div>
              <span className="badge badge-technical" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff', marginBottom: '0.75rem' }}>
                🎓 Student Portal
              </span>
              <h1 style={{ color: '#ffffff', fontSize: '2.25rem', marginBottom: '0.5rem' }}>
                Welcome back, {user?.name}!
              </h1>
              <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.95rem' }}>
                {user?.department} • Roll ID: <strong>{user?.studentId || 'NSUT Student'}</strong>
              </p>
            </div>
            <Link to="/events" className="btn" style={{ backgroundColor: '#ffffff', color: 'var(--primary-800)', fontWeight: 700 }}>
              Browse New Events ⚡
            </Link>
          </div>
        </div>

        {/* Metrics Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.5rem',
            marginBottom: '3rem'
          }}
        >
          <div className="card" style={{ padding: '1.75rem' }}>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 700 }}>
              Total Registered
            </span>
            <h3 style={{ fontSize: '2rem', color: 'var(--brand-primary)', margin: '0.35rem 0' }}>
              {registrations.length}
            </h3>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Active & past events</span>
          </div>

          <div className="card" style={{ padding: '1.75rem' }}>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 700 }}>
              Upcoming Events
            </span>
            <h3 style={{ fontSize: '2rem', color: 'var(--accent-emerald)', margin: '0.35rem 0' }}>
              {upcomingRegistrations.length}
            </h3>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Scheduled in coming days</span>
          </div>

          <div className="card" style={{ padding: '1.75rem' }}>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 700 }}>
              Completed Events
            </span>
            <h3 style={{ fontSize: '2rem', color: 'var(--text-muted)', margin: '0.35rem 0' }}>
              {pastRegistrations.length}
            </h3>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Attended on campus</span>
          </div>
        </div>

        {/* Upcoming Registered Events Section */}
        <div style={{ marginBottom: '3.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem' }}>Your Upcoming Event Passes ({upcomingRegistrations.length})</h2>
            <Link to="/events" style={{ fontSize: '0.9rem', fontWeight: 600 }}>
              Find More Events →
            </Link>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="skeleton" style={{ height: '100px', borderRadius: 'var(--radius-lg)' }} />
              <div className="skeleton" style={{ height: '100px', borderRadius: 'var(--radius-lg)' }} />
            </div>
          ) : upcomingRegistrations.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🎟️</div>
              <h3 className="empty-state-title">No upcoming event registrations</h3>
              <p className="empty-state-desc">
                You haven't reserved any spots for upcoming events. Check out what's happening at NSUT!
              </p>
              <Link to="/events" className="btn btn-primary">
                Explore Events Directory
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {upcomingRegistrations.map((reg) => {
                const evt = reg.event;
                const eventDate = new Date(evt.date);

                return (
                  <div
                    key={reg._id}
                    className="card"
                    style={{
                      padding: '1.5rem 2rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1.5rem',
                      flexWrap: 'wrap'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                      <div
                        style={{
                          width: '70px',
                          height: '70px',
                          borderRadius: 'var(--radius-md)',
                          overflow: 'hidden',
                          flexShrink: 0
                        }}
                      >
                        <img
                          src={evt.bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=200&q=80'}
                          alt={evt.title}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>

                      <div>
                        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.35rem' }}>
                          <span className="badge badge-technical">{evt.category}</span>
                          <span className="badge badge-success">Pass: {reg.ticketId}</span>
                        </div>
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>
                          <Link to={`/events/${evt._id}`}>{evt.title}</Link>
                        </h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          🗓️ {eventDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} • ⏰ {evt.startTime} • 📍 {evt.venue}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => setSelectedTicketReg(reg)}
                      >
                        📱 Show Entry Pass
                      </button>
                      <button
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => {
                          setCancellingEventId(evt._id);
                          setCancellingTitle(evt.title);
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Past Events Section */}
        {pastRegistrations.length > 0 && (
          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.25rem' }}>Past Attended Events ({pastRegistrations.length})</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {pastRegistrations.map((reg) => (
                <div
                  key={reg._id}
                  className="card"
                  style={{
                    padding: '1.25rem 1.75rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    opacity: 0.85
                  }}
                >
                  <div>
                    <h4 style={{ fontSize: '1.05rem', marginBottom: '0.2rem' }}>{reg.event?.title}</h4>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      🗓️ {new Date(reg.event?.date).toLocaleDateString()} • Pass: {reg.ticketId}
                    </span>
                  </div>
                  <span className="badge badge-neutral">Event Completed</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* QR Code Pass Modal */}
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
        message={`Are you sure you want to release your seat for "${cancellingTitle}"?`}
        confirmText="Yes, Cancel Seat"
        confirmVariant="danger"
        loading={cancelling}
      />
    </div>
  );
};
