import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { eventApi, registrationApi } from '../services/api';
import { EventCard } from '../components/EventCard';
import { SkeletonCard } from '../components/SkeletonCard';
import { Modal } from '../components/Modal';
import { QRCodeTicket } from '../components/QRCodeTicket';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  // Filters State
  const initialCategory = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [timeFrame, setTimeFrame] = useState('all');
  const [sortBy, setSortBy] = useState('date-asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Category counts and filter checkboxes
  const [eventTypeFilter, setEventTypeFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');

  // Interaction State
  const [selectedTicketEvent, setSelectedTicketEvent] = useState(null);
  const [registeringId, setRegisteringId] = useState(null);

  const { user, isAuthenticated } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const categories = [
    { name: 'All', count: totalCount || 24 },
    { name: 'Tech', count: 12 },
    { name: 'Cultural', count: 8 },
    { name: 'Sports', count: 10 },
    { name: 'Workshops', count: 15 },
    { name: 'Social', count: 9 },
    { name: 'Career', count: 7 }
  ];

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const queryParts = [];
      if (selectedCategory !== 'All') {
        const catQuery = selectedCategory === 'Workshops' ? 'Workshop' : selectedCategory;
        queryParts.push(`category=${encodeURIComponent(catQuery)}`);
      }
      if (searchTerm.trim()) queryParts.push(`search=${encodeURIComponent(searchTerm.trim())}`);
      if (timeFrame !== 'all') queryParts.push(`timeFrame=${encodeURIComponent(timeFrame)}`);
      if (sortBy) queryParts.push(`sortBy=${encodeURIComponent(sortBy)}`);
      queryParts.push(`page=${currentPage}`);
      queryParts.push(`limit=8`);

      const queryString = queryParts.join('&');
      const res = await eventApi.getAll(queryString);

      if (res.success) {
        setEvents(res.events || []);
        setTotalPages(res.totalPages || 1);
        setTotalCount(res.total || 0);
      }
    } catch (err) {
      toastError(err.message || 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [selectedCategory, timeFrame, sortBy, currentPage]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchEvents();
  };

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
    if (cat === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setTimeFrame('all');
    setSortBy('date-asc');
    setEventTypeFilter('all');
    setAvailabilityFilter('all');
    searchParams.delete('category');
    searchParams.delete('search');
    setSearchParams(searchParams);
    setCurrentPage(1);
  };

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
        setEvents((prev) =>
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

        const targetEvt = events.find((e) => e._id === eventId);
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
    <div className="events-page" style={{ paddingBottom: '5rem' }}>
      {/* =========================================================
          Top Scenic Hero Area (Screen #2 Specification)
      ========================================================= */}
      <section
        style={{
          background: 'linear-gradient(180deg, #eef5f2 0%, #f8f9fa 100%)',
          padding: '3rem 0 2rem 0',
          borderBottom: '1px solid var(--border-subtle)',
          marginBottom: '2.5rem'
        }}
      >
        <div className="container">
          <div className="hero-grid-2col" style={{ alignItems: 'center' }}>
            <div>
              <span className="section-tag">MORE THAN EVENTS</span>
              <h1 style={{ fontSize: '2.5rem', marginBottom: '0.6rem', letterSpacing: '-0.03em' }}>
                Discover Campus Events
              </h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginBottom: '1.5rem' }}>
                Explore hackathons, workshops, competitions, and more.
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearchSubmit} className="search-bar-pill" style={{ marginBottom: '1rem' }}>
                <span style={{ fontSize: '1rem', color: 'var(--text-subtle)', marginRight: '0.5rem' }}>🔍</span>
                <input
                  type="text"
                  className="search-input-pill"
                  placeholder="Search by event title, organizer, or keyword..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button type="submit" className="search-btn-pill" aria-label="Submit search">
                  ➔
                </button>
              </form>

              {/* Category Filter Chips */}
              <div className="category-chips-row">
                {['All', 'Tech', 'Cultural', 'Sports', 'Workshops', 'Social', 'Career'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategorySelect(cat)}
                    className={`category-chip-pill ${selectedCategory === cat ? 'active' : ''}`}
                    style={{ cursor: 'pointer', border: 'none' }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Scenic Students Photo */}
            <div style={{ position: 'relative' }}>
              <img
                src="/assets/anime-students-characters.jpg"
                alt="Students exploring events"
                style={{ width: '100%', height: '240px', objectFit: 'cover', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)' }}
              />
              <div style={{ position: 'absolute', top: '-12px', right: '12px' }}>
                <span className="doodle-text" style={{ color: '#059669', fontSize: '1.15rem' }}>
                  Explore & Connect ♡
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          Main Content: Controls Bar + Split Grid & Filter Sidebar
      ========================================================= */}
      <div className="container">
        {/* Top Controls: Timeframe, Sort By */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.75rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--border-subtle)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Timeframe:</span>
              <select
                className="form-control"
                value={timeFrame}
                onChange={(e) => {
                  setTimeFrame(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ width: 'auto', padding: '0.35rem 0.75rem', fontSize: '0.82rem', borderRadius: 'var(--radius-sm)' }}
              >
                <option value="all">All Events</option>
                <option value="upcoming">Upcoming Only</option>
                <option value="past">Past Events</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.85rem' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Sort By:</span>
              <select
                className="form-control"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ width: 'auto', padding: '0.35rem 0.75rem', fontSize: '0.82rem', borderRadius: 'var(--radius-sm)' }}
              >
                <option value="date-asc">Date: Soonest First</option>
                <option value="date-desc">Date: Latest First</option>
                <option value="popularity">Most Registered</option>
                <option value="newest">Recently Added</option>
              </select>
            </div>
          </div>

          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Showing {events.length} of {totalCount} events
          </span>
        </div>

        {/* 2-Column Layout: Left Events Grid / Right Filter Sidebar */}
        <div className="events-browse-layout">
          {/* Left Grid */}
          <div>
            {loading ? (
              <div className="events-grid-2col">
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ) : events.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🔍</div>
                <h3 className="empty-state-title">No matching campus events found</h3>
                <p className="empty-state-desc">
                  Try adjusting your search terms, changing categories, or clearing your active filters.
                </p>
                <button className="btn btn-primary" onClick={handleResetFilters}>
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="events-grid-2col">
                {events.map((event) => (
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

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '0.4rem',
                  marginTop: '2.5rem'
                }}
              >
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  ‹
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid',
                      cursor: 'pointer',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      backgroundColor: currentPage === pageNum ? 'var(--navy-800)' : 'var(--bg-surface)',
                      color: currentPage === pageNum ? '#ffffff' : 'var(--text-main)',
                      borderColor: currentPage === pageNum ? 'var(--navy-800)' : 'var(--border-subtle)'
                    }}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  className="btn btn-secondary btn-sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  ›
                </button>
              </div>
            )}
          </div>

          {/* Right Filter Sidebar (Screen #2 Specification) */}
          <aside className="filter-sidebar-card">
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1rem' }}>
              Filter Events
            </h3>

            {/* Search Input in Filter */}
            <div style={{ marginBottom: '1.25rem' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ fontSize: '0.85rem', padding: '0.5rem 0.75rem' }}
              />
            </div>

            {/* Categories Checklist */}
            <div className="filter-group-title">Categories</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              {categories.map((cat) => (
                <label key={cat.name} className="filter-checkbox-label">
                  <span style={{ display: 'flex', alignItems: 'center' }}>
                    <input
                      type="radio"
                      name="categoryRadio"
                      checked={selectedCategory === cat.name}
                      onChange={() => handleCategorySelect(cat.name)}
                    />
                    {cat.name}
                  </span>
                  <span className="filter-count">({cat.count})</span>
                </label>
              ))}
            </div>

            {/* Event Type */}
            <div className="filter-group-title">Event Type</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
              {['In-Person', 'Online', 'Hybrid'].map((type) => (
                <label key={type} className="filter-checkbox-label">
                  <span style={{ display: 'flex', alignItems: 'center' }}>
                    <input
                      type="radio"
                      name="eventTypeRadio"
                      checked={eventTypeFilter === type.toLowerCase()}
                      onChange={() => setEventTypeFilter(type.toLowerCase())}
                    />
                    {type}
                  </span>
                </label>
              ))}
            </div>

            {/* Availability */}
            <div className="filter-group-title">Availability</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', marginBottom: '1.25rem' }}>
              {['Open', 'Limited Seats', 'Full'].map((avail) => (
                <label key={avail} className="filter-checkbox-label">
                  <span style={{ display: 'flex', alignItems: 'center' }}>
                    <input
                      type="radio"
                      name="availRadio"
                      checked={availabilityFilter === avail.toLowerCase()}
                      onChange={() => setAvailabilityFilter(avail.toLowerCase())}
                    />
                    {avail}
                  </span>
                </label>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleResetFilters}
              style={{ width: '100%' }}
            >
              Clear Filters
            </button>
          </aside>
        </div>
      </div>

      {/* Ticket Modal */}
      <Modal
        isOpen={Boolean(selectedTicketEvent)}
        onClose={() => setSelectedTicketEvent(null)}
        title="Official Event Entry Pass"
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
