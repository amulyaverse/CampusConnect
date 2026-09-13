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
          {/* Logo */}
          <Link to="/" className="nav-brand" onClick={closeMobile}>
            <div className="brand-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 3L1 9L12 15L21 10.09V17H23V9M5 13.18V17.18L12 21L19 17.18V13.18L12 17L5 13.18Z" />
              </svg>
            </div>
            <span>CampusConnect</span>
          </Link>

          {/* Desktop Nav Links */}
          <ul className="nav-links">
            <li>
              <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/events" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Events
              </NavLink>
            </li>
            <li>
              <NavLink to="/schedule" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Schedule
              </NavLink>
            </li>
            <li>
              <NavLink to="/about" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                About
              </NavLink>
            </li>
            <li>
              <NavLink to="/contact" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Contact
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
                        My Registrations
                      </NavLink>
                    </li>
                  </>
                )}
              </>
            )}
          </ul>

          {/* Right Actions & Auth */}
          <div className="nav-actions">
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="theme-toggle-btn"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {isDark ? '☀️' : '🌙'}
            </button>

            {/* Desktop Auth State */}
            <div className="nav-auth-desktop" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              {isAuthenticated ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <Link
                    to="/profile"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.4rem 0.8rem',
                      backgroundColor: 'var(--bg-surface-secondary)',
                      borderRadius: 'var(--radius-full)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-main)',
                      fontSize: '0.85rem',
                      fontWeight: 600
                    }}
                  >
                    <span>👤</span>
                    <span>{user?.name?.split(' ')[0]}</span>
                    {user?.role !== 'student' && (
                      <span className="badge badge-seminar" style={{ fontSize: '0.65rem' }}>
                        {user?.role}
                      </span>
                    )}
                  </Link>

                  <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                    Logout
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Link to="/login" className="btn btn-secondary btn-sm">
                    Login
                  </Link>
                  <Link to="/signup" className="btn btn-primary btn-sm">
                    Sign Up
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Hamburger Button */}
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
          <div className="nav-brand" style={{ fontSize: '1.15rem' }}>
            <div className="brand-icon" style={{ width: '30px', height: '30px' }}>
              🎓
            </div>
            <span>CampusConnect</span>
          </div>
          <button
            onClick={closeMobile}
            style={{ background: 'transparent', border: 'none', fontSize: '1.25rem', color: 'var(--text-main)', cursor: 'pointer' }}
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
              📅 Browse Events
            </NavLink>
          </li>
          <li>
            <NavLink to="/schedule" className="mobile-nav-link" onClick={closeMobile}>
              🗓️ Schedule Timeline
            </NavLink>
          </li>
          <li>
            <NavLink to="/about" className="mobile-nav-link" onClick={closeMobile}>
              🏛️ About NSUT Connect
            </NavLink>
          </li>
          <li>
            <NavLink to="/contact" className="mobile-nav-link" onClick={closeMobile}>
              📬 Contact Us
            </NavLink>
          </li>

          {isAuthenticated ? (
            <>
              <div style={{ margin: '0.75rem 0', borderTop: '1px solid var(--border-subtle)' }} />
              {isStaff ? (
                <>
                  <li>
                    <NavLink to="/admin" className="mobile-nav-link" onClick={closeMobile}>
                      📊 Admin Analytics
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/admin/events" className="mobile-nav-link" onClick={closeMobile}>
                      ⚙️ Manage Events
                    </NavLink>
                  </li>
                  <li>
                    <NavLink to="/admin/events/create" className="mobile-nav-link" onClick={closeMobile}>
                      ➕ Create New Event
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
                      🎟️ My Registered Events
                    </NavLink>
                  </li>
                </>
              )}
              <li>
                <NavLink to="/profile" className="mobile-nav-link" onClick={closeMobile}>
                  👤 My Profile ({user?.name})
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
            <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link to="/login" className="btn btn-secondary" onClick={closeMobile} style={{ width: '100%' }}>
                Login
              </Link>
              <Link to="/signup" className="btn btn-primary" onClick={closeMobile} style={{ width: '100%' }}>
                Sign Up
              </Link>
            </div>
          )}
        </ul>
      </div>
    </header>
  );
};
