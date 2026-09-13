import React from 'react';

// Generates a deterministic SVG QR Code matrix for any input string
const generateQRMatrix = (text) => {
  const size = 21; // Standard 21x21 QR Version 1 grid
  const matrix = Array(size).fill(0).map(() => Array(size).fill(false));

  // Finder pattern helper (top-left, top-right, bottom-left)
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
          } else {
            matrix[row][col] = false;
          }
        }
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Simple hash for data dots
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      // Don't overwrite finders
      const isTL = r <= 7 && c <= 7;
      const isTR = r <= 7 && c >= size - 8;
      const isBL = r >= size - 8 && c <= 7;
      if (!isTL && !isTR && !isBL) {
        const bit = Math.abs(Math.sin(hash + r * 13 + c * 37)) > 0.48;
        matrix[r][c] = bit;
      }
    }
  }

  return matrix;
};

export const QRCodeTicket = ({ ticketId, eventTitle, eventDate, venue, studentName, studentId, checkedIn }) => {
  const matrix = generateQRMatrix(ticketId || 'CAMPUSCONNECT-TICKET');
  const cellSize = 7;
  const svgSize = matrix.length * cellSize;

  const formattedDate = eventDate
    ? new Date(eventDate).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : '';

  return (
    <div className="ticket-card">
      <div className="ticket-brand">
        🎓 CampusConnect — Official Entry Pass
      </div>

      <div style={{ marginBottom: '1.25rem' }}>
        <h3 style={{ fontSize: '1.25rem', color: 'var(--text-main)', marginBottom: '0.35rem' }}>
          {eventTitle}
        </h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          📍 {venue} • 🗓️ {formattedDate}
        </p>
      </div>

      <div className="ticket-qr-box">
        <svg
          width={svgSize + 16}
          height={svgSize + 16}
          viewBox={`0 0 ${svgSize + 16} ${svgSize + 16}`}
          style={{ display: 'block' }}
        >
          <rect width="100%" height="100%" fill="#ffffff" />
          <g transform="translate(8, 8)">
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

      <div className="ticket-code">{ticketId}</div>

      <div
        style={{
          marginTop: '1.5rem',
          paddingTop: '1rem',
          borderTop: '1px dashed var(--border-medium)',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '0.75rem',
          textAlign: 'left',
          fontSize: '0.85rem'
        }}
      >
        <div>
          <span style={{ color: 'var(--text-subtle)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>
            Attendee Name
          </span>
          <strong style={{ color: 'var(--text-main)' }}>{studentName || 'Student'}</strong>
        </div>

        <div>
          <span style={{ color: 'var(--text-subtle)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>
            Student Roll ID
          </span>
          <strong style={{ color: 'var(--text-main)' }}>{studentId || 'NSUT Registered'}</strong>
        </div>

        <div>
          <span style={{ color: 'var(--text-subtle)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>
            Pass Status
          </span>
          <span className="badge badge-success">Confirmed</span>
        </div>

        <div>
          <span style={{ color: 'var(--text-subtle)', display: 'block', fontSize: '0.75rem', textTransform: 'uppercase' }}>
            Venue Check-in
          </span>
          <span className={`badge ${checkedIn ? 'badge-success' : 'badge-neutral'}`}>
            {checkedIn ? '✓ Checked In' : 'Pending Entry'}
          </span>
        </div>
      </div>
    </div>
  );
};
