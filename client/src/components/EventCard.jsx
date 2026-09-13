import React from 'react';
import { Link } from 'react-router-dom';

export const EventCard = ({ event, onRegister, onShowTicket, registering = false }) => {
  if (!event) return null;

  const {
    _id,
    title,
    shortDescription,
    category,
    organizer,
    venue,
    date,
    startTime,
    capacity,
    registeredCount = 0,
    bannerUrl,
    registrationDeadline,
    isUserRegistered,
    userTicketId,
    status
  } = event;

  const eventDate = new Date(date);
  const deadline = new Date(registrationDeadline);
  const now = new Date();

  const isDeadlinePassed = deadline < now;
  const isPastEvent = eventDate < now;
  const isFull = registeredCount >= capacity;
  const seatsRemaining = Math.max(0, capacity - registeredCount);
  const fillPercentage = Math.min(100, Math.round((registeredCount / capacity) * 100));

  const getCategoryClass = (cat) => {
    switch (cat?.toLowerCase()) {
      case 'hackathon':
        return 'badge-hackathon';
      case 'workshop':
        return 'badge-workshop';
      case 'cultural':
        return 'badge-cultural';
      case 'sports':
        return 'badge-sports';
      case 'seminar':
        return 'badge-seminar';
      case 'competition':
        return 'badge-competition';
      default:
        return 'badge-technical';
    }
  };

  const formattedDate = eventDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });

  return (
    <div className="event-card">
      {/* Banner & Floating Badges */}
      <div className="event-card-banner">
        <img
          src={bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80'}
          alt={title}
          loading="lazy"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80';
          }}
        />
        <div className="event-card-badges">
          <span className={`badge ${getCategoryClass(category)}`}>{category}</span>
        </div>
        <div className="event-card-date-badge">
          <span>🗓️</span>
          <span>{formattedDate}</span>
        </div>
      </div>

      {/* Body */}
      <div className="event-card-body">
        <div className="event-card-organizer">
          <span>🏛️</span>
          <span>{organizer}</span>
        </div>

        <h3 className="event-card-title" title={title}>
          <Link to={`/events/${_id}`}>{title}</Link>
        </h3>

        <p className="event-card-desc">
          {shortDescription || 'Discover unique opportunities to innovate, collaborate, and compete on campus.'}
        </p>

        {/* Meta Info */}
        <div className="event-card-meta">
          <div className="meta-row">
            <span>📍</span>
            <span style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {venue}
            </span>
          </div>
          <div className="meta-row">
            <span>⏰</span>
            <span>{startTime}</span>
          </div>
        </div>

        {/* Capacity Progress Bar */}
        <div className="capacity-progress-wrapper">
          <div className="capacity-info">
            <span style={{ color: 'var(--text-muted)' }}>
              {isFull ? '🔴 Capacity Reached' : `🟢 ${seatsRemaining} seats remaining`}
            </span>
            <span style={{ color: 'var(--text-main)' }}>{registeredCount}/{capacity}</span>
          </div>
          <div className="progress-track">
            <div
              className={`progress-fill ${isFull ? 'full' : ''}`}
              style={{ width: `${fillPercentage}%` }}
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="event-card-footer">
          <Link to={`/events/${_id}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
            Details
          </Link>

          {isUserRegistered ? (
            <button
              onClick={() => onShowTicket && onShowTicket(event)}
              className="btn btn-success btn-sm"
              style={{ flex: 1.2 }}
            >
              🎟️ View Pass
            </button>
          ) : isPastEvent ? (
            <button className="btn btn-secondary btn-sm" disabled style={{ flex: 1.2 }}>
              Ended
            </button>
          ) : isDeadlinePassed ? (
            <button className="btn btn-secondary btn-sm" disabled style={{ flex: 1.2 }}>
              Closed
            </button>
          ) : isFull ? (
            <button className="btn btn-danger-outline btn-sm" disabled style={{ flex: 1.2 }}>
              Full
            </button>
          ) : (
            <button
              onClick={() => onRegister && onRegister(_id)}
              disabled={registering}
              className="btn btn-primary btn-sm"
              style={{ flex: 1.2 }}
            >
              {registering ? 'Registering...' : 'Register'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
