import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { registrationApi, eventApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const QRPassPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { success, error: toastError } = useToast();

  const [registration, setRegistration] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPass = async () => {
      try {
        setLoading(true);
        // Find registration by event ID or registration ID
        const res = await registrationApi.getMyRegistrations();
        if (res.success && res.registrations) {
          const found = res.registrations.find(
            (r) => r._id === id || r.event?._id === id || r.ticketId === id
          );
          if (found) {
            setRegistration(found);
          } else {
            // Fallback: load event directly
            const evtRes = await eventApi.getById(id);
            if (evtRes.success && evtRes.event) {
              setRegistration({
                ticketId: `CC-${id.slice(-6).toUpperCase()}`,
                event: evtRes.event,
                checkedIn: false
              });
            }
          }
        }
      } catch (err) {
        toastError(err.message || 'Failed to load pass details.');
      } finally {
        setLoading(false);
      }
    };

    fetchPass();
  }, [id]);

  const handleDownload = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
        <div className="skeleton" style={{ height: '380px', borderRadius: 'var(--radius-xl)' }} />
      </div>
    );
  }

  const evt = registration?.event || {};
  const ticketId = registration?.ticketId || 'CC-PASS';
  const eventDate = evt.date ? new Date(evt.date) : new Date();

  // Deterministic 21x21 QR SVG generator
  const size = 21;
  const matrix = Array(size).fill(0).map(() => Array(size).fill(false));
  const drawFinder = (r, c) => {
    for (let i = -1; i <= 7; i++) {
      for (let j = -1; j <= 7; j++) {
        const row = r + i;
        const col = c + j;
        if (row >= 0 && row < size && col >= 0 && col < size) {
          if (
            (i >= 0 && i <= 6 && (j === 0 || j === 6)) ||
            (j >= 0 && j <= 6 && (i === 0 || i === 6)) ||
            (i >= 2 && i <= 4 && j >= 2 && j <= 4)
          ) {
            matrix[row][col] = true;
          }
        }
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 0;
  for (let i = 0; i < ticketId.length; i++) {
    hash = (hash << 5) - hash + ticketId.charCodeAt(i);
    hash |= 0;
  }
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const isTL = r <= 7 && c <= 7;
      const isTR = r <= 7 && c >= size - 8;
      const isBL = r >= size - 8 && c <= 7;
      if (!isTL && !isTR && !isBL) {
        matrix[r][c] = Math.abs(Math.sin(hash + r * 13 + c * 37)) > 0.48;
      }
    }
  }

  const cellSize = 6;
  const svgSize = size * cellSize;

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem 6rem 1.5rem', maxWidth: '1000px' }}>
      {/* Top Header */}
      <div style={{ marginBottom: '2.5rem' }}>
        <Link to="/my-registrations" style={{ color: 'var(--text-muted)', fontSize: '0.88rem', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.75rem' }}>
          ← Back to My Registrations
        </Link>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '0.35rem', letterSpacing: '-0.03em' }}>
          Your Event Pass
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
          Show this QR code at the event entrance for verified entry.
        </p>
      </div>

      {/* 3-Section Pass Card (Screen #6 Specification) */}
      <div className="qr-pass-page-layout">
        {/* Left Side: Event Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <img
            src={evt.bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=400&q=80'}
            alt={evt.title || 'Event'}
            style={{ width: '100%', height: '140px', objectFit: 'cover', borderRadius: 'var(--radius-lg)' }}
          />
          <div>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem', color: 'var(--text-main)' }}>
              {evt.title || 'Tech Talk: The Future of AI'}
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              by {evt.organizer || 'Coding Club'}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              <span>📅 {eventDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              <span>⏰ {evt.startTime || '5:00 PM'} – {evt.endTime || '7:00 PM'}</span>
              <span>📍 {evt.venue || 'LT-3, Main Campus'}</span>
            </div>

            <div style={{ marginTop: '1rem' }}>
              <span className="badge badge-success">✓ Registered</span>
            </div>
          </div>
        </div>

        {/* Middle: Large QR Code & Attendee Info */}
        <div
          style={{
            backgroundColor: 'var(--bg-app)',
            border: '1.5px dashed var(--border-medium)',
            borderRadius: 'var(--radius-lg)',
            padding: '2rem 1.5rem',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1rem'
          }}
        >
          {/* QR Box */}
          <div
            style={{
              padding: '0.75rem',
              backgroundColor: '#ffffff',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <svg width={svgSize + 12} height={svgSize + 12} viewBox={`0 0 ${svgSize + 12} ${svgSize + 12}`}>
              <rect width="100%" height="100%" fill="#ffffff" />
              <g transform="translate(6, 6)">
                {matrix.map((row, r) =>
                  row.map((filled, c) =>
                    filled ? (
                      <rect
                        key={`${r}-${c}`}
                        x={c * cellSize}
                        y={r * cellSize}
                        width={cellSize}
                        height={cellSize}
                        fill="#0f172a"
                      />
                    ) : null
                  )
                )}
              </g>
            </svg>
          </div>

          <div>
            <h4 style={{ fontSize: '1.1rem', color: 'var(--text-main)', marginBottom: '0.15rem' }}>
              {user?.name || 'Aditi Sharma'}
            </h4>
            <div style={{ fontSize: '0.82rem', fontFamily: 'monospace', color: 'var(--brand-primary)', fontWeight: 700 }}>
              {user?.studentId || ticketId}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Student Pass
            </div>
          </div>

          <button onClick={handleDownload} className="btn btn-primary btn-sm" style={{ width: '100%' }}>
            ⬇ Download Pass
          </button>
        </div>

        {/* Right Side: 3D Student with Phone & Speech Bubble */}
        <div style={{ textAlign: 'center', position: 'relative' }}>
          <div
            style={{
              position: 'absolute',
              top: '-15px',
              right: '20px',
              backgroundColor: '#ffffff',
              padding: '0.35rem 0.85rem',
              borderRadius: 'var(--radius-full)',
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid var(--border-subtle)'
            }}
          >
            <span className="doodle-text" style={{ color: '#059669', fontSize: '1.15rem' }}>
              See You There! ♡
            </span>
          </div>

          <img
            src="/assets/anime-avatar-girl-pink-glasses.jpg"
            alt="Student with pass"
            style={{
              width: '180px',
              height: '180px',
              objectFit: 'cover',
              borderRadius: 'var(--radius-xl)',
              margin: '0 auto',
              boxShadow: 'var(--shadow-md)'
            }}
          />
        </div>
      </div>
    </div>
  );
};
