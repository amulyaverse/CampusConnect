import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CategoryBarChart, FillRateGauge } from '../components/AnalyticsCharts';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const { error: toastError } = useToast();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await adminApi.getAnalytics();
        if (res.success) {
          setAnalytics(res.analytics);
        }
      } catch (err) {
        toastError(err.message || 'Failed to load admin analytics.');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem' }}>
        <div className="skeleton" style={{ height: '60px', width: '40%', marginBottom: '2rem' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
          <div className="skeleton" style={{ height: '120px' }} />
          <div className="skeleton" style={{ height: '120px' }} />
          <div className="skeleton" style={{ height: '120px' }} />
          <div className="skeleton" style={{ height: '120px' }} />
        </div>
      </div>
    );
  }

  const {
    totalEvents = 0,
    upcomingEvents = 0,
    totalRegistrations = 0,
    totalStudents = 0,
    totalCapacity = 0,
    overallFillRate = 0,
    categoryStats = [],
    topEvents = [],
    recentRegistrations = []
  } = analytics || {};

  return (
    <div className="admin-dashboard" style={{ padding: '3.5rem 0' }}>
      <div className="container">
        {/* Header & Quick Action */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1.5rem',
            marginBottom: '3rem'
          }}
        >
          <div>
            <span className="section-tag">Campus Administration</span>
            <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Management & Analytics</h1>
            <p style={{ color: 'var(--text-muted)' }}>
              Real-time platform metrics, capacity tracking, and event management.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/admin/events" className="btn btn-secondary">
              ⚙️ Manage All Events
            </Link>
            <Link to="/admin/events/create" className="btn btn-primary">
              ➕ Create New Event
            </Link>
          </div>
        </div>

        {/* 4 Key Metrics Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.5rem',
            marginBottom: '3rem'
          }}
        >
          <div className="card" style={{ padding: '1.75rem', borderLeft: '4px solid var(--brand-primary)' }}>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 700 }}>
              Total Campus Events
            </span>
            <h3 style={{ fontSize: '2.25rem', color: 'var(--text-main)', margin: '0.35rem 0' }}>
              {totalEvents}
            </h3>
            <span style={{ color: 'var(--brand-primary)', fontSize: '0.85rem', fontWeight: 600 }}>
              {upcomingEvents} currently upcoming
            </span>
          </div>

          <div className="card" style={{ padding: '1.75rem', borderLeft: '4px solid var(--accent-emerald)' }}>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 700 }}>
              Total Registrations
            </span>
            <h3 style={{ fontSize: '2.25rem', color: 'var(--accent-emerald)', margin: '0.35rem 0' }}>
              {totalRegistrations}
            </h3>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Confirmed student seats</span>
          </div>

          <div className="card" style={{ padding: '1.75rem', borderLeft: '4px solid var(--accent-purple)' }}>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 700 }}>
              Registered Students
            </span>
            <h3 style={{ fontSize: '2.25rem', color: 'var(--accent-purple)', margin: '0.35rem 0' }}>
              {totalStudents}
            </h3>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Verified user profiles</span>
          </div>

          <div className="card" style={{ padding: '1.75rem', borderLeft: '4px solid var(--accent-amber)' }}>
            <span style={{ color: 'var(--text-subtle)', fontSize: '0.8rem', textTransform: 'uppercase', fontWeight: 700 }}>
              Overall Fill Rate
            </span>
            <h3 style={{ fontSize: '2.25rem', color: 'var(--accent-amber)', margin: '0.35rem 0' }}>
              {overallFillRate}%
            </h3>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Across all venues</span>
          </div>
        </div>

        {/* Analytics Charts Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.2fr 1fr',
            gap: '2rem',
            marginBottom: '3rem'
          }}
        >
          {/* Category Distribution Chart */}
          <div className="card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Event Category Distribution</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Number of events and registrations grouped by category.
            </p>
            <CategoryBarChart data={categoryStats} />
          </div>

          {/* Fill Rate & Capacity Gauge */}
          <div className="card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Capacity & Seat Utilization</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Aggregate seat booking ratio across all active auditoriums.
            </p>
            <FillRateGauge
              rate={overallFillRate}
              totalCapacity={totalCapacity}
              totalRegistered={totalRegistrations}
            />
          </div>
        </div>

        {/* Bottom 2-Column: Top Events & Recent Registrations */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '2rem'
          }}
        >
          {/* Most Popular Events */}
          <div className="card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.25rem' }}>🔥 Most Popular Events</h3>
              <Link to="/admin/events" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                View All
              </Link>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {topEvents.map((evt, idx) => (
                <div
                  key={evt._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: '0.75rem',
                    borderBottom: idx < topEvents.length - 1 ? '1px solid var(--border-subtle)' : 'none'
                  }}
                >
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.95rem', color: 'var(--text-main)' }}>
                      <Link to={`/admin/events/${evt._id}/participants`}>{evt.title}</Link>
                    </strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {evt.category} • {evt.venue}
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong style={{ color: 'var(--brand-primary)', fontSize: '1rem' }}>
                      {evt.registeredCount}/{evt.capacity}
                    </strong>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      registered
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Registrations Activity Stream */}
          <div className="card" style={{ padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>⚡ Recent Activity Feed</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {recentRegistrations.slice(0, 6).map((reg) => (
                <div
                  key={reg._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.85rem',
                    padding: '0.6rem 0.8rem',
                    backgroundColor: 'var(--bg-surface-secondary)',
                    borderRadius: 'var(--radius-md)'
                  }}
                >
                  <div>
                    <strong style={{ color: 'var(--text-main)' }}>{reg.user?.name || 'Student'}</strong>
                    <span style={{ color: 'var(--text-muted)' }}> registered for </span>
                    <strong style={{ color: 'var(--brand-primary)' }}>{reg.event?.title || 'Event'}</strong>
                  </div>
                  <span style={{ color: 'var(--text-subtle)', fontSize: '0.75rem' }}>
                    {new Date(reg.registeredAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
