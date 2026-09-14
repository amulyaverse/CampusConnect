import React, { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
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
  const [activeTab, setActiveTab] = useState('upcoming');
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

  const currentList =
    activeTab === 'upcoming'
      ? upcomingRegistrations
      : activeTab === 'past'
      ? pastRegistrations
      : [];

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem 5rem 1.5rem' }}>
      <div className="dashboard-layout">
        {/* =========================================================
            Left Sidebar (Screen #5 Specification)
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
            Main Content: Header with 3D Student Graphic + Tabs + Cards
        ========================================================= */}
        <main>
          {/* Header */}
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
                My Registrations
              </h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                Events you're registered for
              </p>
            </div>

            {/* 3D Student Character Graphic */}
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
                src="/assets/anime-avatar-boy-curly.jpg"
                alt="Student waving"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </div>

          {/* Tabs: Upcoming / Past / Cancelled */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <button
              type="button"
              onClick={() => setActiveTab('upcoming')}
              className={`category-chip-pill ${activeTab === 'upcoming' ? 'active' : ''}`}
              style={{ cursor: 'pointer', border: 'none', padding: '0.45rem 1.15rem' }}
            >
              Upcoming ({upcomingRegistrations.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('past')}
              className={`category-chip-pill ${activeTab === 'past' ? 'active' : ''}`}
              style={{ cursor: 'pointer', border: 'none', padding: '0.45rem 1.15rem' }}
            >
              Past ({pastRegistrations.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('cancelled')}
              className={`category-chip-pill ${activeTab === 'cancelled' ? 'active' : ''}`}
              style={{ cursor: 'pointer', border: 'none', padding: '0.45rem 1.15rem' }}
            >
              Cancelled (0)
            </button>
          </div>

          {/* Registration List Cards */}
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="skeleton" style={{ height: '88px', borderRadius: 'var(--radius-lg)' }} />
              <div className="skeleton" style={{ height: '88px', borderRadius: 'var(--radius-lg)' }} />
            </div>
          ) : currentList.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🎟️</div>
              <h3 className="empty-state-title">No events in this category</h3>
              <p className="empty-state-desc">
                Browse our upcoming campus events to find your next favorite activity.
              </p>
              <Link to="/events" className="btn btn-primary btn-sm">
                Explore Events
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {currentList.map((reg) => {
                const evt = reg.event;
                if (!evt) return null;
                const eventDate = new Date(evt.date);

                return (
                  <div
                    key={reg._id}
                    className="card"
                    style={{
                      padding: '1.25rem 1.5rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1.25rem',
                      flexWrap: 'wrap'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                      <img
                        src={evt.bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=200&q=80'}
                        alt={evt.title}
                        style={{ width: '64px', height: '64px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
                      />

                      <div>
                        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.2rem' }}>
                          <Link to={`/events/${evt._id}`}>{evt.title}</Link>
                        </h3>
                        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                          by {evt.organizer}
                        </p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                          🗓️ {eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • ⏰ {evt.startTime} • 📍 {evt.venue}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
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
        </main>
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
        message={`Are you sure you want to cancel your seat for "${cancellingTitle}"?`}
        confirmText="Yes, Cancel Seat"
        confirmVariant="danger"
        loading={cancelling}
      />
    </div>
  );
};
