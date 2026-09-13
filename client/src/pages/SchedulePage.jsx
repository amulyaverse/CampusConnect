import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { eventApi } from '../services/api';
import { useToast } from '../context/ToastContext';

export const SchedulePage = () => {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const { error: toastError } = useToast();

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        setLoading(true);
        const res = await eventApi.getSchedule();
        if (res.success) {
          setSchedule(res.schedule || []);
        }
      } catch (err) {
        toastError(err.message || 'Failed to load schedule timeline.');
      } finally {
        setLoading(false);
      }
    };

    fetchSchedule();
  }, []);

  const getCategoryClass = (cat) => {
    switch (cat?.toLowerCase()) {
      case 'hackathon': return 'badge-hackathon';
      case 'workshop': return 'badge-workshop';
      case 'cultural': return 'badge-cultural';
      case 'sports': return 'badge-sports';
      case 'seminar': return 'badge-seminar';
      case 'competition': return 'badge-competition';
      default: return 'badge-technical';
    }
  };

  return (
    <div className="schedule-page" style={{ padding: '3.5rem 0' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '3rem', maxWidth: '720px' }}>
          <span className="section-tag">Campus Master Calendar</span>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>Events Timeline</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
            Chronological master schedule of hackathons, workshops, guest lectures, and competitions across NSUT.
          </p>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="skeleton" style={{ height: '80px', borderRadius: 'var(--radius-lg)' }} />
            <div className="skeleton" style={{ height: '140px', borderRadius: 'var(--radius-lg)' }} />
            <div className="skeleton" style={{ height: '140px', borderRadius: 'var(--radius-lg)' }} />
          </div>
        ) : schedule.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🗓️</div>
            <h3 className="empty-state-title">No events scheduled yet</h3>
            <p className="empty-state-desc">New events are published regularly by NSUT societies.</p>
          </div>
        ) : (
          <div className="schedule-container">
            {schedule.map((dayGroup) => {
              const dateObj = new Date(dayGroup.date);
              const formattedHeader = dateObj.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              });

              return (
                <div key={dayGroup.dateString} className="schedule-day-group">
                  <div className="schedule-date-header">
                    <span className="date-pill">🗓️ {formattedHeader}</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      {dayGroup.events.length} {dayGroup.events.length === 1 ? 'event' : 'events'}
                    </span>
                  </div>

                  <div className="schedule-timeline">
                    {dayGroup.events.map((evt) => (
                      <div key={evt._id} className="timeline-node">
                        <div className="timeline-card">
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                              <span className={`badge ${getCategoryClass(evt.category)}`}>
                                {evt.category}
                              </span>
                              <span style={{ fontSize: '0.85rem', color: 'var(--brand-primary)', fontWeight: 700 }}>
                                ⏰ {evt.startTime} – {evt.endTime}
                              </span>
                            </div>

                            <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', margin: '0.2rem 0' }}>
                              <Link to={`/events/${evt._id}`}>{evt.title}</Link>
                            </h3>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                              <span>📍 {evt.venue}</span>
                              <span>🏛️ {evt.organizer}</span>
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <Link to={`/events/${evt._id}`} className="btn btn-primary btn-sm">
                              View Event Details →
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
