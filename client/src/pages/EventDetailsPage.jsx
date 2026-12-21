import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { eventApi, registrationApi, uploadApi } from '../services/api';
import { Modal, ConfirmModal } from '../components/Modal';
import { QRCodeTicket } from '../components/QRCodeTicket';
import { ResourceList } from '../components/ResourceList';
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
  const [activeTab, setActiveTab] = useState('about');
  const [resolvedBannerUrl, setResolvedBannerUrl] = useState('');

  const { user, isAuthenticated } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const res = await eventApi.getById(id);
      if (res.success && res.event) {
        setEvent(res.event);
        if (res.event.bannerAsset?._id) {
          uploadApi
            .getDownloadUrl(res.event.bannerAsset._id, false)
            .then((dl) => {
              if (dl.success && dl.downloadUrl) setResolvedBannerUrl(dl.downloadUrl);
            })
            .catch(() => {
              setResolvedBannerUrl('');
            });
        } else {
          setResolvedBannerUrl('');
        }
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

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      success('Event link copied to clipboard!');
    }
  };

  const handleAddToCalendar = () => {
    if (!event) return;
    const title = encodeURIComponent(event.title);
    const details = encodeURIComponent(event.description || '');
    const location = encodeURIComponent(event.venue || '');
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}`;
    window.open(url, '_blank');
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '5rem 1.5rem', textAlign: 'center' }}>
        <div className="skeleton" style={{ height: '320px', borderRadius: 'var(--radius-xl)', marginBottom: '2rem' }} />
        <div className="skeleton" style={{ height: '40px', width: '60%', margin: '0 auto 1rem auto' }} />
        <div className="skeleton" style={{ height: '20px', width: '40%', margin: '0 auto' }} />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container" style={{ padding: '5rem 1.5rem' }}>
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
    resources = [],
    registrationDeadline,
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

  const monthStr = eventDate.toLocaleDateString('en-US', { month: 'short' });
  const dayStr = eventDate.toLocaleDateString('en-US', { day: 'numeric' });

  return (
    <div className="event-details-page" style={{ padding: '2rem 0 5rem 0' }}>
      <div className="container">
        {/* Top: Back to Events */}
        <div style={{ marginBottom: '1.25rem' }}>
          <Link to="/events" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
            ← Back to Events
          </Link>
        </div>

        {/* Hero Image with Date Badge Overlay */}
        <div style={{ position: 'relative', marginBottom: '2rem' }}>
          <img
            src={
              resolvedBannerUrl ||
              bannerUrl ||
              'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80'
            }
            alt={title}
            className="event-details-hero-img"
          />
          <div className="event-date-badge" style={{ top: '1rem', left: '1rem', padding: '0.5rem 0.75rem', minWidth: '56px' }}>
            <span className="event-date-month" style={{ fontSize: '0.75rem' }}>{monthStr}</span>
            <span className="event-date-day" style={{ fontSize: '1.35rem' }}>{dayStr}</span>
          </div>
        </div>

        {/* 2-Column Details Layout (Screen #3 Specification) */}
        <div className="event-details-grid">
          {/* Left Column: Metadata, Tabs, Description, Checklist, Doodles */}
          <div>
            {/* Category Badges */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
              <span className="badge badge-technical">{category || 'Tech Talk'}</span>
              <span className="badge badge-neutral">In-Person</span>
              <span className="badge badge-success">Open to All</span>
            </div>

            <h1 style={{ fontSize: '2.25rem', marginBottom: '0.4rem', letterSpacing: '-0.03em' }}>
              {title}
            </h1>

            <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              by <strong>{organizer || 'Campus Society'}</strong>
            </div>

            {/* Quick Meta Row */}
            <div
              style={{
                display: 'flex',
                gap: '1.5rem',
                flexWrap: 'wrap',
                padding: '1rem 0',
                borderTop: '1px solid var(--border-subtle)',
                borderBottom: '1px solid var(--border-subtle)',
                marginBottom: '1.75rem',
                fontSize: '0.88rem',
                color: 'var(--text-muted)'
              }}
            >
              <span>📍 {venue}</span>
              <span>📅 {eventDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
              <span>⏰ {startTime} – {endTime}</span>
              <span>👥 {capacity} seats</span>
            </div>

            {/* Tabs Bar */}
            <div className="event-tabs-bar">
              {['about', 'organizer', 'schedule', 'resources', 'venue', 'faqs'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`event-tab-btn ${activeTab === tab ? 'active' : ''}`}
                >
                  {tab === 'resources'
                    ? `Resources${resources.length ? ` (${resources.length})` : ''}`
                    : tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'about' && (
              <div>
                <p style={{ fontSize: '0.98rem', lineHeight: 1.7, color: 'var(--text-main)', marginBottom: '1.5rem', whiteSpace: 'pre-line' }}>
                  {description}
                </p>

                {/* Highlights Checklist */}
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.85rem' }}>What to Expect</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '2.5rem' }}>
                  <div className="event-checklist-item">
                    <span>✓</span>
                    <span>Learn from industry experts and experienced seniors</span>
                  </div>
                  <div className="event-checklist-item">
                    <span>✓</span>
                    <span>Explore real-world applications and project architectures</span>
                  </div>
                  <div className="event-checklist-item">
                    <span>✓</span>
                    <span>Network with like-minded peers and future teammates</span>
                  </div>
                  <div className="event-checklist-item">
                    <span>✓</span>
                    <span>Open to all departments and academic batches</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'organizer' && (
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Organized by {organizer}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  Contact: <strong>{organizerContact || 'events@nsut.ac.in'}</strong>
                </p>
              </div>
            )}

            {activeTab === 'schedule' && (
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>Event Agenda</h3>
                {scheduleHighlights.length > 0 ? (
                  scheduleHighlights.map((item, i) => (
                    <div key={i} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border-subtle)' }}>
                      <strong>{item.time}</strong> — {item.activity}
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--text-muted)' }}>Session starts sharply at {startTime}. Please arrive 15 minutes early.</p>
                )}
              </div>
            )}

            {activeTab === 'resources' && (
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>Event Resources &amp; Downloads</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1rem' }}>
                  Rulebooks, slide decks, and starter guides stored securely in Amazon S3. Registered-only files require an active seat.
                </p>
                <ResourceList
                  resources={resources}
                  emptyMessage="No downloadable resources have been uploaded for this event yet."
                />
              </div>
            )}

            {activeTab === 'venue' && (
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Location Information</h3>
                <p style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>📍 {venue}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Netaji Subhas University of Technology, Sector 3, Dwarka, New Delhi</p>
              </div>
            )}

            {activeTab === 'faqs' && (
              <div style={{ marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>Frequently Asked Questions</h3>
                <p style={{ color: 'var(--text-main)', fontWeight: 600 }}>Do I need to pay any entry fee?</p>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>No, all official campus society events are free of cost for students.</p>
                <p style={{ color: 'var(--text-main)', fontWeight: 600 }}>How do I enter the venue?</p>
                <p style={{ color: 'var(--text-muted)' }}>Show the digital QR pass from your CampusConnect dashboard on your mobile phone.</p>
              </div>
            )}

            {/* Bottom Student Illustration with Doodle (Screen #3) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginTop: '2rem', padding: '1.5rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-subtle)' }}>
              <img
                src="/assets/anime-avatar-boy-curly.jpg"
                alt="Students"
                style={{ width: '90px', height: '90px', objectFit: 'cover', borderRadius: 'var(--radius-lg)' }}
              />
              <div>
                <span className="doodle-text" style={{ color: '#059669', fontSize: '1.25rem' }}>
                  Learn, Build, Grow Together ♡
                </span>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  Every event is a new opportunity to learn and collaborate.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Registration Card (Screen #3 Specification) */}
          <div className="register-card-sticky">
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.75rem' }}>
              Register for Event
            </h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <span style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--brand-primary)' }}>Free</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                {seatsRemaining} seats available
              </span>
            </div>

            {/* Registration Action Button */}
            {isUserRegistered ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.25rem' }}>
                <button
                  className="btn btn-primary"
                  onClick={() => setShowTicketModal(true)}
                  style={{ width: '100%', padding: '0.75rem' }}
                >
                  🎟️ View QR Pass
                </button>
                <button
                  className="btn btn-danger-outline btn-sm"
                  onClick={() => setShowCancelModal(true)}
                  style={{ width: '100%' }}
                >
                  Cancel Registration
                </button>
              </div>
            ) : isPastEvent ? (
              <button className="btn btn-secondary" disabled style={{ width: '100%', marginBottom: '1.25rem' }}>
                Event Has Ended
              </button>
            ) : isDeadlinePassed ? (
              <button className="btn btn-secondary" disabled style={{ width: '100%', marginBottom: '1.25rem' }}>
                Registration Closed
              </button>
            ) : isFull ? (
              <button className="btn btn-danger" disabled style={{ width: '100%', marginBottom: '1.25rem' }}>
                Event Full
              </button>
            ) : (
              <button
                className="btn btn-primary btn-lg"
                onClick={handleRegister}
                disabled={registering}
                style={{ width: '100%', marginBottom: '1.25rem' }}
              >
                {registering ? 'Reserving Seat...' : 'Register Now'}
              </button>
            )}

            {/* Secondary Action Buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleAddToCalendar}
                style={{ width: '100%' }}
              >
                📅 Add to Calendar
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleShare}
                style={{ width: '100%' }}
              >
                🔗 Share Event
              </button>
            </div>

            <p style={{ fontSize: '0.78rem', color: 'var(--text-subtle)', textAlign: 'center', lineHeight: 1.4 }}>
              Registration closes on {deadline.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </div>
      </div>

      {/* QR Ticket Modal */}
      <Modal
        isOpen={showTicketModal}
        onClose={() => setShowTicketModal(false)}
        title="Official Event Entry Pass"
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
        message={`Are you sure you want to release your seat for "${title}"? This frees up the spot for other campus students.`}
        confirmText="Yes, Cancel Seat"
        confirmVariant="danger"
        loading={cancelling}
      />
    </div>
  );
};
