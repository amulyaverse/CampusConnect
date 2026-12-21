import React, { useState } from 'react';
import { uploadApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Modal } from './Modal';

const formatBytes = (bytes) => {
  if (!bytes || bytes <= 0) return '';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
};

const getFileIcon = (mimeType = '') => {
  if (mimeType.includes('pdf')) return '📄';
  if (mimeType.startsWith('image/')) return '🖼️';
  if (mimeType.includes('presentation')) return '📊';
  if (mimeType.includes('word')) return '📝';
  return '📎';
};

export const ResourceList = ({
  resources = [],
  canDelete = false,
  onDeleted = null,
  emptyMessage = 'No resources attached yet.'
}) => {
  const { success, error: toastError } = useToast();
  const [busyId, setBusyId] = useState(null);
  const [preview, setPreview] = useState(null); // { url, name, mimeType }

  const handleOpen = async (asset, asDownload = false) => {
    try {
      setBusyId(asset._id);
      const res = await uploadApi.getDownloadUrl(asset._id, asDownload);
      if (!res.success || !res.downloadUrl) {
        throw new Error('Could not generate a secure access link.');
      }

      if (!asDownload && (asset.mimeType?.startsWith('image/') || asset.mimeType === 'application/pdf')) {
        setPreview({
          url: res.downloadUrl,
          name: asset.originalName,
          mimeType: asset.mimeType,
          expiresIn: res.expiresIn
        });
      } else {
        window.open(res.downloadUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      toastError(err.message || 'Access denied or link unavailable.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (asset) => {
    try {
      setBusyId(asset._id);
      await uploadApi.delete(asset._id);
      success(`Removed "${asset.originalName}".`);
      if (onDeleted) onDeleted(asset._id);
    } catch (err) {
      toastError(err.message || 'Failed to delete file.');
    } finally {
      setBusyId(null);
    }
  };

  if (!resources || resources.length === 0) {
    return (
      <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: 0 }}>
        {emptyMessage}
      </p>
    );
  }

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {resources.map((asset) => {
          const isPreviewable =
            asset.mimeType?.startsWith('image/') || asset.mimeType === 'application/pdf';
          const isBusy = busyId === asset._id;

          return (
            <div
              key={asset._id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-md)',
                flexWrap: 'wrap'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minWidth: 0 }}>
                <span style={{ fontSize: '1.25rem' }}>{getFileIcon(asset.mimeType)}</span>
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: '0.9rem',
                      color: 'var(--text-main)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: '340px'
                    }}
                  >
                    {asset.originalName}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    {asset.size ? <span>{formatBytes(asset.size)}</span> : null}
                    <span
                      style={{
                        padding: '0.1rem 0.45rem',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor: 'var(--bg-surface-secondary)',
                        fontWeight: 600,
                        fontSize: '0.7rem'
                      }}
                    >
                      {asset.visibility === 'registered'
                        ? 'Registered Only'
                        : asset.visibility === 'staff-only'
                        ? 'Staff Only'
                        : 'Campus'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                {isPreviewable && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={isBusy}
                    onClick={() => handleOpen(asset, false)}
                  >
                    {isBusy ? '...' : 'Preview'}
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={isBusy}
                  onClick={() => handleOpen(asset, true)}
                >
                  {isBusy ? '...' : 'Download'}
                </button>
                {canDelete && (
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    disabled={isBusy}
                    onClick={() => handleDelete(asset)}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        isOpen={Boolean(preview)}
        onClose={() => setPreview(null)}
        title={preview?.name || 'Resource Preview'}
      >
        {preview && (
          <div>
            {preview.mimeType?.startsWith('image/') ? (
              <img
                src={preview.url}
                alt={preview.name}
                style={{ width: '100%', maxHeight: '65vh', objectFit: 'contain', borderRadius: 'var(--radius-md)' }}
              />
            ) : (
              <iframe
                src={preview.url}
                title={preview.name}
                style={{ width: '100%', height: '65vh', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }}
              />
            )}
            <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.6rem', textAlign: 'center' }}>
              Served via short-lived Amazon S3 presigned URL (expires in {Math.round((preview.expiresIn || 300) / 60)} min).
            </p>
          </div>
        )}
      </Modal>
    </>
  );
};
