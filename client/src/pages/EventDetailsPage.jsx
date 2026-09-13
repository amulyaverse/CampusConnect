import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { eventApi, registrationApi } from '../services/api';
import { Modal, ConfirmModal } from '../components/Modal';
import { QRCodeTicket } from '../components/QRCodeTicket';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const EventDetailsPage = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const { user, isAuthenticated } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const res = await eventApi.getById(id);
      if (res.success && res.event) {
        setEvent(res.event);
      }
    } catch (err) {
      toastError(err.message || 'Failed to load event details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/events/${id}` } } });
      return;
    }

    try {
      setRegistering(true);
      const res = await registrationApi.register(id);
      if (res.success) {
        success('Registration confirmed! Your QR entry pass is ready.');
        setEvent((prev) => ({
          ...prev,
          isUserRegistered: true,
          userRegistration: res.registration,
          registeredCount: (prev?.registeredCount || 0) + 1
        }));
        setShowTicketModal(true);
      }
    } catch (err) {
      toastError(err.message || 'Could not complete registration.');
    } finally {
      setRegistering(false);
    }
  };

  const handleCancelRegistration = async () => {
    try {
      setCancelling(true);
      const res = await registrationApi.cancel(id);
      if (res.success) {
        success('Registration cancelled successfully.');
        setShowCancelModal(false);
        setEvent((prev) => ({
          ...prev,
          isUserRegistered: false,
          userRegistration: null,
          registeredCount: Math.max(0, (prev?.registeredCount || 1) - 1)
        }));
      }
    } catch (err) {
      toastError(err.message || 'Failed to cancel registration.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <div className="skeleton" style={{ height: '300px', borderRadius: 'var(--radius-xl)', marginBottom: '2rem' }} />
        <div className="skeleton" style={{ height: '40px', width: '60%', margin: '0 auto 1rem auto' }} />
        <div className="skeleton" style={{ height: '20px', width: '40%', margin: '0 auto' }} />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem' }}>
        <div className="empty-state">
          <div className="empty-state-icon">❌</div>
          <h3 className="empty-state-title">Event Not Found</h3>
          <p className="empty-state-desc">The event you are looking for may have been removed or does not exist.</p>
          <Link to="/events" className="btn btn-primary">
            Back to Events Directory
          </Link>
        </div>
      </div>
    );
  }

  const {
    title,
    description,
    category,
    organizer,
    organizerContact,
    venue,
    date,
    startTime,
    endTime,
    capacity,
    registeredCount = 0,
    bannerUrl,
    registrationDeadline,
    tags = [],
    prizes,
    rules = [],
    scheduleHighlights = [],
    isUserRegistered,
    userRegistration
  } = event;

  const eventDate = new Date(date);
  const deadline = new Date(registrationDeadline);
  const now = new Date();

  const isDeadlinePassed = deadline < now;
  const isPastEvent = eventDate < now;
  const isFull = registeredCount >= capacity;
  const seatsRemaining = Math.max(0, capacity - registeredCount);
  const fillPercentage = Math.min(100, Math.round((registeredCount / capacity) * 100));

  return (
    <div className="event-details-page" style={{ padding: '3.5rem 0' }}>
      <div className="container">
        {/* Navigation Breadcrumb */}
        <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
          <Link to="/events" style={{ color: 'var(--text-muted)' }}>
            ← All Events
          </Link>
          <span style={{ color: 'var(--text-subtle)' }}>/</span>
          <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>{title}</span>
        </div>

        {/* Hero Banner */}
        <div
          style={{
            position: 'relative',
            height: '380px',
            borderRadius: 'var(--radius-xl)',
            overflow: 'hidden',
            marginBottom: '2.5rem',
            boxShadow: 'var(--shadow-lg)'
          }}
        >
          <img
            src={bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80'}
            alt={title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(to top, rgba(15, 23, 42, 0.85) 0%, rgba(15, 23, 42, 0.2) 60%, transparent 100%)'
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '2rem',
              left: '2rem',
              right: '2rem',
              color: '#ffffff'
            }}
          >
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <span className="badge badge-technical" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#fff' }}>
                {category}
              </span>
              {isUserRegistered && (
                <span className="badge badge-success" style={{ padding: '0.35rem 0.85rem' }}>
                  ✓ You are Registered
                </span>
              )}
            </div>
            <h1 style={{ color: '#ffffff', fontSize: '2.5rem', lineHeight: 1.2 }}>{title}</h1>
          </div>
        </div>

        {/* Main 2-Column Content Layout */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 360px',
            gap: '2.5rem',
            alignItems: 'start'
          }}
        >
          {/* Left Column: Description, Highlights, Rules */}
          <div>
            {/* Overview Card */}
            <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
              <h3 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>About This Event</h3>
              <p style={{ fontSize: '1.05rem', color: 'var(--text-main)', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                {description}
              </p>

              {tags.length > 0 && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      style={{
                        backgroundColor: 'var(--bg-surface-secondary)',
                        padding: '0.3rem 0.75rem',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '0.8rem',
                        color: 'var(--text-muted)'
                      }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Schedule Highlights */}
            {scheduleHighlights.length > 0 && (
              <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.35rem', marginBottom: '1.25rem' }}>Schedule Timeline</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {scheduleHighlights.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        gap: '1.25rem',
                        paddingBottom: '1rem',
                        borderBottom: idx < scheduleHighlights.length - 1 ? '1px solid var(--border-subtle)' : 'none'
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 700,
                          color: 'var(--brand-primary)',
                          minWidth: '110px',
                          fontSize: '0.9rem'
                        }}
                      >
                        ⏱️ {item.time}
                      </div>
                      <div style={{ color: 'var(--text-main)', fontWeight: 500 }}>{item.activity}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rules & Eligibility */}
            {rules.length > 0 && (
              <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Rules & Guidelines</h3>
                <ul style={{ paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', color: 'var(--text-muted)' }}>
                  {rules.map((rule, idx) => (
                    <li key={idx} style={{ lineHeight: 1.6 }}>
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Prizes / Rewards */}
            {prizes && (
              <div
                className="card"
                style={{
                  padding: '2rem',
                  borderLeft: '4px solid var(--accent-amber)',
                  backgroundColor: 'var(--bg-surface)'
                }}
              >
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--accent-amber)' }}>
                  🏆 Awards & Recognition
                </h3>
                <p style={{ color: 'var(--text-main)', fontWeight: 600 }}>{prizes}</p>
              </div>
            )}
          </div>

          {/* Right Column: Registration Box & Metadata */}
          <div style={{ position: 'sticky', top: '90px' }}>
            <div className="card" style={{ padding: '2rem', boxShadow: 'var(--shadow-lg)' }}>
              {/* Registration Status & CTA */}
              <div style={{ marginBottom: '1.75rem' }}>
                {isUserRegistered ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div
                      style={{
                        padding: '1rem',
                        backgroundColor: 'rgba(16, 185, 129, 0.1)',
                        border: '1px solid rgba(16, 185, 129, 0.3)',
                        borderRadius: 'var(--radius-md)',
                        textAlign: 'center'
                      }}
                    >
                      <span style={{ fontSize: '1.5rem', display: 'block', marginBottom: '0.25rem' }}>🎟️</span>
                      <strong style={{ color: 'var(--accent-emerald)', display: 'block' }}>
                        You are registered!
                      </strong>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Ticket: {userRegistration?.ticketId || 'Active'}
                      </span>
                    </div>

                    <button
                      className="btn btn-primary"
                      onClick={() => setShowTicketModal(true)}
                      style={{ width: '100%' }}
                    >
                      Show QR Entry Pass 📱
                    </button>

                    <button
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => setShowCancelModal(true)}
                      style={{ width: '100%', marginTop: '0.5rem' }}
                    >
                      Cancel Registration
                    </button>
                  </div>
                ) : isPastEvent ? (
                  <button className="btn btn-secondary" disabled style={{ width: '100%' }}>
                    This Event Has Ended
                  </button>
                ) : isDeadlinePassed ? (
                  <button className="btn btn-secondary" disabled style={{ width: '100%' }}>
                    Registration Closed
                  </button>
                ) : isFull ? (
                  <button className="btn btn-danger" disabled style={{ width: '100%' }}>
                    Event Full (Capacity Reached)
                  </button>
                ) : (
                  <button
                    className="btn btn-primary btn-lg"
                    onClick={handleRegister}
                    disabled={registering}
                    style={{ width: '100%' }}
                  >
                    {registering ? 'Reserving Seat...' : 'Register for Event ⚡'}
                  </button>
                )}
              </div>

              {/* Capacity Fill Meter */}
              <div style={{ marginBottom: '1.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.4rem', fontWeight: 600 }}>
                  <span style={{ color: 'var(--text-muted)' }}>Available Seats</span>
                  <span style={{ color: 'var(--text-main)' }}>{seatsRemaining} of {capacity} remaining</span>
                </div>
                <div className="progress-track">
                  <div className={`progress-fill ${isFull ? 'full' : ''}`} style={{ width: `${fillPercentage}%` }} />
                </div>
              </div>

              {/* Key Details Grid */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', fontSize: '0.9rem' }}>
                <div>
                  <span style={{ color: 'var(--text-subtle)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    🗓️ Date
                  </span>
                  <strong style={{ color: 'var(--text-main)' }}>
                    {eventDate.toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </strong>
                </div>

                <div>
                  <span style={{ color: 'var(--text-subtle)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    ⏰ Time
                  </span>
                  <strong style={{ color: 'var(--text-main)' }}>
                    {startTime} – {endTime}
                  </strong>
                </div>

                <div>
                  <span style={{ color: 'var(--text-subtle)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    📍 Venue
                  </span>
                  <strong style={{ color: 'var(--text-main)' }}>{venue}</strong>
                </div>

                <div>
                  <span style={{ color: 'var(--text-subtle)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    ⏳ Registration Deadline
                  </span>
                  <strong style={{ color: isDeadlinePassed ? 'var(--accent-rose)' : 'var(--text-main)' }}>
                    {deadline.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </strong>
                </div>

                <div>
                  <span style={{ color: 'var(--text-subtle)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                    🏛️ Host / Society
                  </span>
                  <strong style={{ color: 'var(--text-main)' }}>{organizer}</strong>
                  <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {organizerContact}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* QR Code Pass Modal */}
      <Modal
        isOpen={showTicketModal}
        onClose={() => setShowTicketModal(false)}
        title="Official Entry Pass"
      >
        <QRCodeTicket
          ticketId={userRegistration?.ticketId || 'CC-PASS'}
          eventTitle={title}
          eventDate={date}
          venue={venue}
          studentName={user?.name || 'Verified Student'}
          studentId={user?.studentId || 'NSUT Student'}
          checkedIn={userRegistration?.checkedIn || false}
        />
      </Modal>

      {/* Cancel Confirmation Dialog */}
      <ConfirmModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={handleCancelRegistration}
        title="Cancel Event Registration?"
        message={`Are you sure you want to release your seat for "${title}"? This will free up the spot for other campus students.`}
        confirmText="Yes, Cancel Seat"
        confirmVariant="danger"
        loading={cancelling}
      />
    </div>
  );
};
