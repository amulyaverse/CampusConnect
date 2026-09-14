import React from 'react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="footer-navy">
      <div className="container">
        {/* Top Row: Brand, Nav Links, Social Icons */}
        <div className="footer-top-row">
          <div className="footer-brand">
            <div
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '6px',
                backgroundColor: 'var(--brand-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                fontSize: '0.9rem'
              }}
            >
              🎓
            </div>
            <span>CampusConnect</span>
          </div>

          <ul className="footer-nav-links">
            <li>
              <Link to="/events">Events</Link>
            </li>
            <li>
              <Link to="/schedule">Communities</Link>
            </li>
            <li>
              <Link to="/about">About Us</Link>
            </li>
            <li>
              <Link to="/contact">Resources</Link>
            </li>
            <li>
              <Link to="/contact">Contact</Link>
            </li>
          </ul>

          <div className="footer-social-icons">
            <a href="#instagram" className="footer-social-icon" aria-label="Instagram" title="Instagram">
              📸
            </a>
            <a href="#linkedin" className="footer-social-icon" aria-label="LinkedIn" title="LinkedIn">
              💼
            </a>
            <a href="#twitter" className="footer-social-icon" aria-label="Twitter / X" title="X">
              ✖️
            </a>
            <a href="#youtube" className="footer-social-icon" aria-label="YouTube" title="YouTube">
              ▶️
            </a>
          </div>
        </div>

        {/* Bottom Row: Tagline & Copyright */}
        <div className="footer-bottom-row">
          <div>Built by students, for students.</div>
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap' }}>
            <span>© {new Date().getFullYear()} CampusConnect. All rights reserved.</span>
            <Link to="/about" style={{ color: 'inherit' }}>Privacy Policy</Link>
            <Link to="/about" style={{ color: 'inherit' }}>Terms of Service</Link>
            <Link to="/about" style={{ color: 'inherit' }}>Community Guidelines</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
