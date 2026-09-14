import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage = () => {
  return (
    <div style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
      <div className="container" style={{ maxWidth: '600px' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <img
            src="/assets/anime-avatar-boy-curly.jpg"
            alt="Not found"
            style={{
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '4px solid var(--brand-primary)',
              boxShadow: 'var(--shadow-md)',
              margin: '0 auto'
            }}
          />
        </div>
        <div style={{ fontSize: '3.5rem', fontWeight: 900, color: 'var(--brand-primary)', lineHeight: 1, marginBottom: '0.5rem' }}>404</div>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.75rem', fontWeight: 800 }}>Page Lost In Campus!</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '1.05rem', lineHeight: 1.6 }}>
          The page you are looking for might have moved, or you might have taken a wrong turn in the quad.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary btn-lg">
            Return to Homepage 🏠
          </Link>
          <Link to="/events" className="btn btn-secondary btn-lg">
            Browse All Events 🎪
          </Link>
        </div>
      </div>
    </div>
  );
};
