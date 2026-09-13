import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderTop: '1px solid var(--border-subtle)',
        padding: '4rem 0 2rem 0',
        marginTop: 'auto'
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '3rem',
            marginBottom: '3rem'
          }}
        >
          {/* Brand & Mission */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                fontFamily: 'var(--font-heading)',
                fontSize: '1.25rem',
                fontWeight: 800,
                color: 'var(--text-main)',
                marginBottom: '1rem'
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--brand-gradient)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontSize: '0.9rem'
                }}
              >
                🎓
              </div>
              <span>CampusConnect</span>
            </div>
            <p style={{ fontSize: '0.9rem', marginBottom: '1.25rem' }}>
              The unified campus event discovery and registration platform for Netaji Subhas University of Technology (NSUT).
            </p>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <span className="badge badge-technical">NSUT Delhi</span>
              <span className="badge badge-success">IIF Innovation</span>
            </div>
          </div>

          {/* Explore Links */}
          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '1.25rem', color: 'var(--text-main)' }}>
              Explore Events
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem' }}>
              <li>
                <Link to="/events?category=Hackathon" style={{ color: 'var(--text-muted)' }}>
                  💻 Hackathons & Coding
                </Link>
              </li>
              <li>
                <Link to="/events?category=Workshop" style={{ color: 'var(--text-muted)' }}>
                  🛠️ AI & Tech Workshops
                </Link>
              </li>
              <li>
                <Link to="/events?category=Cultural" style={{ color: 'var(--text-muted)' }}>
                  🎭 Cultural & Arts
                </Link>
              </li>
              <li>
                <Link to="/events?category=Sports" style={{ color: 'var(--text-muted)' }}>
                  🏆 Sports Championships
                </Link>
              </li>
              <li>
                <Link to="/events?category=Seminar" style={{ color: 'var(--text-muted)' }}>
                  🎤 Alumni Conclaves
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Navigation */}
          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '1.25rem', color: 'var(--text-main)' }}>
              Quick Links
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem' }}>
              <li>
                <Link to="/schedule" style={{ color: 'var(--text-muted)' }}>
                  🗓️ Event Schedule
                </Link>
              </li>
              <li>
                <Link to="/about" style={{ color: 'var(--text-muted)' }}>
                  🏛️ About CampusConnect
                </Link>
              </li>
              <li>
                <Link to="/contact" style={{ color: 'var(--text-muted)' }}>
                  📬 Contact Organizers
                </Link>
              </li>
              <li>
                <Link to="/login" style={{ color: 'var(--text-muted)' }}>
                  🔑 Sign In Portal
                </Link>
              </li>
              <li>
                <Link to="/signup" style={{ color: 'var(--text-muted)' }}>
                  ✨ Student Registration
                </Link>
              </li>
            </ul>
          </div>

          {/* Campus Location */}
          <div>
            <h4 style={{ fontSize: '1rem', marginBottom: '1.25rem', color: 'var(--text-main)' }}>
              Campus Headquarters
            </h4>
            <p style={{ fontSize: '0.875rem', marginBottom: '0.5rem' }}>
              📍 <strong>Netaji Subhas University of Technology</strong>
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              Sector 3, Dwarka, New Delhi, Delhi 110078
            </p>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              ✉️ Email: <strong>events@nsut.ac.in</strong>
            </p>
          </div>
        </div>

        {/* Sub-footer */}
        <div
          style={{
            paddingTop: '2rem',
            borderTop: '1px solid var(--border-subtle)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            fontSize: '0.85rem',
            color: 'var(--text-muted)'
          }}
        >
          <div>
            © {new Date().getFullYear()} CampusConnect. Built with passion for NSUT IIF Tech Team.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Campus Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
