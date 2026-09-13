import React from 'react';

export const CategoryBarChart = ({ data = [] }) => {
  if (!data || data.length === 0) {
    return <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No category data yet.</p>;
  }

  const maxCount = Math.max(...data.map((d) => d.eventCount || 0), 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem 0' }}>
      {data.map((item) => {
        const percentage = Math.round(((item.eventCount || 0) / maxCount) * 100);
        return (
          <div key={item._id} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
              <strong style={{ color: 'var(--text-main)' }}>{item._id}</strong>
              <span style={{ color: 'var(--text-muted)' }}>
                {item.eventCount} events • {item.totalRegistrations || 0} registrations
              </span>
            </div>
            <div
              style={{
                height: '10px',
                backgroundColor: 'var(--bg-surface-tertiary)',
                borderRadius: 'var(--radius-full)',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${percentage}%`,
                  background: 'var(--brand-gradient)',
                  borderRadius: 'var(--radius-full)',
                  transition: 'width 0.6s ease'
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const FillRateGauge = ({ rate = 0, totalCapacity = 0, totalRegistered = 0 }) => {
  const radius = 60;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (rate / 100) * circumference;

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '2rem', flexWrap: 'wrap', padding: '1rem 0' }}>
      <div style={{ position: 'relative', width: radius * 2, height: radius * 2 }}>
        <svg height={radius * 2} width={radius * 2} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            stroke="var(--bg-surface-tertiary)"
            fill="transparent"
            strokeWidth={stroke}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            stroke="var(--brand-primary)"
            fill="transparent"
            strokeWidth={stroke}
            strokeDasharray={`${circumference} ${circumference}`}
            style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.8s ease' }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', fontFamily: 'var(--font-heading)' }}>
            {rate}%
          </span>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            Fill Rate
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
        <div>
          <span style={{ color: 'var(--text-muted)' }}>Confirmed Seats: </span>
          <strong style={{ color: 'var(--text-main)' }}>{totalRegistered}</strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)' }}>Total Venue Seats: </span>
          <strong style={{ color: 'var(--text-main)' }}>{totalCapacity}</strong>
        </div>
        <div>
          <span style={{ color: 'var(--text-muted)' }}>Status: </span>
          <span className="badge badge-success">High Engagement</span>
        </div>
      </div>
    </div>
  );
};
