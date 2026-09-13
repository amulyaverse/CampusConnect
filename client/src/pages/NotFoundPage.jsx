import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage = () => {
  return (
    <div style={{ padding: '6rem 1.5rem', textAlign: 'center' }}>
      <div className="container" style={{ maxWidth: '600px' }}>
        <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>404</div>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>Page Not Found</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '1.05rem' }}>
          The page you are looking for might have been moved, renamed, or does not exist.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
          <Link to="/" className="btn btn-primary">
            Return to Homepage 🏠
          </Link>
          <Link to="/events" className="btn btn-secondary">
            Browse Events Directory
          </Link>
        </div>
      </div>
    </div>
  );
};
