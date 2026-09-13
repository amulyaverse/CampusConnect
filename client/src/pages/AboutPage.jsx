import React from 'react';
import { Link } from 'react-router-dom';

export const AboutPage = () => {
  return (
    <div className="about-page" style={{ padding: '3.5rem 0' }}>
      <div className="container">
        {/* Header */}
        <div style={{ maxWidth: '800px', marginBottom: '3.5rem' }}>
          <span className="section-tag">About CampusConnect</span>
          <h1 style={{ fontSize: '2.75rem', marginBottom: '1rem', lineHeight: 1.2 }}>
            Empowering Campus Life Through Seamless Event Discovery & Management
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.15rem', lineHeight: 1.7 }}>
            CampusConnect is the modern full-stack event platform built specifically for the Netaji Subhas University of Technology (NSUT) ecosystem, eliminating fragmented WhatsApp posters and manual Google Forms.
          </p>
        </div>

        {/* Story / Mission Section */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '2.5rem',
            marginBottom: '4rem'
          }}
        >
          <div className="card" style={{ padding: '2.5rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                marginBottom: '1.25rem'
              }}
            >
              🎯
            </div>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '0.75rem' }}>Our Mission</h3>
            <p style={{ lineHeight: 1.7, color: 'var(--text-muted)' }}>
              To provide every student with instantaneous access to hackathons, coding contests, sports leagues, and cultural festivals while offering student societies enterprise-grade event publishing and capacity governance.
            </p>
          </div>

          <div className="card" style={{ padding: '2.5rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(124, 58, 237, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                marginBottom: '1.25rem'
              }}
            >
              💡
            </div>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '0.75rem' }}>Why It Exists</h3>
            <p style={{ lineHeight: 1.7, color: 'var(--text-muted)' }}>
              College events frequently suffer from registration duplicates, lost tickets, unverified capacity overbooking, and scattered communication. CampusConnect centralizes the entire student event lifecycle with atomic concurrency safety.
            </p>
          </div>
        </div>

        {/* Value Propositions for Students vs Organizers */}
        <div style={{ marginBottom: '4rem' }}>
          <div className="section-header">
            <span className="section-tag">Value Proposition</span>
            <h2 className="section-title">Built For Every Member of Campus</h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '2rem'
            }}
          >
            {/* Student Card */}
            <div className="card" style={{ padding: '2rem', borderTop: '4px solid var(--brand-primary)' }}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '1rem', color: 'var(--brand-primary)' }}>
                🎓 For Students
              </h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.95rem' }}>
                <li style={{ display: 'flex', gap: '0.5rem' }}>
                  <span>✓</span>
                  <span><strong>1-Click Registration:</strong> Reserve spots in seconds with zero paperwork.</span>
                </li>
                <li style={{ display: 'flex', gap: '0.5rem' }}>
                  <span>✓</span>
                  <span><strong>Digital QR Tickets:</strong> Offline-ready vector passes for swift venue entry.</span>
                </li>
                <li style={{ display: 'flex', gap: '0.5rem' }}>
                  <span>✓</span>
                  <span><strong>Personalized Dashboard:</strong> Track past achievements and upcoming schedules.</span>
                </li>
                <li style={{ display: 'flex', gap: '0.5rem' }}>
                  <span>✓</span>
                  <span><strong>Zero Spam:</strong> Direct verified society notices and deadline reminders.</span>
                </li>
              </ul>
            </div>

            {/* Organizer Card */}
            <div className="card" style={{ padding: '2rem', borderTop: '4px solid var(--accent-purple)' }}>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '1rem', color: 'var(--accent-purple)' }}>
                🏛️ For Societies & Organizers
              </h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.95rem' }}>
                <li style={{ display: 'flex', gap: '0.5rem' }}>
                  <span>✓</span>
                  <span><strong>Capacity Control:</strong> Hard atomic limits prevent auditorium overcrowding.</span>
                </li>
                <li style={{ display: 'flex', gap: '0.5rem' }}>
                  <span>✓</span>
                  <span><strong>Roster Management:</strong> Search, inspect, and check-in attendees at the gate.</span>
                </li>
                <li style={{ display: 'flex', gap: '0.5rem' }}>
                  <span>✓</span>
                  <span><strong>Real-time Analytics:</strong> Interactive gauges and category velocity charts.</span>
                </li>
                <li style={{ display: 'flex', gap: '0.5rem' }}>
                  <span>✓</span>
                  <span><strong>Safe Editing:</strong> Enforces rules against lowering capacity below confirmed counts.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Technical Architecture Highlights */}
        <div className="card" style={{ padding: '2.5rem', backgroundColor: 'var(--bg-surface)' }}>
          <h3 style={{ fontSize: '1.35rem', marginBottom: '1rem' }}>Technical Architecture Highlights</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: 1.7 }}>
            CampusConnect is engineered from the ground up without relying on external template packs or UI frameworks.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1.5rem',
              fontSize: '0.9rem'
            }}
          >
            <div>
              <strong style={{ display: 'block', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                Frontend
              </strong>
              <span style={{ color: 'var(--text-muted)' }}>
                React 18 + Vite with custom responsive CSS tokens, Light/Dark theme persistence, and accessible modals.
              </span>
            </div>
            <div>
              <strong style={{ display: 'block', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                Backend
              </strong>
              <span style={{ color: 'var(--text-muted)' }}>
                Node.js & Express REST API with modular controllers, centralized error handling, and CORS security.
              </span>
            </div>
            <div>
              <strong style={{ display: 'block', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                Database
              </strong>
              <span style={{ color: 'var(--text-muted)' }}>
                MongoDB & Mongoose with unique compound indexes and atomic conditional increment operators.
              </span>
            </div>
            <div>
              <strong style={{ display: 'block', color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                Security
              </strong>
              <span style={{ color: 'var(--text-muted)' }}>
                Custom JWT authentication with bcrypt password hashing and strict role-based access middleware.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
