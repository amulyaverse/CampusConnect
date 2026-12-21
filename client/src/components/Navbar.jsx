import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export const Navbar = () => {
  const { user, isAuthenticated, logout, isStaff } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const closeMobile = () => setMobileMenuOpen(false);

  return (
    <header className="navbar-wrapper">
      <div className="container">
        <nav className="navbar">
          {/* Left: Brand & Links */}
          <div className="nav-left">
            <Link to="/" className="nav-brand" onClick={closeMobile}>
              <div className="brand-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 3L1 9L12 15L21 10.09V17H23V9M5 13.18V17.18L12 21L19 17.18V13.18L12 17L5 13.18Z" />
                </svg>
              </div>
              <span>CampusConnect</span>
            </Link>

            <ul className="nav-links">
              <li>
                <NavLink to="/events" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Events
                </NavLink>
              </li>
              <li>
                <NavLink to="/schedule" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Communities
                </NavLink>
              </li>
              <li>
                <NavLink to="/announcements" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Noticeboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  About Us
                </NavLink>
              </li>
              <li>
                <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  Resources
                </NavLink>
              </li>

              {isAuthenticated && (
                <>
                  {isStaff ? (
                    <li>
                      <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                        Admin Portal
                      </NavLink>
                    </li>
                  ) : (
                    <>
                      <li>
                        <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                          Dashboard
                        </NavLink>
                      </li>
                      <li>
                        <NavLink to="/my-registrations" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                          My Passes
                        </NavLink>
                      </li>
                    </>
                  )}
                </>
              )}
            </ul>
          </div>

          {/* Right: Search, Theme, Auth */}
          <div className="nav-right">
            <button
              onClick={() => navigate('/events')}
              className="nav-search-btn"
              title="Search Events"
              aria-label="Search"
            >
              🔍
            </button>

            <button
              onClick={toggleTheme}
              className="theme-toggle-btn"
              title={isDark ? 'Switch to Light' : 'Switch to Dark'}
              aria-label="Toggle Theme"
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontSize: '1rem',
                padding: '0.35rem'
              }}
            >
              {isDark ? '☀️' : '🌙'}
            </button>

            {isAuthenticated ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Link
                  to="/profile"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    padding: '0.35rem 0.75rem',
                    backgroundColor: 'var(--bg-surface-secondary)',
                    borderRadius: 'var(--radius-full)',
                    color: 'var(--text-main)',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    textDecoration: 'none'
                  }}
                >
                  <span>👤</span>
                  <span>{user?.name?.split(' ')[0]}</span>
                </Link>
                <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                  Logout
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Link to="/login" className="nav-login-link">
                  Log in
                </Link>
                <Link to="/signup" className="btn-join-pill">
                  Join for Free →
                </Link>
              </div>
            )}

            {/* Mobile Menu Trigger */}
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              ☰
            </button>
          </div>
        </nav>
      </div>

      {/* Mobile Nav Overlay & Drawer */}
      <div
        className={`mobile-nav-overlay ${mobileMenuOpen ? 'open' : ''}`}
        onClick={closeMobile}
      />

      <div className={`mobile-nav-drawer ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-nav-header">
          <div className="nav-brand">
            <div className="brand-icon" style={{ width: '28px', height: '28px' }}>
              🎓
            </div>
            <span>CampusConnect</span>
          </div>
          <button
            onClick={closeMobile}
            style={{ background: 'transparent', border: 'none', fontSize: '1.25rem', color: 'var(--text-muted)', cursor: 'pointer' }}
          >
            ✕
          </button>
        </div>

        <ul className="mobile-nav-links">
          <li>
            <NavLink to="/" className="mobile-nav-link" onClick={closeMobile} end>
              🏠 Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/events" className="mobile-nav-link" onClick={closeMobile}>
              📅 Events
            </NavLink>
          </li>
          <li>
            <NavLink to="/schedule" className="mobile-nav-link" onClick={closeMobile}>
              👥 Communities
            </NavLink>
          </li>
          <li>
            <NavLink to="/announcements" className="mobile-nav-link" onClick={closeMobile}>
              📢 Noticeboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/about" className="mobile-nav-link" onClick={closeMobile}>
              🏛️ About Us
            </NavLink>
          </li>
          <li>
            <NavLink to="/contact" className="mobile-nav-link" onClick={closeMobile}>
              📬 Resources
            </NavLink>
          </li>

          {isAuthenticated ? (
            <>
              <div style={{ margin: '0.75rem 0', borderTop: '1px solid var(--border-subtle)' }} />
              {isStaff ? (
                <>
                  <li>
                    <NavLink to="/admin" className="mobile-nav-link" onClick={closeMobile}>
                      📊 Admin Portal
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/admin/events" className="mobile-nav-link" onClick={closeMobile}>
                      ⚙️ Manage Events
                    </NavLink>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <NavLink to="/dashboard" className="mobile-nav-link" onClick={closeMobile}>
                      📊 Student Dashboard
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/my-registrations" className="mobile-nav-link" onClick={closeMobile}>
                      🎟️ My Registered Passes
                    </NavLink>
                  </li>
                </>
              )}
              <li>
                <NavLink to="/profile" className="mobile-nav-link" onClick={closeMobile}>
                  👤 Profile ({user?.name})
                </NavLink>
              </li>
              <li style={{ marginTop: '1rem' }}>
                <button
                  onClick={handleLogout}
                  className="btn btn-danger-outline"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  Logout
                </button>
              </li>
            </>
          ) : (
            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <Link to="/login" className="btn btn-secondary" onClick={closeMobile} style={{ width: '100%' }}>
                Log in
              </Link>
              <Link to="/signup" className="btn btn-primary" onClick={closeMobile} style={{ width: '100%' }}>
                Join for Free →
              </Link>
            </div>
          )}
        </ul>
      </div>
    </header>
  );
};
