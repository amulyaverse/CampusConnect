import React from 'react';

export const SkeletonCard = () => {
  return (
    <div className="card" style={{ height: '360px', display: 'flex', flexDirection: 'column' }}>
      <div className="skeleton" style={{ height: '180px', width: '100%' }}></div>
      <div style={{ padding: '1.25rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div className="skeleton" style={{ height: '16px', width: '40%' }}></div>
        <div className="skeleton" style={{ height: '22px', width: '90%' }}></div>
        <div className="skeleton" style={{ height: '14px', width: '70%' }}></div>
        <div className="skeleton" style={{ height: '36px', width: '100%', marginTop: 'auto' }}></div>
      </div>
    </div>
  );
};

export const SkeletonRow = () => {
  return (
    <tr>
      <td colSpan={6} style={{ padding: '1rem' }}>
        <div className="skeleton" style={{ height: '28px', width: '100%', borderRadius: '4px' }}></div>
      </td>
    </tr>
  );
};
