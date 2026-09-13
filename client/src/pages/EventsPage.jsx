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

  // Interaction State
  const [selectedTicketEvent, setSelectedTicketEvent] = useState(null);
  const [registeringId, setRegisteringId] = useState(null);

  const { user, isAuthenticated } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const categories = [
    'All',
    'Hackathon',
    'Workshop',
    'Technical',
    'Cultural',
    'Sports',
    'Seminar',
    'Competition'
  ];

  // Fetch Events
  const fetchEvents = async () => {
    try {
      setLoading(true);
      const queryParts = [];
      if (selectedCategory !== 'All') queryParts.push(`category=${encodeURIComponent(selectedCategory)}`);
      if (searchTerm.trim()) queryParts.push(`search=${encodeURIComponent(searchTerm.trim())}`);
      if (timeFrame !== 'all') queryParts.push(`timeFrame=${encodeURIComponent(timeFrame)}`);
      if (sortBy) queryParts.push(`sortBy=${encodeURIComponent(sortBy)}`);
      queryParts.push(`page=${currentPage}`);
      queryParts.push(`limit=9`);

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
        // Update local events list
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
    <div className="events-page" style={{ padding: '3.5rem 0' }}>
      <div className="container">
        {/* Page Header */}
        <div style={{ marginBottom: '2.5rem' }}>
          <span className="section-tag">Campus Directory</span>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>Discover Campus Events</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
            Explore and register for upcoming competitions, hackathons, and technical symposiums at NSUT.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div
          className="card"
          style={{
            padding: '1.5rem',
            marginBottom: '2rem',
            backgroundColor: 'var(--bg-surface)'
          }}
        >
          {/* Search Input Row */}
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <input
                type="text"
                className="form-control"
                placeholder="Search by event title, organizer society, keywords, or venue..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ paddingLeft: '2.75rem' }}
              />
              <span
                style={{
                  position: 'absolute',
                  left: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontSize: '1.1rem',
                  color: 'var(--text-subtle)'
                }}
              >
                🔍
              </span>
            </div>
            <button type="submit" className="btn btn-primary">
              Search
            </button>
            {searchTerm && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearchTerm('');
                  setCurrentPage(1);
                  setTimeout(() => fetchEvents(), 50);
                }}
              >
                Clear
              </button>
            )}
          </form>

          {/* Category Pill Filters */}
          <div
            style={{
              display: 'flex',
              gap: '0.5rem',
              overflowX: 'auto',
              paddingBottom: '0.5rem',
              marginBottom: '1rem'
            }}
          >
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategorySelect(cat)}
                style={{
                  padding: '0.45rem 1rem',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: '1px solid',
                  whiteSpace: 'nowrap',
                  transition: 'all var(--transition-fast)',
                  backgroundColor: selectedCategory === cat ? 'var(--brand-primary)' : 'var(--bg-surface-secondary)',
                  color: selectedCategory === cat ? '#ffffff' : 'var(--text-main)',
                  borderColor: selectedCategory === cat ? 'var(--brand-primary)' : 'var(--border-medium)'
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Secondary Controls (Time Filter + Sorting) */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--border-subtle)',
              fontSize: '0.9rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Timeframe:</span>
              <select
                className="form-control"
                value={timeFrame}
                onChange={(e) => {
                  setTimeFrame(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.875rem' }}
              >
                <option value="all">All Events</option>
                <option value="upcoming">Upcoming Only</option>
                <option value="past">Past Events</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Sort By:</span>
              <select
                className="form-control"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.875rem' }}
              >
                <option value="date-asc">Date: Soonest First</option>
                <option value="date-desc">Date: Latest First</option>
                <option value="popularity">Popularity (Most Registered)</option>
                <option value="newest">Recently Added</option>
                <option value="capacity">Largest Capacity</option>
              </select>
            </div>

            <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
              Showing {events.length} of {totalCount} events
            </span>
          </div>
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="events-grid">
            {Array(6).fill(0).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3 className="empty-state-title">No matching events found</h3>
            <p className="empty-state-desc">
              Try adjusting your search terms, removing category filters, or selecting "All Events".
            </p>
            <button
              className="btn btn-primary"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                setTimeFrame('all');
                setSortBy('date-asc');
                searchParams.delete('category');
                setSearchParams(searchParams);
              }}
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="events-grid">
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

        {/* Pagination */}
        {totalPages > 1 && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '0.5rem',
              marginTop: '3.5rem'
            }}
          >
            <button
              className="btn btn-secondary btn-sm"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              ← Previous
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  backgroundColor: currentPage === pageNum ? 'var(--brand-primary)' : 'var(--bg-surface)',
                  color: currentPage === pageNum ? '#ffffff' : 'var(--text-main)',
                  borderColor: currentPage === pageNum ? 'var(--brand-primary)' : 'var(--border-medium)'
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
              Next →
            </button>
          </div>
        )}
      </div>

      {/* Ticket QR Modal */}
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
