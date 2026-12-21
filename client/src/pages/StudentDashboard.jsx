import React, { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { registrationApi, eventApi, announcementApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal, ConfirmModal } from '../components/Modal';
import { QRCodeTicket } from '../components/QRCodeTicket';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();

  const [registrations, setRegistrations] = useState([]);
  const [recommendedEvents, setRecommendedEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicketReg, setSelectedTicketReg] = useState(null);
  const [cancellingEventId, setCancellingEventId] = useState(null);
  const [cancellingTitle, setCancellingTitle] = useState('');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const [regRes, eventsRes, annRes] = await Promise.all([
          registrationApi.getMyRegistrations(),
          eventApi.getFeatured(),
          announcementApi.getAll('limit=3').catch(() => ({ success: false, announcements: [] }))
        ]);

        if (regRes.success) setRegistrations(regRes.registrations || []);
        if (eventsRes.success) setRecommendedEvents(eventsRes.events || []);
        if (annRes.success) setAnnouncements(annRes.announcements || []);
      } catch (err) {
        toastError(err.message || 'Failed to load your dashboard.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  const handleCancelRegistration = async () => {
    if (!cancellingEventId) return;

    try {
      setCancelling(true);
      const res = await registrationApi.cancel(cancellingEventId);
      if (res.success) {
        success('Registration cancelled successfully.');
        setCancellingEventId(null);
        setRegistrations((prev) => prev.filter((r) => r.event?._id !== cancellingEventId));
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
    <div className="container" style={{ padding: '2.5rem 1.5rem 5rem 1.5rem' }}>
      <div className="dashboard-layout">
        {/* =========================================================
            Left Sidebar (Screen #4 Specification)
        ========================================================= */}
        <aside className="sidebar-card">
          <ul className="sidebar-nav-list">
            <li className="sidebar-nav-item">
              <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>
                <span>📊</span> Dashboard
              </NavLink>
            </li>
            <li className="sidebar-nav-item">
              <NavLink to="/my-registrations" className={({ isActive }) => (isActive ? 'active' : '')}>
                <span>📝</span> My Registrations
              </NavLink>
            </li>
            <li className="sidebar-nav-item">
              <NavLink to="/my-registrations" className={({ isActive }) => (isActive ? 'active' : '')}>
                <span>🎟️</span> My QR Passes
              </NavLink>
            </li>
            <li className="sidebar-nav-item">
              <NavLink to="/events" className={({ isActive }) => (isActive ? 'active' : '')}>
                <span>🔍</span> Explore Events
              </NavLink>
            </li>
            <li className="sidebar-nav-item">
              <NavLink to="/announcements" className={({ isActive }) => (isActive ? 'active' : '')}>
                <span>📢</span> Noticeboard
              </NavLink>
            </li>
            <li className="sidebar-nav-item">
              <NavLink to="/schedule" className={({ isActive }) => (isActive ? 'active' : '')}>
                <span>👥</span> My Communities
              </NavLink>
            </li>
            <li className="sidebar-nav-item">
              <NavLink to="/profile" className={({ isActive }) => (isActive ? 'active' : '')}>
                <span>👤</span> Profile
              </NavLink>
            </li>
            <li className="sidebar-nav-item">
              <Link to="/profile">
                <span>⚙️</span> Settings
              </Link>
            </li>
          </ul>
        </aside>

        {/* =========================================================
            Main Dashboard Area (Screen #4 Specification)
        ========================================================= */}
        <main>
          {/* Welcome Header with Student Illustration on Right */}
          <div
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-xl)',
              padding: '2rem 2.25rem',
              marginBottom: '2rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1.5rem',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <div>
              <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem', letterSpacing: '-0.03em' }}>
                Welcome back, {user?.name?.split(' ')[0] || 'Student'}! 👋
              </h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                Ready for your next great experience?
              </p>
            </div>

            {/* Student Avatar Graphic */}
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                overflow: 'hidden',
                flexShrink: 0,
                border: '3px solid var(--brand-primary)'
              }}
            >
              <img
                src="/assets/anime-avatar-girl-pink-glasses.jpg"
                alt={user?.name || 'Student'}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>

          {/* 4 Stats Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '1rem',
              marginBottom: '2.5rem'
            }}
          >
            <div className="stat-metric-card">
              <div className="stat-metric-icon" style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}>
                📝
              </div>
              <div>
                <div className="stat-metric-val">{registrations.length}</div>
                <div className="stat-metric-lbl">Registered Events</div>
              </div>
            </div>

            <div className="stat-metric-card">
              <div className="stat-metric-icon" style={{ backgroundColor: '#ecfdf5', color: '#10b981' }}>
                ⏰
              </div>
              <div>
                <div className="stat-metric-val">{upcomingRegistrations.length}</div>
                <div className="stat-metric-lbl">Upcoming Events</div>
              </div>
            </div>

            <div className="stat-metric-card">
              <div className="stat-metric-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
                🎟️
              </div>
              <div>
                <div className="stat-metric-val">{registrations.length}</div>
                <div className="stat-metric-lbl">QR Passes</div>
              </div>
            </div>

            <div className="stat-metric-card">
              <div className="stat-metric-icon" style={{ backgroundColor: '#f5f3ff', color: '#7c3aed' }}>
                👥
              </div>
              <div>
                <div className="stat-metric-val">5</div>
                <div className="stat-metric-lbl">Communities</div>
              </div>
            </div>
          </div>

          {/* Section: My Upcoming Events */}
          <div style={{ marginBottom: '3rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.35rem', letterSpacing: '-0.02em', margin: 0 }}>
                My Upcoming Events
              </h2>
              <Link to="/my-registrations" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--brand-primary)' }}>
                View all →
              </Link>
            </div>

            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div className="skeleton" style={{ height: '76px', borderRadius: 'var(--radius-lg)' }} />
                <div className="skeleton" style={{ height: '76px', borderRadius: 'var(--radius-lg)' }} />
              </div>
            ) : upcomingRegistrations.length === 0 ? (
              <div className="empty-state" style={{ padding: '2.5rem 1.5rem' }}>
                <div className="empty-state-icon" style={{ fontSize: '2rem' }}>🎟️</div>
                <h3 className="empty-state-title" style={{ fontSize: '1.1rem' }}>No upcoming registered events</h3>
                <p className="empty-state-desc" style={{ fontSize: '0.85rem' }}>
                  Explore campus events and reserve your pass in seconds.
                </p>
                <Link to="/events" className="btn btn-primary btn-sm">
                  Discover Events
                </Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {upcomingRegistrations.slice(0, 3).map((reg) => {
                  const evt = reg.event;
                  if (!evt) return null;
                  const eventDate = new Date(evt.date);
                  const month = eventDate.toLocaleDateString('en-US', { month: 'short' });
                  const day = eventDate.toLocaleDateString('en-US', { day: 'numeric' });

                  return (
                    <div
                      key={reg._id}
                      className="card"
                      style={{
                        padding: '1rem 1.25rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '1rem',
                        flexWrap: 'wrap'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        {/* Compact Date Box */}
                        <div
                          style={{
                            backgroundColor: 'var(--bg-surface-secondary)',
                            border: '1px solid var(--border-subtle)',
                            borderRadius: 'var(--radius-sm)',
                            padding: '0.4rem 0.6rem',
                            textAlign: 'center',
                            minWidth: '48px'
                          }}
                        >
                          <span style={{ display: 'block', fontSize: '0.65rem', fontWeight: 800, color: 'var(--brand-primary)', textTransform: 'uppercase' }}>
                            {month}
                          </span>
                          <span style={{ display: 'block', fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1 }}>
                            {day}
                          </span>
                        </div>

                        <div>
                          <h3 style={{ fontSize: '1rem', marginBottom: '0.2rem' }}>
                            <Link to={`/events/${evt._id}`}>{evt.title}</Link>
                          </h3>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {evt.organizer} • ⏰ {evt.startTime} • 📍 {evt.venue}
                          </p>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Link to={`/events/${evt._id}`} className="btn btn-secondary btn-sm">
                          View Details
                        </Link>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => setSelectedTicketReg(reg)}
                        >
                          🎟️ View Pass
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section: Recent Announcements */}
          <div style={{ marginBottom: '2.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
              <h2 style={{ fontSize: '1.35rem', letterSpacing: '-0.02em', margin: 0 }}>
                Campus Noticeboard
              </h2>
              <Link to="/announcements" style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--brand-primary)' }}>
                All notices →
              </Link>
            </div>

            {announcements.length === 0 ? (
              <div className="card" style={{ padding: '1.25rem 1.5rem', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                No recent announcements right now. Check the noticeboard for updates.
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem' }}>
                {announcements.map((ann) => (
                  <Link
                    key={ann._id}
                    to="/announcements"
                    className="card card-interactive"
                    style={{
                      padding: '1.1rem 1.25rem',
                      textDecoration: 'none',
                      borderLeft: ann.pinned ? '3px solid var(--brand-primary)' : '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.35rem'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                      <span className="badge badge-technical" style={{ fontSize: '0.66rem' }}>
                        {ann.category}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-subtle)' }}>
                        {new Date(ann.publishedAt || ann.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <h4 style={{ fontSize: '0.92rem', color: 'var(--text-main)', margin: '0.15rem 0 0 0', lineHeight: 1.35 }}>
                      {ann.title}
                    </h4>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.45 }}>
                      {ann.content?.slice(0, 90)}
                      {ann.content?.length > 90 ? '...' : ''}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Section: Recommended for You (Screen #4 Specification) */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h2 style={{ fontSize: '1.35rem', letterSpacing: '-0.02em', margin: 0 }}>
                Recommended for You
              </h2>
              <span className="doodle-text" style={{ color: '#059669', fontSize: '1.1rem' }}>
                More than a degree, A Journey ♡
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem'
              }}
            >
              {recommendedEvents.slice(0, 3).map((evt) => (
                <div
                  key={evt._id}
                  className="card card-interactive"
                  style={{ overflow: 'hidden' }}
                >
                  <img
                    src={evt.bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=400&q=80'}
                    alt={evt.title}
                    style={{ width: '100%', height: '110px', objectFit: 'cover' }}
                  />
                  <div style={{ padding: '0.85rem' }}>
                    <span className="badge badge-technical" style={{ fontSize: '0.68rem', marginBottom: '0.35rem' }}>
                      {evt.category}
                    </span>
                    <h4 style={{ fontSize: '0.9rem', marginBottom: '0.2rem', lineHeight: 1.3 }}>
                      <Link to={`/events/${evt._id}`}>{evt.title}</Link>
                    </h4>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>📍 {evt.venue}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* QR Ticket Modal */}
      <Modal
        isOpen={Boolean(selectedTicketReg)}
        onClose={() => setSelectedTicketReg(null)}
        title="Official Event Entry Pass"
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
        message={`Are you sure you want to cancel your seat for "${cancellingTitle}"?`}
        confirmText="Yes, Cancel Seat"
        confirmVariant="danger"
        loading={cancelling}
      />
    </div>
  );
};
