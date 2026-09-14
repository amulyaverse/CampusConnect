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
  const [searchQuery, setSearchQuery] = useState('');
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const { user, isAuthenticated } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const testimonials = [
    {
      avatar: '/assets/anime-avatar-girl-pink-glasses.jpg',
      quote: "CampusConnect helped me find amazing events and meet people who share my interests. It really makes college life more exciting!",
      name: 'Aditi Sharma',
      role: '2nd Year, Computer Engineering'
    },
    {
      avatar: '/assets/anime-avatar-boy-curly.jpg',
      quote: "Organizing our society hackathon went from chaos on WhatsApp to smooth QR check-ins and zero double-registrations. Essential platform!",
      name: 'Rohan Verma',
      role: 'Tech Society Lead, 3rd Year'
    },
    {
      avatar: '/assets/anime-avatar-boy-glasses.jpg',
      quote: "I discovered 3 different cultural clubs in my first semester itself. The event passes on phone are super convenient at the auditorium gate.",
      name: 'Ananya Gupta',
      role: '1st Year, AI & Data Science'
    }
  ];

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

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/events?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/events');
    }
  };

  return (
    <div className="landing-page">
      {/* =========================================================
          1. Hero Section (Screen #1 Specification)
      ========================================================= */}
      <section className="home-hero">
        <div className="container">
          <div className="hero-grid-2col">
            {/* Left Content */}
            <div>
              <span className="section-tag">MORE THAN EVENTS</span>
              <h1 className="hero-title-main">
                Discover. Connect.<br />
                Grow Together.
              </h1>
              <p className="hero-subtitle-main">
                Find events, join communities, and meet like-minded people on campus.
              </p>

              {/* Search Bar Pill with Arrow Action */}
              <form onSubmit={handleSearchSubmit} className="search-bar-pill">
                <span style={{ fontSize: '1rem', color: 'var(--text-subtle)', marginRight: '0.5rem' }}>🔍</span>
                <input
                  type="text"
                  className="search-input-pill"
                  placeholder="Search events, clubs, or interests..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="search-btn-pill" aria-label="Submit search">
                  ➔
                </button>
              </form>

              {/* Category Chips */}
              <div className="category-chips-row">
                {[
                  { name: 'Tech', icon: '💻' },
                  { name: 'Cultural', icon: '🎭' },
                  { name: 'Sports', icon: '🏆' },
                  { name: 'Workshops', icon: '🛠️' },
                  { name: 'Social', icon: '🤝' },
                  { name: 'Career', icon: '📈' }
                ].map((cat) => (
                  <Link
                    key={cat.name}
                    to={`/events?category=${cat.name === 'Workshops' ? 'Workshop' : cat.name}`}
                    className="category-chip-pill"
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Right Visual with Student Illustration & Doodles */}
            <div className="hero-visual-card">
              <img
                src="/assets/anime-students-characters.jpg"
                alt="Students discovering campus together"
                className="hero-visual-img"
              />

              {/* Handwritten Doodles from Reference */}
              <div className="doodle-hero-top">
                <span className="doodle-text" style={{ color: '#059669' }}>
                  Good People Brighter Days ♡
                </span>
              </div>

              <div className="doodle-hero-bottom">
                <span className="doodle-text" style={{ color: '#2563eb' }}>
                  Same Campus, Bigger Possibilities ✨
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          2. Value / Feature 4-Card Strip (Screen #1 Specification)
      ========================================================= */}
      <section style={{ backgroundColor: 'var(--bg-surface)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div className="value-strip-grid">
            <div className="value-card">
              <div className="value-card-icon" style={{ backgroundColor: '#ecfdf5', color: '#10b981' }}>
                🎯
              </div>
              <h3 className="value-card-title">Explore Events</h3>
              <p className="value-card-desc">Never miss what’s happening</p>
            </div>

            <div className="value-card">
              <div className="value-card-icon" style={{ backgroundColor: '#eff6ff', color: '#3b82f6' }}>
                👥
              </div>
              <h3 className="value-card-title">Join Communities</h3>
              <p className="value-card-desc">Find your tribe</p>
            </div>

            <div className="value-card">
              <div className="value-card-icon" style={{ backgroundColor: '#fff7ed', color: '#f97316' }}>
                🤝
              </div>
              <h3 className="value-card-title">Meet People</h3>
              <p className="value-card-desc">Build meaningful connections</p>
            </div>

            <div className="value-card">
              <div className="value-card-icon" style={{ backgroundColor: '#f5f3ff', color: '#8b5cf6' }}>
                🚀
              </div>
              <h3 className="value-card-title">Grow Together</h3>
              <p className="value-card-desc">Skills, opportunities, and more</p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          3. Upcoming Events Section (4-Card Row)
      ========================================================= */}
      <section className="section">
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '2rem'
            }}
          >
            <h2 style={{ fontSize: '1.75rem', letterSpacing: '-0.03em', margin: 0 }}>
              Upcoming Events
            </h2>
            <Link to="/events" style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--brand-primary)' }}>
              View all events →
            </Link>
          </div>

          {loading ? (
            <div className="events-grid-4col">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : featuredEvents.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              <h3 className="empty-state-title">No upcoming events scheduled right now</h3>
              <p className="empty-state-desc">
                Check back soon or explore the full events schedule.
              </p>
              <Link to="/events" className="btn btn-primary">
                Browse Events Directory
              </Link>
            </div>
          ) : (
            <div className="events-grid-4col">
              {featuredEvents.slice(0, 4).map((event) => (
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

      {/* =========================================================
          4. Community Wide Section ("A Stronger Campus, Together")
      ========================================================= */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="community-banner-card">
            {/* Visual Graphic */}
            <div style={{ position: 'relative' }}>
              <img
                src="/assets/anime-students-group.jpg"
                alt="Students collaborating"
                style={{ width: '100%', borderRadius: 'var(--radius-lg)', objectFit: 'cover' }}
              />
            </div>

            {/* Content & Stats */}
            <div>
              <span className="section-tag" style={{ color: 'var(--brand-primary)' }}>
                A STRONGER CAMPUS, TOGETHER
              </span>
              <h2 style={{ fontSize: '2.1rem', letterSpacing: '-0.03em', marginBottom: '0.75rem' }}>
                Students. Ideas. Opportunities.
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.65 }}>
                CampusConnect is your space to explore, engage, and create your best college experience. Find your mentors, attend hands-on workshops, and build projects that matter.
              </p>

              {/* 4 Stats in row */}
              <div className="community-stats-grid">
                <div className="community-stat-item">
                  <strong>5K+</strong>
                  <span>Students</span>
                </div>
                <div className="community-stat-item">
                  <strong>100+</strong>
                  <span>Events</span>
                </div>
                <div className="community-stat-item">
                  <strong>30+</strong>
                  <span>Communities</span>
                </div>
                <div className="community-stat-item">
                  <strong>∞</strong>
                  <span>Possibilities</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          5. "What Students Say" Testimonials (Screen #1 Specification)
      ========================================================= */}
      <section className="section" style={{ paddingTop: 0, paddingBottom: '3.5rem' }}>
        <div className="container">
          <div className="section-header" style={{ marginBottom: '2rem' }}>
            <h2 className="section-title">What Students Say</h2>
          </div>

          <div className="testimonial-card-wrap">
            <img
              src={testimonials[testimonialIdx].avatar}
              alt={testimonials[testimonialIdx].name}
              className="testimonial-avatar"
            />
            <div style={{ flex: 1 }}>
              <p className="testimonial-quote">
                "{testimonials[testimonialIdx].quote}"
              </p>
              <div className="testimonial-author">
                — {testimonials[testimonialIdx].name}, {testimonials[testimonialIdx].role}
              </div>
            </div>

            {/* Prev / Next Arrows */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flexShrink: 0 }}>
              <button
                onClick={() => setTestimonialIdx((prev) => (prev === 0 ? testimonials.length - 1 : prev - 1))}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  border: '1px solid var(--border-medium)',
                  background: 'var(--bg-surface)',
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
                aria-label="Previous testimonial"
              >
                ◀
              </button>
              <button
                onClick={() => setTestimonialIdx((prev) => (prev === testimonials.length - 1 ? 0 : prev + 1))}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  border: '1px solid var(--border-medium)',
                  background: 'var(--bg-surface)',
                  cursor: 'pointer',
                  fontSize: '0.85rem'
                }}
                aria-label="Next testimonial"
              >
                ▶
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          6. Scenic CTA Banner (Screen #1 Specification)
      ========================================================= */}
      <section className="section" style={{ paddingTop: 0, paddingBottom: '4rem' }}>
        <div className="container">
          <div className="scenic-cta-banner">
            <img
              src="/assets/scenic-campus-lake.jpg"
              alt="Campus Nature Sunrise"
              className="scenic-cta-bg"
            />
            <div className="scenic-cta-overlay" />

            {/* Doodles on Banner */}
            <div style={{ position: 'absolute', top: '1.5rem', left: '2rem', zIndex: 2 }}>
              <span className="doodle-text" style={{ color: '#a7f3d0' }}>
                Different Interests, Same Home ♡
              </span>
            </div>

            <div style={{ position: 'absolute', bottom: '1.5rem', right: '2rem', zIndex: 2 }}>
              <span className="doodle-text" style={{ color: '#fed7aa' }}>
                Learn, Build, Grow Together ✨
              </span>
            </div>

            <div className="scenic-cta-content">
              <h2>Ready to be a part of it?</h2>
              <p>
                Join CampusConnect and make the most of your college journey.
              </p>
              <Link to="/signup" className="btn btn-primary btn-lg">
                Join for Free →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Modal for QR Ticket */}
      <Modal
        isOpen={Boolean(selectedTicketEvent)}
        onClose={() => setSelectedTicketEvent(null)}
        title="Official Event Pass"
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
