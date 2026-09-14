import React from 'react';
import { Link } from 'react-router-dom';

export const AboutPage = () => {
  return (
    <div className="about-page" style={{ padding: '3rem 0 6rem 0' }}>
      <div className="container" style={{ maxWidth: '960px' }}>
        {/* =========================================================
            Header & Narrative (Screen #9 Specification)
        ========================================================= */}
        <div style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 3rem auto' }}>
          <span className="section-tag">MORE THAN EVENTS</span>
          <h1 style={{ fontSize: '3rem', marginBottom: '0.4rem', letterSpacing: '-0.035em' }}>
            CampusConnect
          </h1>
          <h2 style={{ fontSize: '1.5rem', color: 'var(--brand-primary)', marginBottom: '1.25rem', fontWeight: 700 }}>
            Students. Ideas. Opportunities.
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', lineHeight: 1.7 }}>
            CampusConnect is a student-built platform to bring together everyone on campus through events, communities, and meaningful experiences. We believe in a more connected, vibrant, and inclusive campus life.
          </p>
        </div>

        {/* =========================================================
            Visual Hero Graphic with Doodle (Screen #9 Specification)
        ========================================================= */}
        <div
          style={{
            position: 'relative',
            borderRadius: 'var(--radius-xl)',
            overflow: 'visible',
            marginBottom: '4rem'
          }}
        >
          <img
            src="/assets/anime-students-group.jpg"
            alt="CampusConnect Student Community"
            style={{ width: '100%', maxHeight: '380px', objectFit: 'cover', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)' }}
          />

          <div
            style={{
              position: 'absolute',
              bottom: '-16px',
              right: '24px',
              backgroundColor: '#ffffff',
              padding: '0.45rem 1rem',
              borderRadius: 'var(--radius-full)',
              boxShadow: 'var(--shadow-md)',
              border: '1px solid var(--border-subtle)'
            }}
          >
            <span className="doodle-text" style={{ color: '#059669', fontSize: '1.25rem' }}>
              Built by Students For Students ♡
            </span>
          </div>
        </div>

        {/* =========================================================
            3 Pillar / Value Cards (Screen #9 Specification)
        ========================================================= */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1.5rem',
            marginBottom: '4rem'
          }}
        >
          {/* Mission */}
          <div className="card" style={{ padding: '2rem', borderTop: '4px solid var(--brand-primary)' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: '#ecfdf5',
                color: '#10b981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.35rem',
                marginBottom: '1rem'
              }}
            >
              🎯
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>
              Our Mission
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
              Empower students through opportunities, seamless discovery, and centralized society coordination.
            </p>
          </div>

          {/* Vision */}
          <div className="card" style={{ padding: '2rem', borderTop: '4px solid #3b82f6' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: '#eff6ff',
                color: '#3b82f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.35rem',
                marginBottom: '1rem'
              }}
            >
              💡
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>
              Our Vision
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
              A more connected campus for everyone where curiosity meets community and shared growth.
            </p>
          </div>

          {/* Values */}
          <div className="card" style={{ padding: '2rem', borderTop: '4px solid #f97316' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: '#fff7ed',
                color: '#f97316',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.35rem',
                marginBottom: '1rem'
              }}
            >
              🤝
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>
              Our Values
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.6 }}>
              Community, inclusivity, transparency, innovation, and unwavering passion for student life.
            </p>
          </div>
        </div>

        {/* CTA */}
        <div style={{ textAlign: 'center' }}>
          <Link to="/events" className="btn btn-primary btn-lg">
            Explore Campus Events →
          </Link>
        </div>
      </div>
    </div>
  );
};
