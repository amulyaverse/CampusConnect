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
    userTicketId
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

  const getCategoryClass = (cat) => {
    switch (cat?.toLowerCase()) {
      case 'hackathon': return 'badge-hackathon';
      case 'workshop':  return 'badge-workshop';
      case 'cultural':  return 'badge-cultural';
      case 'sports':    return 'badge-sports';
      case 'seminar':   return 'badge-seminar';
      case 'competition': return 'badge-competition';
      case 'career':    return 'badge-career';
      case 'social':    return 'badge-social';
      default:          return 'badge-technical';
    }
  };

  return (
    <div className="event-card">
      {/* Banner Image with Date Badge Overlay */}
      <div className="event-card-banner">
        <Link to={`/events/${_id}`} style={{ display: 'block', height: '100%' }}>
          <img
            src={bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80'}
            alt={title}
            loading="lazy"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80';
            }}
          />
        </Link>

        {/* Floating Date Badge (Top Left as in Reference) */}
        <div className="event-date-badge">
          <span className="event-date-month">{monthStr}</span>
          <span className="event-date-day">{dayStr}</span>
        </div>
      </div>

      {/* Card Body */}
      <div className="event-card-body">
        <h3 className="event-card-title" title={title}>
          <Link to={`/events/${_id}`}>{title}</Link>
        </h3>

        <div className="event-card-organizer">
          by {organizer || 'Campus Society'}
        </div>

        {/* Venue and Time Meta */}
        <div className="event-card-meta-row">
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            📍 {venue}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            ⏰ {startTime}
          </span>
        </div>

        {/* Category & Status Pills */}
        <div className="event-card-pills-row">
          <span className={`badge ${getCategoryClass(category)}`}>
            {category}
          </span>

          {isUserRegistered ? (
            <span className="badge badge-success">✓ Registered</span>
          ) : isFull ? (
            <span className="badge badge-danger">Full</span>
          ) : seatsRemaining <= 20 ? (
            <span className="badge badge-warning">Limited Seats</span>
          ) : (
            <span className="badge badge-success">Open to All</span>
          )}
        </div>

        {/* Action Button */}
        <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.45rem' }}>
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
            <button className="btn btn-secondary btn-sm" disabled style={{ flex: 1 }}>
              Ended
            </button>
          ) : isDeadlinePassed ? (
            <button className="btn btn-secondary btn-sm" disabled style={{ flex: 1 }}>
              Closed
            </button>
          ) : isFull ? (
            <button className="btn btn-danger-outline btn-sm" disabled style={{ flex: 1 }}>
              Full
            </button>
          ) : (
            <button
              onClick={() => onRegister && onRegister(_id)}
              disabled={registering}
              className="btn btn-primary btn-sm"
              style={{ flex: 1.2 }}
            >
              {registering ? '...' : 'Register'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
