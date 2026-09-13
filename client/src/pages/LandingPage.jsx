import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { eventApi, registrationApi } from '../services/api';
import { EventCard } from '../components/EventCard';
import { SkeletonCard } from '../components/SkeletonCard';
import { Modal } from '../components/Modal';
import { QRCodeTicket } from '../components/QRCodeTicket';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const LandingPage = () => {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicketEvent, setSelectedTicketEvent] = useState(null);
  const [registeringId, setRegisteringId] = useState(null);

  const { user, isAuthenticated } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const loadLandingData = async () => {
      try {
        setLoading(true);
        const [eventsRes, catRes] = await Promise.all([
          eventApi.getFeatured(),
          eventApi.getCategories()
        ]);

        if (eventsRes.success) setFeaturedEvents(eventsRes.events || []);
        if (catRes.success) setCategories(catRes.categories || []);
      } catch (err) {
        console.error('Failed to load landing data:', err.message);
      } finally {
        setLoading(false);
      }
    };

    loadLandingData();
  }, []);

  const handleRegister = async (eventId) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/events/${eventId}` } } });
      return;
    }

    try {
      setRegisteringId(eventId);
      const res = await registrationApi.register(eventId);
      if (res.success) {
        success('Successfully registered for the event!');
        // Update local state
        setFeaturedEvents((prev) =>
          prev.map((evt) =>
            evt._id === eventId
              ? {
                  ...evt,
                  isUserRegistered: true,
                  userTicketId: res.registration.ticketId,
                  registeredCount: evt.registeredCount + 1
                }
              : evt
          )
        );
        // Show ticket
        const targetEvt = featuredEvents.find((e) => e._id === eventId);
        if (targetEvt) {
          setSelectedTicketEvent({
            ...targetEvt,
            userTicketId: res.registration.ticketId
          });
        }
      }
    } catch (err) {
      toastError(err.message || 'Registration failed.');
    } finally {
      setRegisteringId(null);
    }
  };

  return (
    <div className="landing-page">
      {/* 1. Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            <div className="hero-content">
              <div className="hero-badge">
                <span>🚀</span>
                <span>Official NSUT Event Platform</span>
              </div>

              <h1 className="hero-title">
                Your Campus. <br />
                Your Events. <br />
                <span className="hero-title-highlight">Your Experience.</span>
              </h1>

              <p className="hero-subtitle">
                Discover hackathons, AI masterclasses, sports championships, and cultural festivals — all seamlessly coordinated in one unified campus portal.
              </p>

              <div className="hero-actions">
                <Link to="/events" className="btn btn-primary btn-lg">
                  Explore Events ⚡
                </Link>
                <Link to="/schedule" className="btn btn-secondary btn-lg">
                  View Schedule 🗓️
                </Link>
              </div>

              {/* Metric Highlights */}
              <div className="hero-stats">
                <div className="stat-item">
                  <h3>12+</h3>
                  <p>Active Campus Events</p>
                </div>
                <div className="stat-item">
                  <h3>7</h3>
                  <p>Societies & Clubs</p>
                </div>
                <div className="stat-item">
                  <h3>100%</h3>
                  <p>Verified Student Passes</p>
                </div>
              </div>
            </div>

            {/* Hero Visual Card */}
            <div className="hero-visual">
              <div className="hero-card-stack">
                <div className="hero-float-badge">Featured Gala 🌟</div>
                <div className="hero-featured-card">
                  <div
                    style={{
                      height: '180px',
                      borderRadius: 'var(--radius-lg)',
                      overflow: 'hidden',
                      marginBottom: '1.25rem'
                    }}
                  >
                    <img
                      src="https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80"
                      alt="HackNSUT Flagship Hackathon"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <span className="badge badge-hackathon">Hackathon</span>
                    <span className="badge badge-success">₹1.5L Prize Pool</span>
                  </div>
                  <h3 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>
                    HackNSUT 2026: 36-Hour National Hackathon
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
                    Join 500+ builders at the APJ Abdul Kalam Block to architect next-gen AI & Web3 applications.
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>📍 Central Computing Lab</span>
                    <Link to="/events" className="btn btn-primary btn-sm">
                      View Event
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Category Explorer */}
      <section className="section" style={{ backgroundColor: 'var(--bg-surface)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Explore By Interest</span>
            <h2 className="section-title">Diverse Experiences Across Campus</h2>
            <p className="section-subtitle">
              From high-stakes hackathons to cultural extravaganzas, find the community events that fuel your ambitions.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '1.25rem'
            }}
          >
            {[
              { name: 'Hackathon', icon: '💻', color: 'rgba(124, 58, 237, 0.12)' },
              { name: 'Workshop', icon: '🛠️', color: 'rgba(6, 182, 212, 0.12)' },
              { name: 'Technical', icon: '⚡', color: 'rgba(37, 99, 235, 0.12)' },
              { name: 'Cultural', icon: '🎭', color: 'rgba(244, 63, 94, 0.12)' },
              { name: 'Sports', icon: '🏆', color: 'rgba(16, 185, 129, 0.12)' },
              { name: 'Seminar', icon: '🎤', color: 'rgba(245, 158, 11, 0.12)' },
              { name: 'Competition', icon: '🎯', color: 'rgba(234, 88, 12, 0.12)' }
            ].map((cat) => (
              <Link
                key={cat.name}
                to={`/events?category=${cat.name}`}
                className="card card-interactive"
                style={{
                  padding: '1.5rem 1rem',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.75rem',
                  backgroundColor: 'var(--bg-app)'
                }}
              >
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '50%',
                    backgroundColor: cat.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.75rem'
                  }}
                >
                  {cat.icon}
                </div>
                <strong style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>{cat.name}</strong>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Events Section */}
      <section className="section">
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '1.5rem',
              marginBottom: '3rem'
            }}
          >
            <div>
              <span className="section-tag">Happening Soon</span>
              <h2 className="section-title" style={{ marginBottom: 0 }}>
                Featured Campus Events
              </h2>
            </div>
            <Link to="/events" className="btn btn-outline">
              View All Events ({featuredEvents.length}+) →
            </Link>
          </div>

          {loading ? (
            <div className="events-grid">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : featuredEvents.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              <h3 className="empty-state-title">No upcoming featured events</h3>
              <p className="empty-state-desc">
                Check back soon or explore the full events schedule.
              </p>
            </div>
          ) : (
            <div className="events-grid">
              {featuredEvents.slice(0, 6).map((event) => (
                <EventCard
                  key={event._id}
                  event={event}
                  onRegister={handleRegister}
                  onShowTicket={(evt) => setSelectedTicketEvent(evt)}
                  registering={registeringId === event._id}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Why CampusConnect / About Feature Cards */}
      <section className="section" style={{ backgroundColor: 'var(--bg-surface)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Platform Benefits</span>
            <h2 className="section-title">Built for NSUT Students & Organizers</h2>
            <p className="section-subtitle">
              CampusConnect bridges student curiosity with organizer excellence, creating an effortless event ecosystem.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '2rem'
            }}
          >
            {[
              {
                icon: '🔍',
                title: 'Instant Discovery',
                desc: 'Filter campus happenings by date, society, category, or real-time availability with zero lag.'
              },
              {
                icon: '⚡',
                title: 'Atomic 1-Click Registration',
                desc: 'Guaranteed seat reservation with concurrency protection and zero duplicate registrations.'
              },
              {
                icon: '🎟️',
                title: 'Digital QR Entry Passes',
                desc: 'Instant SVG QR ticket generation for rapid venue check-ins at auditoriums and sports complexes.'
              },
              {
                icon: '📊',
                title: 'Organizer Analytics',
                desc: 'Live participant rosters, fill-rate tracking, and automated capacity governance for societies.'
              }
            ].map((feat) => (
              <div
                key={feat.title}
                className="card"
                style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--primary-50)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.5rem'
                  }}
                >
                  {feat.icon}
                </div>
                <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)' }}>{feat.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Call to Action Banner */}
      <section className="section" style={{ padding: '4rem 0' }}>
        <div className="container">
          <div
            style={{
              background: 'var(--brand-gradient)',
              borderRadius: 'var(--radius-xl)',
              padding: '4rem 2rem',
              textAlign: 'center',
              color: '#ffffff',
              boxShadow: 'var(--shadow-xl)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <h2 style={{ fontSize: '2.5rem', color: '#ffffff', marginBottom: '1rem' }}>
              Ready to Experience Campus Life?
            </h2>
            <p
              style={{
                fontSize: '1.1rem',
                color: 'rgba(255, 255, 255, 0.9)',
                maxWidth: '600px',
                margin: '0 auto 2rem auto'
              }}
            >
              Sign up with your university email to unlock personalized event reminders, QR tickets, and priority society registrations.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <Link
                to="/signup"
                className="btn"
                style={{
                  backgroundColor: '#ffffff',
                  color: 'var(--primary-700)',
                  fontWeight: 700,
                  fontSize: '1.05rem',
                  padding: '0.85rem 2rem'
                }}
              >
                Create Student Account 🎓
              </Link>
              <Link
                to="/events"
                className="btn"
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                  color: '#ffffff',
                  border: '1.5px solid rgba(255, 255, 255, 0.4)',
                  fontSize: '1.05rem',
                  padding: '0.85rem 2rem'
                }}
              >
                Browse All Events
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* QR Code Ticket Modal */}
      <Modal
        isOpen={Boolean(selectedTicketEvent)}
        onClose={() => setSelectedTicketEvent(null)}
        title="Event Entry Pass"
      >
        {selectedTicketEvent && (
          <QRCodeTicket
            ticketId={selectedTicketEvent.userTicketId}
            eventTitle={selectedTicketEvent.title}
            eventDate={selectedTicketEvent.date}
            venue={selectedTicketEvent.venue}
            studentName={user?.name || 'Verified Student'}
            studentId={user?.studentId || 'NSUT Student'}
            checkedIn={false}
          />
        )}
      </Modal>
    </div>
  );
};
